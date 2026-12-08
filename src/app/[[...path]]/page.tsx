import Link from "next/link";
import { redirect } from "next/navigation";
export default async function Page({params}:{params:Promise<{path?:string[]}>}) {const {path}=await params; if(!path?.length) redirect("/employee"); return <main className="p-8 space-y-3"><h1 className="text-lg font-semibold">This workflow is not yet available in the independent portal.</h1><p className="text-muted-foreground">Additional employee workflows will be connected during backend integration.</p><Link className="text-primary underline" href="/employee">Return to employee home</Link></main>;}
