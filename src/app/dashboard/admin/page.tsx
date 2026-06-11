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
      <p className="text-slate-400 text-sm max-w-sm leading-relaxed">Institutional dashboards are restricted to authorized personnel only.</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">System Control Center</h1>
          <p className="text-slate-500 font-medium text-xs">Real-time metrics and archival circulation integrity.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-green-50 rounded-lg border border-green-100 flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase text-green-700 tracking-wider">AMA Lipa Node: Synced</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Registry" value={usersLoading ? "..." : uniqueUsersCount.toString()} icon={<Users className="h-5 w-5" />} color="bg-blue-600" />
        <MetricCard title="Catalog Units" value={catalogLoading ? "..." : (catalog?.length || 0).toString()} icon={<BookMarked className="h-5 w-5" />} color="bg-primary" />
        <MetricCard title="Active Loans" value={loansLoading ? "..." : (activeLoans?.length || 0).toString()} icon={<Clock className="h-5 w-5" />} color="bg-indigo-600" />
        <MetricCard title="Global Holds" value={holdsLoading ? "..." : (activeHolds?.length || 0).toString()} icon={<CalendarCheck className="h-5 w-5" />} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
           <Card className="border-none shadow-sm bg-white rounded-xl overflow-hidden">
             <CardHeader className="p-8 border-b border-slate-50 flex items-center justify-between">
               <div>
                 <CardTitle className="text-lg font-bold text-secondary">Management Shortcuts</CardTitle>
                 <CardDescription className="text-xs font-medium">Direct infrastructure controls.</CardDescription>
               </div>
               <Activity className="h-5 w-5 text-primary opacity-20" />
             </CardHeader>
             <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
               <ShortcutCard 
                 title="Inventory Control" 
                 desc="Manage volumes & stock levels." 
                 icon={<RefreshCcw className="h-4 w-4" />} 
                 href="/dashboard/admin/inventory" 
               />
               <ShortcutCard 
                 title="Circulation Control" 
                 desc="Verify holds & return registries." 
                 icon={<ClipboardCheck className="h-4 w-4" />} 
                 href="/dashboard/admin/circulation" 
               />
               <ShortcutCard 
                 title="Member Registry" 
                 desc="Manage institutional access roles." 
                 icon={<ShieldCheck className="h-4 w-4" />} 
                 href="/dashboard/admin/staff" 
               />
               <ShortcutCard 
                 title="AI Intelligence" 
                 desc="Semantic discovery metrics." 
                 icon={<Sparkles className="h-4 w-4" />} 
                 href="/dashboard/ai-discovery" 
               />
             </CardContent>
           </Card>

           <Card className="border-none shadow-lg bg-secondary text-white p-10 rounded-2xl relative overflow-hidden group">
             <div className="relative z-10 space-y-6">
               <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                 <Zap className="h-6 w-6 text-accent" />
               </div>
               <div className="space-y-2">
                 <h3 className="text-xl font-bold tracking-tight">System Integrity Protocols</h3>
                 <p className="text-white/50 text-xs leading-relaxed max-w-sm">
                   End-to-end encryption for member records and atomic synchronization for circulation registries.
                 </p>
               </div>
               <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-widest pt-4">
                 Architecture Summary <ArrowRight className="h-4 w-4" />
               </div>
             </div>
             <div className="absolute top-0 right-0 p-10 opacity-[0.05]">
               <Cpu className="h-48 w-48" />
             </div>
           </Card>
        </div>

        <div className="lg:col-span-4">
          <Card className="border-none shadow-sm bg-white rounded-xl overflow-hidden h-full flex flex-col">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center gap-3">
                <Activity className="h-4 w-4 text-primary" />
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-secondary">Activity Ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-1 flex-1 overflow-y-auto">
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
                <div className="py-20 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">No active logs</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-xl hover:shadow-md transition-all group overflow-hidden border border-transparent hover:border-slate-100">
      <CardContent className="p-8">
        <div className="flex justify-between items-start mb-6">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          <div className={`p-3 ${color} rounded-lg text-white shadow-lg shadow-current/15`}>
            {icon}
          </div>
        </div>
        <h3 className="text-3xl font-bold text-secondary tracking-tighter">{value}</h3>
      </CardContent>
    </Card>
  );
}

function ShortcutCard({ title, desc, icon, href }: { title: string, desc: string, icon: React.ReactNode, href: string }) {
  return (
    <Link href={href} className="group p-6 bg-slate-50 rounded-xl hover:bg-white hover:shadow-lg transition-all border border-transparent hover:border-slate-100 flex flex-col gap-4">
      <div className="h-10 w-10 rounded-lg bg-white border border-slate-100 flex items-center justify-center text-primary shadow-sm group-hover:scale-105 transition-transform">
        {icon}
      </div>
      <div className="space-y-1">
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
    <div className={`flex justify-between items-start p-4 hover:bg-slate-50 rounded-lg transition-all group animate-in fade-in duration-500`} style={{ animationDelay: `${idx * 50}ms` }}>
      <div className="space-y-1 min-w-0 flex-1">
        <p className="text-[11px] font-bold text-primary">{title}</p>
        <p className="text-[10px] text-slate-500 truncate font-medium">{desc}</p>
      </div>
      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter shrink-0">{time}</span>
    </div>
  );
}
