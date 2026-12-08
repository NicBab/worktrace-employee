"use client";
import React, { useCallback } from "react";
import NextLink from "next/link";
import { useRouter, usePathname, useSearchParams as useNextSearchParams, useParams } from "next/navigation";
export { useParams };
export function Link({to, ...props}) { return <NextLink href={to} {...props}/>; }
export function NavLink({to, end, className, ...props}) {
 const pathname = usePathname();
 const isActive = pathname === to || (!end && pathname.startsWith(to + "/"));
 return <NextLink href={to} aria-current={isActive ? "page" : undefined} className={typeof className === "function" ? className({isActive}) : className} {...props}/>;
}
export function useLocation(){ const pathname=usePathname(); const params=useNextSearchParams(); return {pathname, search:params.size ? `?${params}` : "", state:null}; }
export function useNavigate(){ const router=useRouter(); return useCallback((to, options={})=>{ if(to===-1) return router.back(); if(to===1) return router.forward(); if(typeof to!=="string" || !to.startsWith("/") || to.startsWith("//")) return; return options.replace ? router.replace(to) : router.push(to); },[router]); }
export function useSearchParams(){ const params=useNextSearchParams(); const pathname=usePathname(); const navigate=useNavigate(); return [params, (next, options)=>{const q=new URLSearchParams(next).toString(); navigate(pathname+(q?`?${q}`:""),options);}]; }
