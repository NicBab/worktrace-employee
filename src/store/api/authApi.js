import {baseApi} from './baseApi';
export const authApi=baseApi.injectEndpoints({endpoints:b=>({
 session:b.mutation({query:()=>({url:'/auth/me?portal=employee'})}),
 refresh:b.mutation({query:()=>({url:'/auth/refresh',method:'POST',body:{portal:'employee'}})}),
 logout:b.mutation({query:()=>({url:'/auth/logout',method:'POST'})}),
 accept:b.mutation({query:body=>({url:'/employee-invitations/accept',method:'POST',body})})
})});
