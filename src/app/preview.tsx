"use client";
import StoreProvider from "./StoreProvider";
import dynamic from "next/dynamic";
const App = dynamic(() => import("../App"), {ssr:false});
export default function Preview() {
 if (process.env.NODE_ENV !== "development") return <main>Backend integration required.</main>;
 return <><div className="bg-primary/10 text-primary text-xs text-center p-1">Local employee preview — sample data only</div><StoreProvider><App /></StoreProvider></>;
}
