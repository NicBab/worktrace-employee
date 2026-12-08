import type { ReactNode } from "react";
import Providers from "./providers";
import "../index.css";
export const metadata = {title:"Worktrace — employee"};
export default function Layout({children}:{children:ReactNode}) {return <html lang="en"><body><Providers>{children}</Providers></body></html>}
