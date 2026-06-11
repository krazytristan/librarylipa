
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
  Cpu,
  RotateCcw,
  ShieldCheck,
  CalendarDays
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc, where, orderBy, limit, addDoc, serverTimestamp } from "firebase/firestore";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [localSearch, setLocalSearch] = useState("");

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  const userRef = useMemo(() => (db && user ? doc(db, 'users', user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Staff redirection
  useEffect(() => {
    if (!profileLoading && profile) {
      const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
      if (isStaff) router.push('/dashboard/admin');
    }
  }, [profile, profileLoading, user, router]);

  // Data Collections
  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);
  const reservationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "reservations")) : null), [db, user]);
  const notificationsQuery = useMemo(() => (db && user ? query(collection(db, "notifications"), where("recipientId", "in", ["staff", user.uid]), orderBy("createdAt", "desc"), limit(4)) : null), [db, user]);
  const catalogQuery = useMemo(() => (db ? query(collection(db, "catalog"), limit(3)) : null), [db]);

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations } = useCollection<any>(reservationsQuery);
  const { data: alerts } = useCollection<any>(notificationsQuery);
  const { data: arrivals } = useCollection<any>(catalogQuery);

  const handleRenewRequest = async (item: any) => {
    if (!db || !user) return;
    try {
      await addDoc(collection(db, "notifications"), {
        recipientId: 'staff',
        title: "Extension Requested",
        message: `${profile?.displayName || user.displayName} requested a loan extension for "${item.title}".`,
        type: "system",
        createdAt: serverTimestamp(),
        read: false
      });
      toast({ title: "Request Dispatched", description: "The Librarian has been notified of your extension request." });
    } catch (err) {
      toast({ variant: "destructive", title: "Sync Error", description: "Institutional node communication failed." });
    }
  };

  if (userLoading || profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const formatTime = (timestamp: any) => {
    if (!timestamp) return "...";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-12">
      {/* Refined Scholar Hero */}
      <section className="relative overflow-hidden rounded-lg bg-secondary p-8 md:p-12 text-white border border-slate-800 shadow-xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/5 border border-white/10 text-[9px] font-bold uppercase tracking-[0.2em] text-accent">
              <ShieldCheck className="h-3 w-3" /> Node Authentication: Verified
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-none">
              Welcome, <span className="text-accent">{profile?.displayName?.split(' ')[0] || "Scholar"}</span>.
            </h1>
            <p className="text-slate-400 text-xs font-medium leading-relaxed max-w-md">
              Your institutional profile is active. You have {borrowedItems?.length || 0} active circulation records and {reservations?.length || 0} pending hold requests.
            </p>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-accent transition-colors z-20" />
            <Input 
              placeholder="Search institutional volumes or AI discovery..." 
              className="relative z-10 h-12 pl-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:bg-white/10 focus:ring-accent/30 rounded-lg transition-all border"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
          <Cpu className="h-48 w-48" />
        </div>
      </section>

      {/* Metric Grid - Balanced Sizes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Loans" value={borrowedItems?.length || 0} icon={<Clock className="h-4 w-4" />} color="text-blue-500" />
        <StatCard title="Hold Queue" value={reservations?.length || 0} icon={<Bookmark className="h-4 w-4" />} color="text-amber-500" />
        <StatCard title="Node Alerts" value={alerts?.length || 0} icon={<Bell className="h-4 w-4" />} color="text-primary" />
        <StatCard title="System Node" value="Live" icon={<TrendingUp className="h-4 w-4" />} color="text-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Core Functions */}
        <div className="lg:col-span-8 space-y-8">
          {/* Circulation Ledger */}
          <Card className="border-none shadow-sm rounded-lg overflow-hidden bg-white border border-slate-100">
            <CardHeader className="p-6 border-b border-slate-50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-secondary">Active Circulation</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resources currently verified in possession.</CardDescription>
              </div>
              <Activity className="h-4 w-4 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-20 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 hover:bg-slate-50/50 transition-all group gap-4">
                      <div className="flex items-center gap-6">
                        <div className="relative h-16 w-11 rounded shadow-sm border border-slate-100 overflow-hidden flex-shrink-0">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-secondary text-sm leading-tight">{item.title}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[9px] font-bold border-slate-200">Due: {item.dueDate}</Badge>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Lipa Node 01</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRenewRequest(item)}
                          className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary rounded-md"
                        >
                          <RotateCcw className="h-3 w-3 mr-2" /> Extend
                        </Button>
                        <Link href="/dashboard/reservations">
                          <Button size="sm" className="h-9 px-4 text-[10px] font-bold uppercase tracking-widest rounded-md">Verified Slip</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 px-6">
                  <BookOpen className="h-8 w-8 text-slate-100 mx-auto mb-4" />
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">No active circulation records.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* New Arrivals Preview */}
          <div className="space-y-4">
             <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Institutional Arrivals</h3>
                <Link href="/dashboard/catalog" className="text-[9px] font-bold text-primary hover:underline uppercase tracking-widest">Full Catalog Discovery</Link>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {arrivals?.map((book: any) => (
                  <Card key={book.id} className="border-none shadow-sm rounded-lg overflow-hidden group">
                    <div className="relative aspect-[3/2] overflow-hidden">
                      <Image src={book.imageUrl || defaultBookCover} alt={book.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-2 left-3 right-3">
                         <p className="text-white text-[10px] font-bold truncate">{book.title}</p>
                         <p className="text-white/60 text-[8px] font-bold uppercase tracking-widest">{book.author}</p>
                      </div>
                    </div>
                  </Card>
                ))}
             </div>
          </div>
        </div>

        {/* Right Column - Intelligence & Updates */}
        <div className="lg:col-span-4 space-y-8">
          {/* AI Discovery Card */}
          <Card className="border-none shadow-lg bg-primary text-white p-8 rounded-lg relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="h-12 w-12 rounded-lg bg-white/10 flex items-center justify-center border border-white/20 shadow-xl group-hover:scale-110 transition-transform">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight">AI Research Node</h3>
                <p className="text-white/60 text-[11px] leading-relaxed font-medium">
                  Utilize semantic intelligence to map institutional cross-references for your academic thesis.
                </p>
              </div>
              <Link href="/dashboard/ai-discovery" className="block">
                <Button variant="outline" className="w-full h-10 border-white/20 text-white hover:bg-white/10 text-[10px] font-bold uppercase tracking-widest rounded-lg">
                  Initiate Discovery <ArrowRight className="h-3 w-3 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="absolute bottom-0 right-0 -mb-8 -mr-8 h-32 w-32 rounded-full bg-accent/20 blur-[60px] pointer-events-none" />
          </Card>

          {/* Institutional Ledger */}
          <Card className="border-none shadow-sm rounded-lg overflow-hidden bg-white border border-slate-100 h-full flex flex-col">
            <CardHeader className="p-6 border-b border-slate-50 bg-slate-50/30">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary flex items-center gap-2">
                <Activity className="h-3 w-3 text-primary" /> Alert Ledger
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2 space-y-1 flex-1">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-4 hover:bg-slate-50 rounded-lg transition-all group flex items-start gap-4 cursor-pointer border border-transparent hover:border-slate-100">
                    <div className="h-9 w-9 rounded flex items-center justify-center shrink-0 bg-white border border-slate-100 group-hover:border-primary transition-colors shadow-sm">
                      <Bell className="h-3.5 w-3.5 text-slate-300 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="min-w-0 space-y-0.5 flex-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[11px] font-bold text-secondary truncate">{alert.title}</span>
                        <span className="text-[8px] font-bold text-slate-300 uppercase tracking-tighter shrink-0">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 font-medium">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">Ledger Empty</div>
              )}
            </CardContent>
            <div className="p-6 border-t border-slate-50">
              <Link href="/dashboard/notifications" className="block">
                <Button variant="ghost" className="w-full text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] h-10 hover:text-primary rounded-lg transition-all border border-transparent hover:border-slate-100">
                  Full Notification Stream
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm rounded-lg bg-white border border-slate-100 overflow-hidden group hover:shadow-md transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2 rounded-lg bg-slate-50 border border-slate-100 ${color} group-hover:scale-110 transition-transform`}>
            {icon}
          </div>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        </div>
        <h3 className="text-2xl font-bold text-secondary tracking-tight">{value}</h3>
      </CardContent>
    </Card>
  );
}
