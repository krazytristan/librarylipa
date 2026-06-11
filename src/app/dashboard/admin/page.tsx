'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  BookMarked, 
  Loader2, 
  Lock,
  ShieldCheck,
  CalendarCheck,
  Clock,
  ArrowRight,
  ClipboardCheck,
  Activity,
  RefreshCcw,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc, orderBy, limit } from "firebase/firestore";

export default function AdminDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const usersQuery = useMemo(() => db ? query(collection(db, "users")) : null, [db]);
  const catalogQuery = useMemo(() => db ? query(collection(db, "catalog")) : null, [db]);
  const loansQuery = useMemo(() => db ? query(collection(db, "circulation")) : null, [db]);
  const holdsQuery = useMemo(() => db ? query(collection(db, "holds")) : null, [db]);
  const activityQuery = useMemo(() => db ? query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(8)) : null, [db]);
  
  const { data: users, loading: usersLoading } = useCollection<any>(usersQuery);
  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);
  const { data: activeLoans, loading: loansLoading } = useCollection<any>(loansQuery);
  const { data: activeHolds, loading: holdsLoading } = useCollection<any>(holdsQuery);
  const { data: activityLog } = useCollection<any>(activityQuery);

  const uniqueUsersCount = useMemo(() => {
    if (!users) return 0;
    return new Set(users.map(u => u.email?.toLowerCase()).filter(Boolean)).size;
  }, [users]);

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isAdmin = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isAdmin) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-10 w-10 text-primary opacity-20 mb-4" />
      <h2 className="text-xl font-bold text-secondary tracking-tight">Access denied</h2>
      <p className="text-slate-400 text-xs mt-1">Authorized personnel only.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">System control</h1>
          <p className="text-slate-400 font-medium text-xs">Real-time metrics ledger</p>
        </div>
        <div className="px-4 py-2 bg-slate-50 rounded-lg border border-slate-100 flex items-center gap-3">
          <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
          <span className="text-xs font-bold text-slate-500 tracking-wider">Node active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total registry" value={usersLoading ? "..." : uniqueUsersCount} icon={<Users className="h-5 w-5" />} />
        <MetricCard title="Catalog units" value={catalogLoading ? "..." : (catalog?.length || 0)} icon={<BookMarked className="h-5 w-5" />} />
        <MetricCard title="Active loans" value={loansLoading ? "..." : (activeLoans?.length || 0)} icon={<Clock className="h-5 w-5" />} />
        <MetricCard title="Global holds" value={holdsLoading ? "..." : (activeHolds?.length || 0)} icon={<CalendarCheck className="h-5 w-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
           <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
             <CardHeader className="p-8 border-b border-slate-50 flex items-center justify-between bg-white">
               <div>
                 <CardTitle className="text-sm font-bold tracking-tight text-secondary">Infrastructure controls</CardTitle>
                 <CardDescription className="text-xs font-medium text-slate-400">Direct management shortcuts.</CardDescription>
               </div>
               <Activity className="h-4 w-4 text-slate-100" />
             </CardHeader>
             <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
               <ShortcutCard title="Inventory control" desc="Manage volumes and stock." icon={<RefreshCcw className="h-4 w-4" />} href="/dashboard/admin/inventory" />
               <ShortcutCard title="Circulation management" desc="Verify holds and returns." icon={<ClipboardCheck className="h-4 w-4" />} href="/dashboard/admin/circulation" />
               <ShortcutCard title="Member registry" desc="Manage access roles." icon={<ShieldCheck className="h-4 w-4" />} href="/dashboard/admin/staff" />
               <ShortcutCard title="Intelligence discovery" desc="Search analytics." icon={<Sparkles className="h-4 w-4" />} href="/dashboard/ai-discovery" />
             </CardContent>
           </Card>

           <div className="p-8 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-6">
             <div className="h-10 w-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary shrink-0">
               <ShieldCheck className="h-5 w-5" />
             </div>
             <div className="space-y-1">
               <h4 className="text-sm font-bold text-secondary">Institutional integrity</h4>
               <p className="text-xs text-slate-500 leading-relaxed font-medium">
                 All transactions are recorded in the immutable circulation ledger. Maintain archival standards for every resource movement.
               </p>
             </div>
           </div>
        </div>

        <div className="lg:col-span-4">
          <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden flex flex-col h-full min-h-[500px]">
            <CardHeader className="bg-slate-50/30 border-b border-slate-50 p-8">
              <div className="flex items-center gap-3">
                <Activity className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-bold text-secondary">Activity ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-1 flex-1">
              {activityLog && activityLog.length > 0 ? (
                activityLog.map((activity) => (
                  <div key={activity.id} className="flex justify-between items-start p-4 hover:bg-slate-50 rounded-xl transition-all group">
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <p className="text-xs font-bold text-primary truncate">{activity.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{activity.message}</p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-300 shrink-0 ml-2">
                      {activity.createdAt ? new Date(activity.createdAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "..."}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                  <p className="text-xs font-bold text-slate-200 italic">Logs clear</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-2xl hover:shadow-md transition-all group overflow-hidden border border-slate-50">
      <CardContent className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary transition-colors">
            {icon}
          </div>
          <p className="text-xs font-bold text-slate-400 tracking-tight">{title}</p>
        </div>
        <h3 className="text-3xl font-bold text-secondary tracking-tight">{value}</h3>
      </CardContent>
    </Card>
  );
}

function ShortcutCard({ title, desc, icon, href }: { title: string, desc: string, icon: React.ReactNode, href: string }) {
  return (
    <Link href={href} className="group p-6 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100 flex flex-col gap-4">
      <div className="h-10 w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary transition-all">
        {icon}
      </div>
      <div className="space-y-1">
        <span className="text-sm font-bold text-secondary flex items-center gap-1.5">
          {title} <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
        </span>
        <p className="text-xs text-slate-400 font-medium leading-relaxed">{desc}</p>
      </div>
    </Link>
  );
}
