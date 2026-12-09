import React from "react";
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, loginUrl } from '@/lib/AuthContext';
import { ThemeProvider } from '@/lib/theme/ThemeContext';
import { OrgProvider } from '@/lib/org/OrgContext';
import AcceptInvitation from "@/screens/employee/AcceptInvitation";
import ScrollToTop from './components/ScrollToTop';
import MobileLayout from '@/screens/mobile/MobileLayout';
import MobileHome from '@/screens/mobile/MobileHome';
import MobileJobs from '@/screens/mobile/MobileJobs';
import MobileWorkOrderDetail from '@/screens/mobile/MobileWorkOrderDetail';
import MobileScan from '@/screens/mobile/MobileScan';
import MobileReports from '@/screens/mobile/MobileReports';
import MobileSyncCenter from '@/screens/mobile/MobileSyncCenter';
import MobileMore from '@/screens/mobile/MobileMore';
import MobileStorage from '@/screens/mobile/MobileStorage';
import EmployeeLayout from '@/screens/employee/EmployeeLayout';
import EmployeeHome from '@/screens/employee/EmployeeHome';
import EmployeeWork from '@/screens/employee/EmployeeWork';
import EmployeeReports from '@/screens/employee/EmployeeReports';
import EmployeeExpenses from '@/screens/employee/EmployeeExpenses';
import EmployeeTools from '@/screens/employee/EmployeeTools';
import EmployeePay from '@/screens/employee/EmployeePay';
export default function App(){return <ThemeProvider><AuthProvider><QueryClientProvider client={queryClientInstance}><Router><AccessGate><OrgProvider><ScrollToTop/><div className="bg-primary/10 text-primary text-xs text-center p-1">Local employee preview — sample data only</div><Routes><Route path="/" element={<Navigate to="/employee" replace/>}/>          {/* Employee portal — role-gated field workspace */}
          <Route element={<EmployeeLayout />}>
            <Route path="/employee" element={<EmployeeHome />} />
            <Route path="/employee/work" element={<EmployeeWork />} />
            <Route path="/employee/reports" element={<EmployeeReports />} />
            <Route path="/employee/expenses" element={<EmployeeExpenses />} />
            <Route path="/employee/tools" element={<EmployeeTools />} />
            <Route path="/employee/pay" element={<EmployeePay />} />
          </Route>

          {/* Mobile field workspace — dedicated bottom-nav layout */}
          <Route element={<MobileLayout />}>
            <Route path="/mobile" element={<MobileHome />} />
            <Route path="/mobile/jobs" element={<MobileJobs />} />
            <Route path="/mobile/work-orders/:id" element={<MobileWorkOrderDetail />} />
            <Route path="/mobile/scan" element={<MobileScan />} />
            <Route path="/mobile/reports" element={<MobileReports />} />
            <Route path="/mobile/sync" element={<MobileSyncCenter />} />
            <Route path="/mobile/more" element={<MobileMore />} />
            <Route path="/mobile/storage" element={<MobileStorage />} />
          </Route>
<Route path="*" element={<div className="p-8">This page is not available in the employee portal. <a className="text-primary underline" href="/employee">Return home</a></div>}/></Routes></OrgProvider></AccessGate></Router><Toaster/></QueryClientProvider></AuthProvider></ThemeProvider>}

function AccessGate({children}) {
 const {isAuthenticated,isLoadingAuth,connectionError,checkUserAuth}=useAuth();
 const invitation=window.location.pathname==='/accept-invitation';
 React.useEffect(()=>{if(!invitation&&!isLoadingAuth&&!isAuthenticated&&!connectionError)window.location.replace(loginUrl);},[invitation,isLoadingAuth,isAuthenticated,connectionError]);
 if(invitation)return <AcceptInvitation/>;
 if(isLoadingAuth)return <main className="p-8">Restoring session…</main>;
 if(connectionError)return <main className="p-8">{connectionError} <button onClick={checkUserAuth}>Retry</button></main>;
 return isAuthenticated?children:<main className="p-8">Redirecting to sign in…</main>;
}
