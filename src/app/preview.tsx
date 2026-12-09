"use client";
import StoreProvider from "./StoreProvider";
import dynamic from "next/dynamic";
const App = dynamic(() => import("../App"), {ssr:false});
export default function Preview() {
 if (process.env.NODE_ENV !== "development" && process.env.NEXT_PUBLIC_ENABLE_SAMPLE_WORKSPACE !== "true") return <main>Sample workspace disabled. Business modules are not production-ready.</main>;
 return <><div className="bg-primary/10 text-primary text-xs text-center p-1">Authenticated workspace — business data and billing are samples only</div><StoreProvider><App /></StoreProvider></>;
}
