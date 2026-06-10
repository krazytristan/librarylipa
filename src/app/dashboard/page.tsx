'use client';

import { useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, BookOpen, Clock, Calendar, Bell, ShieldCheck, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  useEffect(() => {
    if (!profileLoading && profile) {
      const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
      if (isStaff) {
        router.push('/dashboard/admin');
      }
    }
  }, [profile, profileLoading, user, router]);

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

  if (userLoading || profileLoading) {
    return (
      <div className="flex h-full items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) {
    return (
      <div className="flex h-full items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            Student Feed
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Welcome back, <span className="text-primary font-bold">{user?.displayName?.split(' ')[0] || "Student"}</span>. Here is your status.
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard/catalog">
            <Button className="h-14 px-8 gap-3 font-bold shadow-2xl shadow-primary/20 bg-primary rounded-[2rem]">
              <Search className="h-5 w-5" /> Explore Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-5 w-5" />} trend="Borrowed" />
        <StatCard title="Reservations" value={reservations?.length.toString() || "0"} icon={<Calendar className="h-5 w-5" />} trend="In Queue" />
        <StatCard title="Status" value="Good" icon={<ShieldCheck className="h-5 w-5" />} trend="Institutional" isGood />
        <StatCard title="Member Points" value="120" icon={<Sparkles className="h-5 w-5" />} trend="Reward" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="flex flex-row items-center justify-between pb-6 border-b border-slate-50 px-8 pt-10">
              <div>
                <CardTitle className="text-xl font-bold tracking-tight text-slate-800">Current Borrowings</CardTitle>
                <CardDescription className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mt-1">Inventory Sync Active</CardDescription>
              </div>
              <div className="h-14 w-14 bg-slate-50 rounded-[1.5rem] flex items-center justify-center border border-slate-100">
                <BookOpen className="h-7 w-7 text-slate-400" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-20 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-8 hover:bg-slate-50/50 transition-all group cursor-default">
                      <div className="flex items-center gap-6">
                        <div className="relative h-20 w-14 bg-primary/5 border border-primary/10 rounded-[1rem] overflow-hidden shadow-md">
                          <Image 
                            src={item.imageUrl || defaultBookCover} 
                            alt={item.title} 
                            fill 
                            className="object-cover"
                            data-ai-hint="book cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-lg group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-3 mt-2">
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">Due: {item.dueDate}</span>
                             <span className={`text-[10px] font-bold uppercase tracking-widest ${item.status === 'overdue' ? 'text-destructive' : 'text-green-600'}`}>
                               {item.status || 'Active'}
                             </span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" className="font-bold h-11 px-6 border-slate-200 hover:bg-primary hover:text-white transition-all rounded-[1.5rem] text-[11px] uppercase tracking-widest">RENEW</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-28 text-slate-400 font-bold uppercase tracking-[0.3em] text-xs italic">
                  No active loans found.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Link href="/dashboard/catalog" className="group">
              <Card className="h-full border-none shadow-2xl hover:shadow-primary/10 transition-all duration-500 bg-white relative overflow-hidden p-4 rounded-[2.5rem]">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                   <Search className="h-32 w-32 text-primary" />
                </div>
                <CardHeader className="relative z-10">
                  <CardTitle className="font-bold text-2xl text-primary group-hover:translate-x-2 transition-transform">Catalog</CardTitle>
                  <CardDescription className="text-sm font-medium text-slate-500 mt-2">Search 4,000+ digitized volumes.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full border-none shadow-2xl hover:shadow-primary/30 transition-all duration-500 bg-primary text-white relative overflow-hidden p-4 rounded-[2.5rem]">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                   <Sparkles className="h-32 w-32" />
                </div>
                <CardHeader className="relative z-10">
                  <CardTitle className="font-bold text-2xl group-hover:translate-x-2 transition-transform">AI Assistant</CardTitle>
                  <CardDescription className="text-white/80 text-sm font-medium mt-2">Smart resource recommendations.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="bg-slate-50/30 border-b border-slate-100 px-8 py-6">
              <CardTitle className="flex items-center gap-4 text-primary text-lg font-bold">
                <Bell className="h-5 w-5" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 pt-8 px-8">
              <NotificationItem title="Finals Schedule" time="2h ago" description="Library open 24/7 for final exams week." />
              <NotificationItem title="New Arrivals" time="1d ago" description="15 new CS textbooks added." />
              <NotificationItem title="System Update" time="2d ago" description="AI Engine v2.5 is live." />
              <Button variant="ghost" className="w-full h-12 text-[10px] font-bold text-slate-400 hover:text-primary gap-3 uppercase tracking-widest rounded-[1.5rem]">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-2xl shadow-slate-200/50 bg-secondary text-white rounded-[2.5rem]">
            <CardContent className="pt-12 px-10 pb-12 space-y-6 text-center">
              <div className="bg-accent h-16 w-16 rounded-[1.8rem] flex items-center justify-center text-secondary mx-auto shadow-2xl shadow-accent/30">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold tracking-tight">Session Secure</h3>
                <p className="text-white/60 text-[11px] font-bold uppercase tracking-widest leading-relaxed">
                  Institutional policies apply to all borrowed materials.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, isGood }: { title: string, value: string, icon: React.ReactNode, trend: string, isGood?: boolean }) {
  return (
    <Card className="border-none shadow-2xl bg-white overflow-hidden group hover:shadow-primary/5 transition-all duration-500 rounded-[2.5rem] border-b-4 border-transparent hover:border-primary/20">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 px-8 pt-8">
        <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</CardTitle>
        <div className="p-3 bg-slate-50 rounded-[1.2rem] text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500">{icon}</div>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <div className="text-4xl font-bold text-slate-900 tracking-tight">{value}</div>
        <p className={`text-[10px] font-bold mt-3 uppercase tracking-[0.2em] ${isGood ? 'text-green-600' : 'text-slate-400'}`}>
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}

function NotificationItem({ title, time, description }: { title: string, time: string, description: string }) {
  return (
    <div className="flex flex-col gap-2 group cursor-pointer rounded-[1.5rem] hover:bg-slate-50 transition-all p-4 -mx-2">
      <div className="flex justify-between items-center">
        <span className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</span>
        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{time}</span>
      </div>
      <p className="text-[11px] text-slate-500 leading-relaxed font-medium line-clamp-2">{description}</p>
    </div>
  );
}
