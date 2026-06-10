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
    <div className="space-y-10 animate-in fade-in duration-700 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Student Feed
          </h1>
          <p className="text-slate-500 font-medium text-sm">
            Welcome back, <span className="text-primary font-bold">{user?.displayName?.split(' ')[0] || "Student"}</span>. Here is your institutional status.
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard/catalog">
            <Button className="h-10 px-5 gap-2 font-bold shadow-lg shadow-primary/20 bg-primary rounded-lg text-xs uppercase tracking-widest">
              <Search className="h-4 w-4" /> Explore Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-4 w-4" />} trend="Current" />
        <StatCard title="Reservations" value={reservations?.length.toString() || "0"} icon={<Calendar className="h-4 w-4" />} trend="Queue" />
        <StatCard title="Account Status" value="Good" icon={<ShieldCheck className="h-4 w-4" />} trend="Verified" isGood />
        <StatCard title="Member Points" value="120" icon={<Sparkles className="h-4 w-4" />} trend="Reward" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-xl bg-white overflow-hidden rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-slate-50 px-6 pt-6">
              <div>
                <CardTitle className="text-lg font-bold tracking-tight text-slate-800">Current Borrowings</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Registry Sync Active</CardDescription>
              </div>
              <div className="h-10 w-10 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
                <BookOpen className="h-5 w-5 text-slate-400" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-16 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all group cursor-default">
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-11 bg-primary/5 border border-primary/10 rounded-md overflow-hidden shadow-sm">
                          <Image 
                            src={item.imageUrl || defaultBookCover} 
                            alt={item.title} 
                            fill 
                            className="object-cover"
                            data-ai-hint="book cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-sm">Due: {item.dueDate}</span>
                             <span className={`text-[9px] font-bold uppercase tracking-widest ${item.status === 'overdue' ? 'text-destructive' : 'text-green-600'}`}>
                               {item.status || 'Active'}
                             </span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" className="font-bold h-8 px-4 border-slate-200 hover:bg-primary hover:text-white transition-all rounded-lg text-[9px] uppercase tracking-widest">RENEW</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-slate-400 font-bold uppercase tracking-widest text-[10px] italic">
                  No active loans recorded.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/dashboard/catalog" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-primary/5 transition-all duration-300 bg-white relative overflow-hidden p-2 rounded-lg">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                   <Search className="h-16 w-16 text-primary" />
                </div>
                <CardHeader className="relative z-10 p-4">
                  <CardTitle className="font-bold text-lg text-primary group-hover:translate-x-1 transition-transform">Institutional Catalog</CardTitle>
                  <CardDescription className="text-xs font-medium text-slate-500 mt-1">Search the digitized volumes.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-primary/20 transition-all duration-300 bg-primary text-white relative overflow-hidden p-2 rounded-lg">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                   <Sparkles className="h-16 w-16" />
                </div>
                <CardHeader className="relative z-10 p-4">
                  <CardTitle className="font-bold text-lg group-hover:translate-x-1 transition-transform">AI Research Assistant</CardTitle>
                  <CardDescription className="text-white/80 text-xs font-medium mt-1">Semantic recommendations.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-xl bg-white overflow-hidden rounded-lg">
            <CardHeader className="bg-slate-50/30 border-b border-slate-100 px-6 py-4">
              <CardTitle className="flex items-center gap-3 text-primary text-sm font-bold">
                <Bell className="h-4 w-4" />
                Institutional Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-5 px-6 pb-6">
              <NotificationItem title="Finals Schedule" time="2h ago" description="Library open 24/7 for exam week." />
              <NotificationItem title="New Arrivals" time="1d ago" description="15 new CS textbooks added." />
              <NotificationItem title="System Update" time="2d ago" description="AI Engine v2.5 is now live." />
              <Button variant="ghost" className="w-full h-8 text-[9px] font-bold text-slate-400 hover:text-primary gap-2 uppercase tracking-widest rounded-lg">
                View All <ArrowRight className="h-3 w-3" />
              </Button>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-xl bg-secondary text-white rounded-lg">
            <CardContent className="pt-8 px-6 pb-8 space-y-3 text-center">
              <div className="bg-accent h-10 w-10 rounded-lg flex items-center justify-center text-secondary mx-auto shadow-lg shadow-accent/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold tracking-tight">Session Secure</h3>
                <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest leading-relaxed">
                  Institutional policies apply to all materials.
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
    <Card className="border-none shadow-lg bg-white overflow-hidden group hover:shadow-primary/5 transition-all duration-300 rounded-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
        <CardTitle className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{title}</CardTitle>
        <div className="p-2 bg-slate-50 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">{icon}</div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <div className="text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
        <p className={`text-[9px] font-bold mt-2 uppercase tracking-widest ${isGood ? 'text-green-600' : 'text-slate-400'}`}>
          {trend} Status
        </p>
      </CardContent>
    </Card>
  );
}

function NotificationItem({ title, time, description }: { title: string, time: string, description: string }) {
  return (
    <div className="flex flex-col gap-1 group cursor-pointer rounded-lg hover:bg-slate-50 transition-all p-2 -mx-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</span>
        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-tighter">{time}</span>
      </div>
      <p className="text-[10px] text-slate-500 leading-relaxed font-medium line-clamp-1">{description}</p>
    </div>
  );
}
