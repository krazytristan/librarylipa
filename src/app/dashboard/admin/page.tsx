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
  ClipboardCheck
} from "lucide-react";
import Link from "next/link";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";

export default function AdminDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const usersQuery = useMemo(() => db ? query(collection(db, "users")) : null, [db]);
  const catalogQuery = useMemo(() => db ? query(collection(db, "catalog")) : null, [db]);
  const loansQuery = useMemo(() => db ? query(collection(db, "circulation")) : null, [db]);
  const holdsQuery = useMemo(() => db ? query(collection(db, "holds")) : null, [db]);
  
  const { data: users, loading: usersLoading } = useCollection<any>(usersQuery);
  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);
  const { data: activeLoans, loading: loansLoading } = useCollection<any>(loansQuery);
  const { data: activeHolds, loading: holdsLoading } = useCollection<any>(holdsQuery);

  const uniqueUsersCount = useMemo(() => {
    if (!users) return 0;
    return new Set(users.map(u => u.email?.toLowerCase()).filter(Boolean)).size;
  }, [users]);

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isAdmin = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isAdmin) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-primary tracking-tight">Access Denied</h2>
      <p className="text-slate-400 text-sm">Institutional dashboards are restricted to authorized personnel.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Institutional Overview</h1>
          <p className="text-muted-foreground font-medium text-xs">Real-time metrics and library circulation status.</p>
        </div>
        <div className="px-4 py-2 bg-green-50 rounded-lg border border-green-100 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-green-600" />
          <span className="text-[10px] font-bold uppercase text-green-700 tracking-widest">Staff Verified</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Members" value={usersLoading ? "..." : uniqueUsersCount.toString()} icon={<Users className="h-4 w-4" />} />
        <MetricCard title="Catalog Volume" value={catalogLoading ? "..." : (catalog?.length || 0).toString()} icon={<BookMarked className="h-4 w-4" />} />
        <MetricCard title="Active Loans" value={loansLoading ? "..." : (activeLoans?.length || 0).toString()} icon={<Clock className="h-4 w-4" />} />
        <MetricCard title="Active Holds" value={holdsLoading ? "..." : (activeHolds?.length || 0).toString()} icon={<CalendarCheck className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
           <Card className="border-none shadow-sm bg-white rounded-lg p-6">
             <CardHeader className="p-0 mb-6">
               <CardTitle className="text-lg font-bold">Quick Management</CardTitle>
               <CardDescription className="text-xs">Direct shortcuts for administrative tasks.</CardDescription>
             </CardHeader>
             <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 gap-4">
               <Link href="/dashboard/admin/inventory" className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-between">
                 <span className="text-sm font-bold text-slate-700">Inventory Control</span>
                 <Plus className="h-4 w-4 text-primary" />
               </Link>
               <Link href="/dashboard/admin/circulation" className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-between">
                 <span className="text-sm font-bold text-slate-700">Circulation Control</span>
                 <ClipboardCheck className="h-4 w-4 text-primary" />
               </Link>
             </CardContent>
           </Card>
        </div>

        <Card className="border-none shadow-sm bg-white rounded-lg p-6">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-lg font-bold">Activity Feed</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <ActivityItem label="Circulation" desc="Loan #812 returned" time="Now" />
            <ActivityItem label="Registry" desc="New member sync" time="2h ago" />
            <ActivityItem label="Catalog" desc="12 items updated" time="4h ago" />
            <ActivityItem label="System" desc="Database sync ok" time="Daily" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-lg">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          <div className="p-2 bg-slate-50 rounded-lg text-primary">{icon}</div>
        </div>
        <h3 className="text-xl font-bold text-slate-900">{value}</h3>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ label, desc, time }: { label: string, desc: string, time: string }) {
  return (
    <div className="flex justify-between items-start border-b border-slate-50 pb-3 last:border-none">
      <div>
        <p className="text-xs font-bold text-primary">{label}</p>
        <p className="text-[10px] text-slate-400">{desc}</p>
      </div>
      <span className="text-[9px] font-bold text-slate-300 uppercase">{time}</span>
    </div>
  );
}
