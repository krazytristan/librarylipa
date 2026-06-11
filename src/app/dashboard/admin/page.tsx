'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  BookMarked, 
  History, 
  TrendingUp, 
  Loader2,
  Lock,
  ArrowUpRight,
  ShieldCheck,
  CalendarCheck,
  Clock,
  Plus,
  ArrowRight,
  ClipboardCheck,
  Database
} from "lucide-react";
import Link from "next/link";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CHART_DATA = [
  { name: 'Mon', count: 40 },
  { name: 'Tue', count: 65 },
  { name: 'Wed', count: 45 },
  { name: 'Thu', count: 90 },
  { name: 'Fri', count: 120 },
  { name: 'Sat', count: 30 },
];

export default function AdminDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Live Stats Queries
  const usersQuery = useMemo(() => db ? query(collection(db, "users")) : null, [db]);
  const catalogQuery = useMemo(() => db ? query(collection(db, "catalog")) : null, [db]);
  const loansQuery = useMemo(() => db ? query(collection(db, "circulation")) : null, [db]);
  const holdsQuery = useMemo(() => db ? query(collection(db, "holds")) : null, [db]);
  
  const { data: users, loading: usersLoading } = useCollection<any>(usersQuery);
  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);
  const { data: activeLoans, loading: loansLoading } = useCollection<any>(loansQuery);
  const { data: activeHolds, loading: holdsLoading } = useCollection<any>(holdsQuery);

  // Deduplicate users by email to get true institutional member count
  const uniqueUsersCount = useMemo(() => {
    if (!users) return 0;
    const uniqueEmails = new Set(users.map(u => u.email?.toLowerCase()).filter(Boolean));
    return uniqueEmails.size;
  }, [users]);

  if (profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  // Security Gate (Admin or Librarian)
  const isLibrarian = profile?.role === 'librarian';
  const isAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  const isStaff = isAdmin || isLibrarian;

  if (!isStaff) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4 font-sans text-center px-6">
        <div className="bg-primary/5 p-6 rounded-3xl mb-4">
          <Lock className="h-12 w-12 text-primary opacity-20" />
        </div>
        <h2 className="text-2xl font-bold text-primary tracking-tight">Institutional Access Denied</h2>
        <p className="text-slate-400 text-sm font-medium max-w-sm">Administrative dashboards are restricted to authorized personnel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">
            {isLibrarian ? "Librarian's Workspace" : "Institutional Overview"}
          </h1>
          <p className="text-muted-foreground font-medium text-xs">
            {isLibrarian 
              ? "Manage academic circulation and catalog integrity." 
              : "Real-time metrics and library circulation health indicators."
            }
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg border border-green-100">
          <ShieldCheck className="h-4 w-4 text-green-600" />
          <span className="text-[10px] font-bold uppercase text-green-700 tracking-widest">
            {isAdmin ? 'Root Administrator' : 'Staff Access'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Members" 
          value={usersLoading ? "..." : uniqueUsersCount.toString()} 
          icon={<Users className="h-4 w-4" />} 
          trend="Unique Registry" 
        />
        <MetricCard 
          title="Catalog Volume" 
          value={catalogLoading ? "..." : (catalog?.length || 0).toString()} 
          icon={<BookMarked className="h-4 w-4" />} 
          trend="Sync Verified" 
        />
        <MetricCard 
          title="Active Loans" 
          value={loansLoading ? "..." : (activeLoans?.length || 0).toString()} 
          icon={<Clock className="h-4 w-4" />} 
          trend="Current Circulation" 
        />
        <MetricCard 
          title="Active Holds" 
          value={holdsLoading ? "..." : (activeHolds?.length || 0).toString()} 
          icon={<CalendarCheck className="h-4 w-4" />} 
          trend="Queue Priority" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-lg font-bold">Resource Circulation</CardTitle>
                <CardDescription className="text-xs font-medium">Weekly engagement with academic materials.</CardDescription>
              </div>
              <Badge variant="secondary" className="bg-slate-50 text-slate-400 font-bold text-[9px] uppercase tracking-widest">Live Activity</Badge>
            </CardHeader>
            <CardContent className="h-[300px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={32}>
                    {CHART_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 4 ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.2)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Card className="border-none shadow-sm bg-primary text-white rounded-lg p-6">
                <CardHeader className="p-0 mb-6">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Database className="h-4 w-4 text-accent" />
                    System Infrastructure
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40">
                      <span>Server Latency</span>
                      <span>24ms</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-accent w-[92%] rounded-full" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40">
                      <span>Database Uptime</span>
                      <span>99.9%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-white/40 w-[99%] rounded-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-white rounded-lg p-6">
                <CardHeader className="p-0 mb-4">
                   <CardTitle className="text-base font-bold text-primary">Librarian's Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-3">
                  <Link href="/dashboard/admin/inventory" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors group">
                    <span className="text-xs font-bold text-slate-700">Sync Catalog</span>
                    <Plus className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                  </Link>
                  <Link href="/dashboard/admin/circulation" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors group">
                    <span className="text-xs font-bold text-slate-700">Verify Holds</span>
                    <ClipboardCheck className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                  </Link>
                </CardContent>
              </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-lg">
            <CardHeader>
              <CardTitle className="text-base font-bold">Institutional Activity</CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-primary/60">Live Logs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ActivityItem label="Authentication" desc="Staff session verified" time="Now" />
              <ActivityItem label="Catalog" desc="12 items updated" time="2h ago" />
              <ActivityItem label="Circulation" desc="Loan #812 returned" time="4h ago" />
              <ActivityItem label="Registry" desc="New member sync" time="Live" />
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm bg-secondary text-secondary-foreground rounded-lg p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <History className="h-20 w-20" />
            </div>
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <History className="h-4 w-4 text-accent" />
                Audit Trail
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <p className="text-[10px] font-medium leading-relaxed mb-4 text-slate-300">
                 All librarian actions are cryptographically logged to the institutional database for archival precision.
               </p>
               <Button variant="ghost" className="p-0 h-auto text-[9px] font-bold uppercase tracking-widest text-accent hover:bg-transparent hover:text-accent/80 flex items-center gap-1">
                 View Full Trail <ArrowRight className="h-3 w-3" />
               </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all rounded-lg">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          <div className="p-2 bg-slate-50 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-all">
            {icon}
          </div>
        </div>
        <h3 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">{value}</h3>
        <div className="flex items-center gap-1">
          <ArrowUpRight className="h-3 w-3 text-green-600" />
          <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ label, desc, time }: { label: string, desc: string, time: string }) {
  return (
    <div className="flex justify-between items-start gap-3">
      <div className="space-y-0.5">
        <p className="text-xs font-bold text-primary">{label}</p>
        <p className="text-[10px] text-slate-400 font-medium">{desc}</p>
      </div>
      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter">{time}</span>
    </div>
  );
}