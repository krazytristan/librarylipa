
'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, BookOpen, Clock, Calendar, Bell, ShieldCheck, Loader2 } from "lucide-react";
import Link from "next/link";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();

  // Queries for real data
  const borrowedQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "borrowed"));
  }, [db, user]);

  const reservationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "reservations"));
  }, [db, user]);

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations, loading: reservationsLoading } = useCollection<any>(reservationsQuery);

  if (userLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-[9px] font-bold uppercase tracking-wider">
            Verified Academic Profile
          </div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            Hello, <span className="text-primary">{user?.displayName?.split(' ')[0] || "Scholar"}</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-xl">
            Welcome to your academic command center. Track your research and library status in real-time.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/catalog">
            <Button className="h-12 px-8 gap-2 font-bold shadow-lg shadow-primary/20 bg-primary">
              <Search className="h-4 w-4" /> Explore Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Books Held" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-5 w-5" />} trend="Active Loans" />
        <StatCard title="In Queue" value={reservations?.length.toString() || "0"} icon={<Calendar className="h-5 w-5" />} trend="Next Holds" />
        <StatCard title="Status" value="Good" icon={<ShieldCheck className="h-5 w-5" />} trend="Institutional Standing" isGood />
        <StatCard title="Points" value="120" icon={<Sparkles className="h-5 w-5" />} trend="Library Rewards" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-6 border-b border-slate-50">
              <div>
                <CardTitle className="text-xl font-bold tracking-tight">Active Borrowings</CardTitle>
                <CardDescription className="font-medium">Track your active loans and upcoming due dates.</CardDescription>
              </div>
              <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-slate-400" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all group cursor-default">
                      <div className="flex items-center gap-5">
                        <div className="h-14 w-11 bg-primary/5 border border-primary/10 rounded-lg flex items-center justify-center shadow-sm">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-lg group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">Due: {item.dueDate}</span>
                             <span className={`text-[10px] font-bold uppercase tracking-widest ${item.status === 'overdue' ? 'text-destructive' : 'text-green-600'}`}>
                               {item.status || 'Normal'}
                             </span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="font-bold h-10 px-6 border-slate-200 hover:bg-primary hover:text-white transition-all rounded-xl">Renew</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-slate-400 font-bold uppercase tracking-widest text-sm italic">
                  No active loans found in your record.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Link href="/dashboard/catalog" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-white relative overflow-hidden p-2">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                   <Search className="h-32 w-32 text-primary" />
                </div>
                <CardHeader>
                  <CardTitle className="font-bold text-primary group-hover:translate-x-1 transition-transform">Catalog Explorer</CardTitle>
                  <CardDescription className="font-medium text-slate-500">Search the entire digitized collection of AMA Lipa.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-primary text-white relative overflow-hidden p-2">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                   <Sparkles className="h-32 w-32" />
                </div>
                <CardHeader>
                  <CardTitle className="font-bold group-hover:translate-x-1 transition-transform">AI Research Assistant</CardTitle>
                  <CardDescription className="text-white/80 font-medium">Get high-precision resource recommendations.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/30 border-b border-slate-100">
              <CardTitle className="flex items-center gap-3 text-primary text-lg font-bold">
                <Bell className="h-5 w-5" />
                Institutional Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <NotificationItem title="Finals Schedule" time="2h ago" description="Library will be open 24/7 during final exams week." />
              <NotificationItem title="New Arrivals" time="1d ago" description="15 new computer science textbooks have been added." />
              <NotificationItem title="System Update" time="2d ago" description="AI Research engine version 2.5 is now live." />
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-secondary text-white">
            <CardContent className="pt-8 space-y-4">
              <div className="bg-accent h-10 w-10 rounded-xl flex items-center justify-center text-secondary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold tracking-tight">Session Secured</h3>
              <p className="text-white/60 text-sm font-medium leading-relaxed">
                Your scholarly session is encrypted and verified. Institutional policies apply to all borrowed materials.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, isGood }: { title: string, value: string, icon: React.ReactNode, trend: string, isGood?: boolean }) {
  return (
    <Card className="border-none shadow-lg bg-white overflow-hidden group hover:shadow-xl transition-all">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</CardTitle>
        <div className="p-2.5 bg-slate-50 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-all">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
        <p className={`text-[10px] font-bold mt-2 uppercase tracking-widest ${isGood ? 'text-green-600' : 'text-slate-400'}`}>
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}

function NotificationItem({ title, time, description }: { title: string, time: string, description: string }) {
  return (
    <div className="flex flex-col gap-2 group cursor-pointer p-2 rounded-xl hover:bg-slate-50 transition-all">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</span>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{time}</span>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
    </div>
  );
}
