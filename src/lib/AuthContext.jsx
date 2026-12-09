import React,{createContext,useContext,useEffect,useState,useCallback} from 'react';
import {useDispatch} from 'react-redux';
import {authApi} from '@/store/api/authApi';
import {baseApi} from '@/store/api/baseApi';
import {queryClientInstance} from '@/lib/query-client';
const AuthContext=createContext(null);
export const loginUrl=(process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3001').replace(/\/$/,'')+'/login?portal=employee';
let pending;
async function call(dispatch,name,arg){
 const request=dispatch(authApi.endpoints[name].initiate(arg,{track:false}));
 try{return await request.unwrap();}finally{request.reset();}
}
async function restore(dispatch){
 if(!pending){pending=(async()=>{
  try{return (await call(dispatch,'session')).data;}catch(e){if(e.status!==401)throw e;}
  return (await call(dispatch,'refresh')).data;
 })().finally(()=>{pending=undefined;});}
 return pending;
}
function office(result){return result?.portal==='employee' && result.allowedPortals.includes('employee') && result.memberships.length>0;}
function redirect(result){if(result?.redirectUrl)window.location.assign(result.redirectUrl);}
export function AuthProvider({children}){
 const dispatch=useDispatch(); const [session,setSession]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(null);
 const checkUserAuth=useCallback(async()=>{
  try{const result=await restore(dispatch); if(!office(result)){if(window.location.pathname==='/accept-invitation'){setSession(result);setError(null);return result.user;}setSession(null);redirect(result);return null;}setSession(result);setError(null);return result.user;}
  catch(e){setSession(null);setError(e.status===401||e.status===403?null:'Unable to reach the authentication service. Retry or sign in again.');return null;}
  finally{setLoading(false);}
 },[dispatch]);
 useEffect(()=>{checkUserAuth();},[checkUserAuth]);
 useEffect(()=>{if(!session)return;const timer=setInterval(checkUserAuth,60000);window.addEventListener('focus',checkUserAuth);return()=>{clearInterval(timer);window.removeEventListener('focus',checkUserAuth);};},[!!session,checkUserAuth]);
 const logout=async()=>{try{await restore(dispatch);await call(dispatch,'logout');}catch(e){if(e.status!==401){window.alert('Sign out failed. Please retry.');return;}}setSession(null);queryClientInstance.clear();dispatch(baseApi.util.resetApiState());window.location.assign(loginUrl);};
 const user=session?{...session.user,full_name:[session.user.firstName,session.user.lastName].join(' ')}:null;
 return <AuthContext.Provider value={{user,memberships:session?.memberships||[],allowedPortals:session?.allowedPortals||[],isAuthenticated:!!session,isLoadingAuth:loading,isLoadingPublicSettings:false,authError:null,connectionError:error,authChecked:!loading,appPublicSettings:null,logout,navigateToLogin:()=>window.location.assign(loginUrl),checkUserAuth,checkAppState:checkUserAuth}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
