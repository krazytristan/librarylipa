'use client';

import { useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, BookOpen, Clock, Calendar, Bell, ShieldCheck, Loader2, ArrowRight, BookMarked, RotateCcw } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc, where, orderBy, limit } from "firebase/firestore";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";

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

  // Live collections for Student Dashboard
  const borrowedQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "borrowed"));
  }, [db, user]);

  const reservationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "reservations"));
  }, [db, user]);

  const notificationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "notifications"),
      where("recipientId", "in", ["staff", user.uid]),
      orderBy("createdAt", "desc"),
      limit(3)
    );
  }, [db, user]);

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations, loading: reservationsLoading } = useCollection<any>(reservationsQuery);
  const { data: alerts } = useCollection<any>(notificationsQuery);

  if (userLoading || profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const formatTime = (timestamp: any) => {
    if (!timestamp) return "...";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'reservation': return <BookMarked className="h-3.5 w-3.5" />;
      case 'approval': return <ShieldCheck className="h-3.5 w-3.5" />;
      case 'return': return <RotateCcw className="h-3.5 w-3.5" />;
      case 'system': return <Sparkles className="h-3.5 w-3.5" />;
      default: return <Bell className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Feed</h1>
          <p className="text-slate-500 font-medium text-xs">
            Welcome back, <span className="text-primary font-bold">{profile?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "Student"}</span>. Review your institutional activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/catalog">
            <Button size="sm" className="h-10 px-6 gap-2 font-bold shadow-lg shadow-primary/10 bg-primary rounded-lg text-[10px] uppercase tracking-widest">
              <Search className="h-3.5 w-3.5" /> Explore Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-4 w-4" />} label="Current" />
        <StatCard title="Reservations" value={reservations?.length.toString() || "0"} icon={<Calendar className="h-4 w-4" />} label="Hold Queue" />
        <StatCard title="Account Status" value="Good" icon={<ShieldCheck className="h-4 w-4" />} label="Verified" isGood />
        <StatCard title="Reward Points" value="120" icon={<Sparkles className="h-4 w-4" />} label="Academic Rank" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-slate-50 px-6 pt-6">
              <div>
                <CardTitle className="text-lg font-bold tracking-tight text-slate-800">Current Borrowings</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Institutional Registry Sync</CardDescription>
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
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="relative h-14 w-10 bg-primary/5 border border-primary/10 rounded-lg overflow-hidden shadow-sm">
                          <Image 
                            src={item.imageUrl || defaultBookCover} 
                            alt={item.title} 
                            fill 
                            className="object-cover"
                            data-ai-hint="book cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-slate-900 text-sm group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-2">
                             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">Due: {item.dueDate}</span>
                             <Badge variant="outline" className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0 border-none rounded-md ${new Date(item.dueDate) < new Date() ? 'text-destructive bg-destructive/5' : 'text-green-600 bg-green-50'}`}>
                               {new Date(item.dueDate) < new Date() ? 'Overdue' : 'Active'}
                             </Badge>
                          </div>
                        </div>
                      </div>
                      <Link href="/dashboard/reservations">
                        <Button variant="ghost" size="sm" className="font-bold text-[9px] uppercase tracking-widest text-slate-400 hover:text-primary">
                          Details <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 px-6">
                  <BookOpen className="h-10 w-10 text-slate-100 mx-auto mb-4" />
                  <p className="text-slate-300 font-bold uppercase tracking-[0.2em] text-[10px] italic">
                    No active institutional loans.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/dashboard/catalog" className="group">
              <Card className="h-full border-none shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 bg-white relative overflow-hidden rounded-lg">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                   <Search className="h-16 w-16 text-primary" />
                </div>
                <CardHeader className="relative z-10 p-6">
                  <CardTitle className="font-bold text-base text-primary group-hover:translate-x-1 transition-transform">Institutional Catalog</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-2">Browse the global volumes.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full border-none shadow-sm hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 bg-primary text-white relative overflow-hidden rounded-lg">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                   <Sparkles className="h-16 w-16" />
                </div>
                <CardHeader className="relative z-10 p-6">
                  <CardTitle className="font-bold text-base group-hover:translate-x-1 transition-transform">AI Research Assistant</CardTitle>
                  <CardDescription className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-2">Advanced semantic search.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-lg">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
              <CardTitle className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.2em]">
                <Bell className="h-3.5 w-3.5" />
                Institutional Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-2">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <NotificationItem 
                    key={alert.id}
                    title={alert.title} 
                    time={formatTime(alert.createdAt)} 
                    description={alert.message} 
                    icon={getIcon(alert.type)} 
                  />
                ))
              ) : (
                <div className="py-12 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">
                  No recent alerts
                </div>
              )}
              <div className="pt-2 px-2">
                <Link href="/dashboard/notifications">
                  <Button variant="ghost" className="w-full h-9 text-[9px] font-bold text-slate-400 hover:text-primary gap-2 uppercase tracking-widest rounded-lg transition-colors">
                    View Archive <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm bg-secondary text-white rounded-lg p-8 relative overflow-hidden group">
            <CardContent className="p-0 space-y-4 relative z-10">
              <div className="bg-accent h-10 w-10 rounded-lg flex items-center justify-center text-secondary shadow-lg shadow-accent/20 group-hover:scale-110 transition-transform">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold tracking-tight">Session Secure</h3>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                  Institutional policies apply to all data and materials.
                </p>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <ShieldCheck className="h-32 w-32" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, label, isGood }: { title: string, value: string, icon: React.ReactNode, label: string, isGood?: boolean }) {
  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 rounded-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
        <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</CardTitle>
        <div className="p-2 bg-slate-50 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">{icon}</div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <div className="text-xl font-bold text-slate-900 tracking-tight">{value}</div>
        <div className="flex items-center gap-1.5 mt-2">
          {isGood && <div className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />}
          <p className={`text-[9px] font-bold uppercase tracking-widest ${isGood ? 'text-green-600' : 'text-slate-400'}`}>
            {label}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function NotificationItem({ title, time, description, icon }: { title: string, time: string, description: string, icon: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-3 rounded-lg hover:bg-slate-50 transition-all group cursor-pointer">
      <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-100 shrink-0 group-hover:bg-white transition-colors">
        <div className="text-primary/30 group-hover:text-primary transition-colors">
          {icon}
        </div>
      </div>
      <div className="flex-1 space-y-0.5 min-w-0">
        <div className="flex justify-between items-center">
          <span className="text-[11px] font-bold text-slate-900 group-hover:text-primary transition-colors truncate">{title}</span>
          <span className="text-[8px] text-slate-300 font-bold uppercase tracking-tighter shrink-0">{time}</span>
        </div>
        <p className="text-[10px] text-slate-500 leading-tight font-medium line-clamp-1">{description}</p>
      </div>
    </div>
  );
}
