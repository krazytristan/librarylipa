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
  Bell, 
  Loader2, 
  ArrowRight, 
  Zap,
  TrendingUp,
  Bookmark,
  Activity,
  Cpu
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

  if (userLoading || profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/20" /></div>;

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
      {/* Scholar Dashboard Hero */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-secondary p-10 md:p-14 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          <div className="space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              <Zap className="h-3.5 w-3.5" /> Institutional Hub: Active
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              Welcome back, <br />
              <span className="text-accent italic font-serif">{profile?.displayName?.split(' ')[0] || "Scholar"}</span>.
            </h1>
            <p className="text-white/60 text-sm font-medium leading-relaxed max-w-lg">
              The AMA Lipa Node 01 is synchronized. You have {borrowedItems?.length || 0} active loans and {reservations?.length || 0} hold requests verified.
            </p>
          </div>
          <div className="relative w-full md:w-96 group">
            <div className="absolute inset-0 bg-accent/20 blur-2xl group-focus-within:bg-accent/40 transition-all rounded-2xl" />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-accent transition-colors z-20" />
            <Input 
              placeholder="Search institutional volumes..." 
              className="relative z-10 h-16 pl-14 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:bg-white/20 focus:ring-accent/50 rounded-2xl transition-all border-none"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 opacity-10 blur-[120px] pointer-events-none">
          <div className="h-[500px] w-[500px] rounded-full bg-primary" />
        </div>
        <div className="absolute bottom-0 left-0 p-10 opacity-5 pointer-events-none">
          <Cpu className="h-64 w-64" />
        </div>
      </section>

      {/* Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModernStatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-5 w-5" />} color="bg-blue-600" />
        <ModernStatCard title="Pending Holds" value={reservations?.length.toString() || "0"} icon={<Bookmark className="h-5 w-5" />} color="bg-amber-500" />
        <ModernStatCard title="Alert Ledger" value={alerts?.length.toString() || "0"} icon={<Bell className="h-5 w-5" />} color="bg-primary" />
        <ModernStatCard title="System Node" value="Live" icon={<TrendingUp className="h-5 w-5" />} color="bg-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {/* Active Circulation Registry */}
          <Card className="border-none shadow-sm bg-white rounded-[2rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-secondary">Circulation Registry</CardTitle>
                <CardDescription className="text-xs font-medium">Resources currently verified in your possession.</CardDescription>
              </div>
              <Activity className="h-5 w-5 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-32 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-8 hover:bg-slate-50/50 transition-all group">
                      <div className="flex items-center gap-8">
                        <div className="relative h-24 w-16 rounded-xl overflow-hidden shadow-lg border border-slate-100 group-hover:scale-105 transition-transform">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-1.5">
                          <p className="font-bold text-secondary text-sm group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[9px] font-bold uppercase py-0.5 bg-slate-50 border-slate-200">Due {item.dueDate}</Badge>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Node Verified</span>
                          </div>
                        </div>
                      </div>
                      <Link href="/dashboard/reservations">
                        <Button variant="ghost" className="h-12 px-8 text-[10px] font-bold uppercase tracking-widest text-primary hover:bg-primary/5 rounded-2xl">Details</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-32 px-10">
                  <div className="h-20 w-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner border border-slate-100">
                    <BookOpen className="h-8 w-8 text-slate-200" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">No active circulation</h3>
                  <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed italic">Your registry is clear. Access the catalog to discover institutional materials.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Research Insight Card */}
          <Link href="/dashboard/ai-discovery" className="block">
            <Card className="border-none shadow-xl hover:shadow-2xl transition-all duration-700 bg-primary text-white p-12 rounded-[2.5rem] relative overflow-hidden group">
              <div className="relative z-10 space-y-8 max-w-md">
                <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 group-hover:bg-accent group-hover:border-accent transition-all duration-500 shadow-xl">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold tracking-tight">AI Research Node</h3>
                  <p className="text-white/60 text-sm leading-relaxed font-medium">
                    Leverage semantic discovery to map high-relevance resources for your academic thesis or research papers.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-accent font-bold text-[10px] uppercase tracking-[0.3em] pt-4 group-hover:gap-6 transition-all">
                  Initiate Discovery <ArrowRight className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles className="h-80 w-80 rotate-12" />
              </div>
              <div className="absolute bottom-0 right-0 -mb-20 -mr-20 h-64 w-64 rounded-full bg-accent/20 blur-[120px] pointer-events-none" />
            </Card>
          </Link>
        </div>

        <div className="lg:col-span-4 space-y-10">
          {/* Institutional Alerts Ledger */}
          <Card className="border-none shadow-sm bg-white rounded-[2rem] overflow-hidden flex flex-col h-full">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8 flex flex-row items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Bell className="h-5 w-5" />
              </div>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-secondary">Alert Ledger</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2 flex-1">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-5 hover:bg-slate-50 rounded-2xl transition-all flex gap-5 group cursor-pointer border border-transparent hover:border-slate-100">
                    <div className="h-11 w-11 rounded-xl bg-white flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-primary transition-colors shadow-sm">
                      <Bell className="h-4 w-4 text-slate-300 group-hover:text-white transition-colors" />
                    </div>
                    <div className="min-w-0 space-y-1 flex-1">
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-[11px] font-bold text-secondary truncate group-hover:text-primary transition-colors">{alert.title}</span>
                        <span className="text-[9px] font-bold text-slate-300 shrink-0 uppercase tracking-tighter">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-32 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">Registry empty</div>
              )}
            </CardContent>
            <div className="p-8 border-t border-slate-50 bg-slate-50/20">
              <Link href="/dashboard/notifications" className="block">
                <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] h-12 hover:text-primary hover:bg-white rounded-2xl transition-all shadow-sm hover:shadow-md border border-transparent hover:border-slate-100">
                  Notification Archive
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="border-none shadow-sm bg-secondary text-white rounded-[2rem] p-10 space-y-8 relative overflow-hidden">
            <div className="relative z-10 space-y-8">
              <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                <Zap className="h-7 w-7 text-accent" />
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-bold uppercase tracking-widest text-accent">Node Synchronization</h4>
                <p className="text-xs text-white/50 leading-relaxed font-medium italic">
                  Member activity is verified via Node Lipa 01. Resource integrity is maintained through end-to-end archival protocols.
                </p>
              </div>
            </div>
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <Cpu className="h-40 w-40" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ModernStatCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-[1.5rem] hover:shadow-xl transition-all group overflow-hidden border border-transparent hover:border-slate-100">
      <CardContent className="p-8 relative">
        <div className="flex items-center justify-between mb-6">
          <div className={`h-12 w-12 rounded-2xl ${color} flex items-center justify-center text-white shadow-xl shadow-current/20 group-hover:scale-110 transition-transform`}>
            {icon}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        </div>
        <h3 className="text-3xl font-bold text-secondary tracking-tight">{value}</h3>
        <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 h-24 w-24 rounded-full bg-slate-50 group-hover:scale-110 transition-transform pointer-events-none -z-0" />
      </CardContent>
    </Card>
  );
}