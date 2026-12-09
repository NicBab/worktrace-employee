import {createApi,fetchBaseQuery} from "@reduxjs/toolkit/query/react";
const configured = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5001/api/v1" : "");
const baseUrl = configured.replace(/\/$/, "");
const raw = fetchBaseQuery({baseUrl,credentials:"include"});
export const baseApi=createApi({reducerPath:"api",baseQuery:async(args,api,extra)=>{
 if (!baseUrl || (process.env.NODE_ENV === "production" && !baseUrl.startsWith("https://"))) return {error:{status:"CUSTOM_ERROR",error:"Configure HTTPS NEXT_PUBLIC_API_URL"}};
 return raw(args,api,extra);
},endpoints:()=>({})});
