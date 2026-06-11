'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  BookMarked, 
  History, 
  Loader2,
  Lock,
  ShieldCheck,
  CalendarCheck,
  Clock,
  Plus,
  ArrowRight,
  ClipboardCheck,
  Activity,
  Zap,
  Cpu,
  RefreshCcw,
  LayoutDashboard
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
  const activityQuery = useMemo(() => db ? query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(6)) : null, [db]);
  
  const { data: users, loading: usersLoading } = useCollection<any>(usersQuery);
  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);
  const { data: activeLoans, loading: loansLoading } = useCollection<any>(loansQuery);
  const { data: activeHolds, loading: holdsLoading } = useCollection<any>(holdsQuery);
  const { data: activityLog } = useCollection<any>(activityQuery);

  const uniqueUsersCount = useMemo(() => {
    if (!users) return 0;
    return new Set(users.map(u => u.email?.toLowerCase()).filter(Boolean)).size;
  }, [users]);

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/20" /></div>;

  const isAdmin = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isAdmin) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-secondary tracking-tight">Access Denied</h2>
      <p className="text-slate-400 text-sm max-w-sm">Institutional dashboards are restricted to authorized personnel only. Please return to your designated workspace.</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-12">
      {/* Header & Infrastructure Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary tracking-tight">System Command Center</h1>
          <p className="text-slate-500 font-medium text-xs">Real-time metrics and library circulation integrity.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-5 py-2.5 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-3 shadow-sm">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase text-green-700 tracking-[0.2em]">Node Lipa: Live</span>
          </div>
          <div className="h-10 w-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm text-slate-400">
            <Cpu className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Metric Visuals */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Registry" value={usersLoading ? "..." : uniqueUsersCount.toString()} icon={<Users className="h-5 w-5" />} color="bg-blue-600" />
        <MetricCard title="Catalog Units" value={catalogLoading ? "..." : (catalog?.length || 0).toString()} icon={<BookMarked className="h-5 w-5" />} color="bg-primary" />
        <MetricCard title="Active Loans" value={loansLoading ? "..." : (activeLoans?.length || 0).toString()} icon={<Clock className="h-5 w-5" />} color="bg-indigo-600" />
        <MetricCard title="Global Holds" value={holdsLoading ? "..." : (activeHolds?.length || 0).toString()} icon={<CalendarCheck className="h-5 w-5" />} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Quick Actions & Management */}
        <div className="lg:col-span-8 space-y-10">
           <Card className="border-none shadow-sm bg-white rounded-[2rem] overflow-hidden">
             <CardHeader className="p-8 border-b border-slate-50">
               <div className="flex items-center justify-between">
                 <div>
                   <CardTitle className="text-lg font-bold text-secondary">Operational Shortcuts</CardTitle>
                   <CardDescription className="text-xs font-medium">Direct infrastructure management tools.</CardDescription>
                 </div>
                 <Activity className="h-5 w-5 text-primary opacity-20" />
               </div>
             </CardHeader>
             <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
               <ShortcutCard 
                 title="Inventory Control" 
                 desc="Manage physical volumes & stock." 
                 icon={<RefreshCcw className="h-5 w-5" />} 
                 href="/dashboard/admin/inventory" 
               />
               <ShortcutCard 
                 title="Circulation Control" 
                 desc="Verify holds & returns." 
                 icon={<ClipboardCheck className="h-5 w-5" />} 
                 href="/dashboard/admin/circulation" 
               />
               <ShortcutCard 
                 title="Member Registry" 
                 desc="Synchronize institutional roles." 
                 icon={<ShieldCheck className="h-5 w-5" />} 
                 href="/dashboard/admin/staff" 
               />
               <ShortcutCard 
                 title="AI Analytics" 
                 desc="Discovery search metrics." 
                 icon={<Sparkles className="h-5 w-5" />} 
                 href="/dashboard/ai-discovery" 
               />
             </CardContent>
           </Card>

           <Card className="border-none shadow-xl bg-secondary text-white p-10 rounded-[2.5rem] relative overflow-hidden group">
             <div className="relative z-10 space-y-6">
               <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                 <Zap className="h-7 w-7 text-accent" />
               </div>
               <div className="space-y-2">
                 <h3 className="text-2xl font-bold tracking-tight">System Integrity Protocols</h3>
                 <p className="text-white/60 text-sm leading-relaxed max-w-lg font-medium">
                   The AMA Lipa Node utilizes end-to-end encryption for member data and atomic synchronization for circulation registries. Automated audits occur at every institutional gateway.
                 </p>
               </div>
               <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-[0.3em] pt-4">
                 System Architecture <ArrowRight className="h-4 w-4" />
               </div>
             </div>
             <div className="absolute top-0 right-0 p-8 opacity-5">
               <Cpu className="h-64 w-64" />
             </div>
             <div className="absolute bottom-0 right-0 -mb-24 -mr-24 h-96 w-96 rounded-full bg-primary/20 blur-[100px] pointer-events-none" />
           </Card>
        </div>

        {/* Real-time Activity Ledger */}
        <div className="lg:col-span-4">
          <Card className="border-none shadow-sm bg-white rounded-[2rem] overflow-hidden h-full flex flex-col">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Activity className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-secondary">Activity Ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-2 flex-1 overflow-y-auto">
              {activityLog && activityLog.length > 0 ? (
                activityLog.map((activity, idx) => (
                  <ActivityLedgerItem 
                    key={activity.id}
                    title={activity.title}
                    desc={activity.message}
                    time={activity.createdAt ? new Date(activity.createdAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "..."}
                    idx={idx}
                  />
                ))
              ) : (
                <div className="py-32 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">No recent logs</div>
              )}
            </CardContent>
            <div className="p-8 border-t border-slate-50">
              <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-widest h-12 hover:bg-slate-50 rounded-2xl">
                View Detailed Logs
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-[1.5rem] hover:shadow-md transition-all group overflow-hidden">
      <CardContent className="p-8 relative">
        <div className="flex justify-between items-start mb-6">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
          <div className={`p-3 ${color} rounded-2xl text-white shadow-lg shadow-current/10 group-hover:scale-110 transition-transform`}>
            {icon}
          </div>
        </div>
        <h3 className="text-3xl font-bold text-secondary tracking-tight">{value}</h3>
        <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 h-24 w-24 rounded-full bg-slate-50 group-hover:scale-110 transition-transform -z-0" />
      </CardContent>
    </Card>
  );
}

function ShortcutCard({ title, desc, icon, href }: { title: string, desc: string, icon: React.ReactNode, href: string }) {
  return (
    <Link href={href} className="group p-6 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all border border-transparent hover:border-slate-100 flex flex-col gap-4">
      <div className="h-10 w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <span className="text-sm font-bold text-secondary flex items-center gap-2">
          {title} <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
        </span>
        <p className="text-[10px] text-slate-400 font-medium leading-relaxed">{desc}</p>
      </div>
    </Link>
  );
}

function ActivityLedgerItem({ title, desc, time, idx }: { title: string, desc: string, time: string, idx: number }) {
  return (
    <div className={`flex justify-between items-start p-4 hover:bg-slate-50 rounded-2xl transition-all group animate-in fade-in slide-in-from-right-4 duration-300`} style={{ animationDelay: `${idx * 50}ms` }}>
      <div className="space-y-1 min-w-0">
        <p className="text-[11px] font-bold text-primary group-hover:translate-x-1 transition-transform">{title}</p>
        <p className="text-[10px] text-slate-500 truncate font-medium">{desc}</p>
      </div>
      <span className="text-[9px] font-bold text-slate-300 uppercase shrink-0">{time}</span>
    </div>
  );
}
