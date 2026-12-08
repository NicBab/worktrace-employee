"use client";
import { useEffect, useRef, useState, Suspense } from "react";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { makeStore } from "@/store/store";
import { queryClientInstance } from "@/lib/query-client";
import { AuthProvider } from "@/lib/AuthContext";
import { ThemeProvider } from "@/lib/theme/ThemeContext";
import { OrgProvider } from "@/lib/org/OrgContext";
import { Toaster } from "@/components/ui/toaster";
export default function Providers({children}) {
 const [mounted,setMounted]=useState(false);
 const store=useRef(null);
 if(!store.current) store.current=makeStore();
 useEffect(()=>setMounted(true),[]);
 if(process.env.NODE_ENV!=="development") return <main>Employee portal backend integration required.</main>;
 if(!mounted) return null;
 return <Provider store={store.current}><ThemeProvider><AuthProvider><QueryClientProvider client={queryClientInstance}><OrgProvider><div className="bg-primary/10 text-primary text-xs text-center p-1">Local employee preview — sample data only</div><Suspense fallback={null}>{children}</Suspense><Toaster/></OrgProvider></QueryClientProvider></AuthProvider></ThemeProvider></Provider>;
}
