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
  LayoutDashboard,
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
      <p className="text-slate-400 text-sm max-w-sm leading-relaxed">Institutional dashboards are restricted to authorized personnel only. Please return to your designated workspace.</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-12">
      {/* Header & Infrastructure Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold text-secondary tracking-tight leading-none">System Command Center</h1>
          <p className="text-slate-500 font-medium text-xs">Real-time metrics and archival circulation integrity.</p>
        </div>
        <div className="flex items-center gap-5">
          <div className="px-6 py-2.5 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-4 shadow-sm">
            <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[11px] font-bold uppercase text-green-700 tracking-[0.2em]">AMA Lipa System: Synchronized</span>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-md text-slate-400">
            <Cpu className="h-6 w-6" />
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
           <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
             <CardHeader className="p-10 border-b border-slate-50">
               <div className="flex items-center justify-between">
                 <div>
                   <CardTitle className="text-xl font-bold text-secondary">Operational Shortcuts</CardTitle>
                   <CardDescription className="text-xs font-medium">Direct infrastructure management tools.</CardDescription>
                 </div>
                 <Activity className="h-6 w-6 text-primary opacity-10" />
               </div>
             </CardHeader>
             <CardContent className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
               <ShortcutCard 
                 title="Inventory Control" 
                 desc="Manage institutional volumes & stock." 
                 icon={<RefreshCcw className="h-5 w-5" />} 
                 href="/dashboard/admin/inventory" 
               />
               <ShortcutCard 
                 title="Circulation Control" 
                 desc="Verify holds & return registries." 
                 icon={<ClipboardCheck className="h-5 w-5" />} 
                 href="/dashboard/admin/circulation" 
               />
               <ShortcutCard 
                 title="Member Registry" 
                 desc="Synchronize institutional access roles." 
                 icon={<ShieldCheck className="h-5 w-5" />} 
                 href="/dashboard/admin/staff" 
               />
               <ShortcutCard 
                 title="AI Intelligence" 
                 desc="Analyze semantic discovery metrics." 
                 icon={<Sparkles className="h-5 w-5" />} 
                 href="/dashboard/ai-discovery" 
               />
             </CardContent>
           </Card>

           <Card className="border-none shadow-2xl bg-secondary text-white p-12 rounded-[3rem] relative overflow-hidden group">
             <div className="relative z-10 space-y-8">
               <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-xl">
                 <Zap className="h-8 w-8 text-accent" />
               </div>
               <div className="space-y-3">
                 <h3 className="text-3xl font-bold tracking-tight">System Integrity Protocols</h3>
                 <p className="text-white/50 text-base leading-relaxed max-w-lg font-medium">
                   The AMA Lipa Library System utilizes end-to-end encryption for member records and atomic synchronization for circulation registries. Automated audits occur at every institutional gateway.
                 </p>
               </div>
               <div className="flex items-center gap-3 text-accent font-bold text-[11px] uppercase tracking-[0.3em] pt-6 group-hover:gap-6 transition-all">
                 System Architecture <ArrowRight className="h-5 w-5" />
               </div>
             </div>
             <div className="absolute top-0 right-0 p-12 opacity-5">
               <Cpu className="h-72 w-72" />
             </div>
             <div className="absolute bottom-0 right-0 -mb-24 -mr-24 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[150px] pointer-events-none" />
           </Card>
        </div>

        {/* Real-time Activity Ledger */}
        <div className="lg:col-span-4">
          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden h-full flex flex-col">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-10">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                  <Activity className="h-5 w-5" />
                </div>
                <CardTitle className="text-[11px] font-bold uppercase tracking-[0.3em] text-secondary">Activity Ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-2 flex-1 overflow-y-auto">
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
                <div className="py-48 text-center text-slate-200 text-[11px] font-bold uppercase tracking-[0.4em] italic">No active logs</div>
              )}
            </CardContent>
            <div className="p-10 border-t border-slate-50 bg-slate-50/10">
              <Button variant="ghost" className="w-full text-[11px] font-bold text-slate-400 uppercase tracking-widest h-14 hover:bg-white hover:text-primary rounded-2xl transition-all shadow-sm border border-transparent hover:border-slate-100">
                Detailed System Logs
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
    <Card className="border-none shadow-sm bg-white rounded-[1.75rem] hover:shadow-xl transition-all group overflow-hidden border border-transparent hover:border-slate-100">
      <CardContent className="p-10 relative">
        <div className="flex justify-between items-start mb-8">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.3em]">{title}</p>
          <div className={`p-4 ${color} rounded-2xl text-white shadow-xl shadow-current/15 group-hover:scale-110 transition-transform`}>
            {icon}
          </div>
        </div>
        <h3 className="text-4xl font-bold text-secondary tracking-tighter">{value}</h3>
        <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 h-32 w-32 rounded-full bg-slate-50 group-hover:scale-110 transition-transform -z-0" />
      </CardContent>
    </Card>
  );
}

function ShortcutCard({ title, desc, icon, href }: { title: string, desc: string, icon: React.ReactNode, href: string }) {
  return (
    <Link href={href} className="group p-8 bg-slate-50 rounded-[2rem] hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition-all border border-transparent hover:border-slate-100 flex flex-col gap-6">
      <div className="h-12 w-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div className="space-y-1">
        <span className="text-base font-bold text-secondary flex items-center gap-3">
          {title} <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
        </span>
        <p className="text-[11px] text-slate-400 font-bold leading-relaxed uppercase tracking-wider">{desc}</p>
      </div>
    </Link>
  );
}

function ActivityLedgerItem({ title, desc, time, idx }: { title: string, desc: string, time: string, idx: number }) {
  return (
    <div className={`flex justify-between items-start p-6 hover:bg-slate-50 rounded-3xl transition-all group animate-in fade-in slide-in-from-right-4 duration-500`} style={{ animationDelay: `${idx * 50}ms` }}>
      <div className="space-y-1.5 min-w-0 flex-1">
        <p className="text-[12px] font-bold text-primary group-hover:translate-x-1 transition-transform">{title}</p>
        <p className="text-[11px] text-slate-500 truncate font-medium">{desc}</p>
      </div>
      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter shrink-0">{time}</span>
    </div>
  );
}