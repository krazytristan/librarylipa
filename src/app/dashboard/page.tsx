'use client';

import { useMemo, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Sparkles, 
  BookOpen, 
  Clock, 
  Calendar, 
  Bell, 
  Loader2, 
  ArrowRight, 
  BookMarked, 
  RotateCcw,
  Zap,
  TrendingUp,
  Bookmark
} from "lucide-react";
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
  const [localSearch, setLocalSearch] = useState("");

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  const userRef = useMemo(() => (db && user ? doc(db, 'users', user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  useEffect(() => {
    if (!profileLoading && profile) {
      const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
      if (isStaff) router.push('/dashboard/admin');
    }
  }, [profile, profileLoading, user, router]);

  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);
  const reservationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "reservations")) : null), [db, user]);
  const notificationsQuery = useMemo(() => (db && user ? query(collection(db, "notifications"), where("recipientId", "in", ["staff", user.uid]), orderBy("createdAt", "desc"), limit(4)) : null), [db, user]);

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations } = useCollection<any>(reservationsQuery);
  const { data: alerts } = useCollection<any>(notificationsQuery);

  if (userLoading || profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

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

  return (
    <div className="space-y-10 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-12">
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] bg-secondary p-8 md:p-12 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              <Zap className="h-3 w-3" /> Digital Academic Hub
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              Welcome back, <br />
              <span className="text-accent italic font-serif">{profile?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "Scholar"}</span>.
            </h1>
            <p className="text-white/60 text-sm font-medium leading-relaxed">
              Your institutional dashboard is synchronized. You have {borrowedItems?.length || 0} active loans and {reservations?.length || 0} pending hold requests across the AMA network.
            </p>
          </div>
          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-accent transition-colors" />
            <Input 
              placeholder="Search volumes..." 
              className="h-14 pl-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:bg-white/20 focus:ring-accent/50 rounded-2xl transition-all"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 opacity-10 blur-3xl pointer-events-none">
          <div className="h-96 w-96 rounded-full bg-primary" />
        </div>
      </section>

      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModernStatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-5 w-5" />} color="bg-blue-500" />
        <ModernStatCard title="Pending Holds" value={reservations?.length.toString() || "0"} icon={<Bookmark className="h-5 w-5" />} color="bg-amber-500" />
        <ModernStatCard title="System Alerts" value={alerts?.length.toString() || "0"} icon={<Bell className="h-5 w-5" />} color="bg-primary" />
        <ModernStatCard title="Research Pulse" value="Live" icon={<TrendingUp className="h-5 w-5" />} color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {/* Enhanced Circulation Table */}
          <Card className="border-none shadow-sm bg-white rounded-[1.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-50">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-secondary">Current Circulation</CardTitle>
                  <CardDescription className="text-xs font-medium">Resources currently in your possession.</CardDescription>
                </div>
                <Link href="/dashboard/catalog">
                  <Button variant="outline" size="sm" className="h-9 px-4 text-[10px] font-bold uppercase tracking-widest rounded-lg border-slate-200 hover:bg-slate-50">
                    Browse All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-8 hover:bg-slate-50/50 transition-all group">
                      <div className="flex items-center gap-6">
                        <div className="relative h-20 w-14 rounded-xl overflow-hidden shadow-md group-hover:scale-105 transition-transform">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-secondary text-sm group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[9px] font-bold uppercase py-0.5 bg-slate-50">Due {item.dueDate}</Badge>
                            <span className="text-[10px] text-slate-400 font-medium">Verified Loan</span>
                          </div>
                        </div>
                      </div>
                      <Link href="/dashboard/reservations">
                        <Button variant="ghost" size="sm" className="h-10 px-6 text-[10px] font-bold uppercase tracking-widest text-primary hover:bg-primary/5 rounded-xl">View Details</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 px-8">
                  <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <BookOpen className="h-8 w-8 text-slate-200" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">No active loans</h3>
                  <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed italic">Your circulation record is clear. Visit the catalog to discover new academic materials.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Discovery Hero Card */}
          <Link href="/dashboard/ai-discovery" className="block">
            <Card className="border-none shadow-xl hover:shadow-2xl transition-all duration-500 bg-primary text-white p-10 rounded-[2rem] relative overflow-hidden group">
              <div className="relative z-10 space-y-6 max-w-md">
                <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 group-hover:bg-accent group-hover:border-accent transition-all duration-500">
                  <Sparkles className="h-7 w-7 text-white" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold tracking-tight">AI Research Intelligence</h3>
                  <p className="text-white/60 text-sm leading-relaxed font-medium">
                    Leverage our semantic engine to identify highly relevant resources for your academic papers and research projects.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-[0.3em] pt-4 group-hover:gap-4 transition-all">
                  Launch Discovery <ArrowRight className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles className="h-64 w-64 rotate-12" />
              </div>
              <div className="absolute bottom-0 right-0 -mb-12 -mr-12 h-48 w-48 rounded-full bg-accent/20 blur-3xl pointer-events-none" />
            </Card>
          </Link>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <Card className="border-none shadow-sm bg-white rounded-[1.5rem] overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Bell className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-secondary">Alert Ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-4 hover:bg-slate-50 rounded-2xl transition-all flex gap-4 group">
                    <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-white transition-colors">
                      <Bell className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[11px] font-bold text-secondary truncate">{alert.title}</span>
                        <span className="text-[9px] font-bold text-slate-300 shrink-0 uppercase">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 leading-tight">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">No alerts found</div>
              )}
              <Link href="/dashboard/notifications" className="block pt-4">
                <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] h-11 hover:text-primary hover:bg-slate-50 rounded-xl transition-all">
                  View Notification Archive
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-secondary text-white rounded-[1.5rem] p-8 space-y-6">
            <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-accent" />
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-bold uppercase tracking-widest text-accent">Institutional Sync</h4>
              <p className="text-xs text-white/50 leading-relaxed font-medium italic">
                All records are synchronized in real-time with the central Lipa Node. Possession of resources is verified at every institutional entry point.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ModernStatCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-[1.25rem] hover:shadow-md transition-all group overflow-hidden">
      <CardContent className="p-6 relative">
        <div className="flex items-center justify-between mb-4">
          <div className={`h-10 w-10 rounded-xl ${color} flex items-center justify-center text-white shadow-lg shadow-current/10`}>
            {icon}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        </div>
        <h3 className="text-2xl font-bold text-secondary tracking-tight">{value}</h3>
        <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 h-20 w-20 rounded-full bg-slate-50 group-hover:scale-110 transition-transform pointer-events-none -z-0" />
      </CardContent>
    </Card>
  );
}
