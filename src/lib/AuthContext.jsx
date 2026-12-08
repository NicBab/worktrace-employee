import React,{createContext,useContext} from 'react';
import {base44,previewUser} from '@/api/base44Client';
const AuthContext=createContext(null);
export function AuthProvider({children}){return <AuthContext.Provider value={{user:previewUser,isAuthenticated:true,isLoadingAuth:false,isLoadingPublicSettings:false,authError:null,authChecked:true,appPublicSettings:null,logout:()=>base44.auth.logout(),navigateToLogin:()=>base44.auth.redirectToLogin(),checkUserAuth:async()=>previewUser,checkAppState:async()=>{}}}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
