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
  CalendarDays,
  Info,
  Quote,
  CheckCircle2,
  Library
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

  // Staff redirection for institutional security
  useEffect(() => {
    if (!profileLoading && profile) {
      const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
      if (isStaff) router.push('/dashboard/admin');
    }
  }, [profile, profileLoading, user, router]);

  // Pro Campus Data Streams
  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);
  const reservationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "reservations")) : null), [db, user]);
  const citationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "citations")) : null), [db, user]);
  const notificationsQuery = useMemo(() => (db && user ? query(collection(db, "notifications"), where("recipientId", "in", ["staff", user.uid]), orderBy("createdAt", "desc"), limit(6)) : null), [db, user]);
  const arrivalsQuery = useMemo(() => (db ? query(collection(db, "catalog"), orderBy("title", "desc"), limit(4)) : null), [db]);

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations } = useCollection<any>(reservationsQuery);
  const { data: citations } = useCollection<any>(citationsQuery);
  const { data: alerts } = useCollection<any>(notificationsQuery);
  const { data: arrivals } = useCollection<any>(arrivalsQuery);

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
      toast({ variant: "destructive", title: "Sync Error", description: "Institutional system communication failed." });
    }
  };

  if (userLoading || profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const formatTime = (timestamp: any) => {
    if (!timestamp) return "...";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const getAlertIcon = (type: string) => {
    switch(type) {
      case 'approval': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'reservation': return <Bookmark className="h-4 w-4 text-amber-500" />;
      case 'system': return <Cpu className="h-4 w-4 text-primary" />;
      default: return <Bell className="h-4 w-4 text-slate-300" />;
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-16">
      {/* Scholar Intelligence Hero - Redesigned for Pro Look */}
      <section className="relative overflow-hidden rounded-[2rem] bg-secondary p-10 md:p-14 text-white shadow-2xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
              <ShieldCheck className="h-3.5 w-3.5" /> Secure Scholar Session
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
                Welcome, <span className="text-accent">{profile?.displayName?.split(' ')[0] || "Scholar"}</span>.
              </h1>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
                Synchronized with the AMA Lipa Library System node.
              </p>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-accent transition-colors z-20" />
            <Input 
              placeholder="Search institutional volumes..." 
              className="relative z-10 h-16 pl-14 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:bg-white/10 focus:ring-accent/20 rounded-2xl transition-all border text-base"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
          <Cpu className="h-64 w-64" />
        </div>
        <div className="absolute bottom-0 left-0 p-12 opacity-[0.02] pointer-events-none">
          <Library className="h-48 w-48" />
        </div>
      </section>

      {/* Institutional Pulse Metrics - Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <PulseCard title="Active Loans" value={borrowedItems?.length || 0} icon={<Clock className="h-5 w-5" />} color="text-blue-500" />
        <PulseCard title="Hold Registry" value={reservations?.length || 0} icon={<Bookmark className="h-5 w-5" />} color="text-amber-500" />
        <PulseCard title="Research Nodes" value={citations?.length || 0} icon={<Quote className="h-5 w-5" />} color="text-indigo-500" />
        <PulseCard title="Node Status" value="Live" icon={<TrendingUp className="h-5 w-5" />} color="text-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Primary Operational Ledger - 2/3 Width */}
        <div className="lg:col-span-8 space-y-10">
          <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden bg-white border border-slate-100">
            <CardHeader className="p-10 border-b border-slate-50 flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold text-secondary tracking-tight">Circulation Ledger</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Archival possession records.</CardDescription>
              </div>
              <Activity className="h-6 w-6 text-primary opacity-10" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-32 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-10 hover:bg-slate-50/50 transition-all group gap-8">
                      <div className="flex items-center gap-8">
                        <div className="relative h-20 w-14 rounded-xl shadow-lg border border-slate-100 overflow-hidden shrink-0">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-2">
                          <p className="font-bold text-secondary text-base leading-tight group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-4">
                            <Badge variant="outline" className="text-[10px] font-bold border-slate-200 bg-white px-3 py-1 rounded-lg">Due: {item.dueDate}</Badge>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">AMA Lipa Node</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRenewRequest(item)}
                          className="h-11 px-6 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl border border-transparent hover:border-primary/10"
                        >
                          <RotateCcw className="h-4 w-4 mr-2" /> Extension
                        </Button>
                        <Link href="/dashboard/reservations">
                          <Button size="sm" className="h-11 px-6 text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/10">Verify Slip</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-32 px-10">
                  <div className="h-16 w-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-slate-200">
                    <BookOpen className="h-8 w-8" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.4em] italic leading-relaxed">No active circulation detected in scholar node.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Institutional Arrivals - Pro Grid */}
          <div className="space-y-8">
             <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-secondary">Institutional Arrivals</h3>
                </div>
                <Link href="/dashboard/catalog" className="group flex items-center gap-3 text-[10px] font-bold text-primary hover:underline uppercase tracking-[0.2em] transition-all">
                  Registry Node <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {arrivals?.map((book: any) => (
                  <Card key={book.id} className="border-none shadow-sm rounded-[1.5rem] overflow-hidden group bg-white border border-slate-50 hover:shadow-2xl transition-all duration-500">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image src={book.imageUrl || defaultBookCover} alt={book.title} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-70" />
                      <div className="absolute bottom-4 left-4 right-4 space-y-1">
                         <p className="text-white text-[11px] font-bold truncate leading-tight">{book.title}</p>
                         <p className="text-accent text-[9px] font-bold uppercase tracking-[0.15em] truncate opacity-80">{book.author}</p>
                      </div>
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-green-600 text-[8px] font-bold border-none px-2 h-5 tracking-widest">NEW</Badge>
                      </div>
                    </div>
                  </Card>
                ))}
             </div>
          </div>
        </div>

        {/* Intelligence Column - 1/3 Width */}
        <div className="lg:col-span-4 space-y-10">
          {/* AI Discovery Strategy - Redesigned Card */}
          <Card className="border-none shadow-2xl bg-primary text-white p-10 rounded-[2.5rem] relative overflow-hidden group">
            <div className="relative z-10 space-y-8">
              <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 flex items-center justify-center border border-white/20 shadow-2xl">
                <Sparkles className="h-8 w-8 text-accent" />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-bold tracking-tight">AI Research Synthesis</h3>
                <p className="text-white/60 text-xs leading-relaxed font-medium">
                  Map institutional intelligence nodes and academic cross-references.
                </p>
              </div>
              <Link href="/dashboard/ai-discovery" className="block">
                <Button variant="outline" className="w-full h-14 border-white/20 text-white hover:bg-white hover:text-primary text-[10px] font-bold uppercase tracking-[0.25em] rounded-2xl transition-all shadow-xl group-hover:shadow-accent/20">
                  Initiate Discovery <ArrowRight className="h-4 w-4 ml-3" />
                </Button>
              </Link>
            </div>
            <div className="absolute bottom-0 right-0 -mb-12 -mr-12 h-48 w-48 rounded-full bg-accent/20 blur-[70px] pointer-events-none" />
          </Card>

          {/* Institutional Alert Ledger - Redesigned Sidebar List */}
          <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white border border-slate-100 flex flex-col h-full min-h-[500px]">
            <CardHeader className="p-10 border-b border-slate-50 bg-slate-50/40">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-primary shadow-sm">
                  <Activity className="h-5 w-5" />
                </div>
                <CardTitle className="text-[11px] font-bold uppercase tracking-[0.3em] text-secondary">Alert Ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-3 space-y-2 flex-1 overflow-y-auto max-h-[550px] scrollbar-hide">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-6 hover:bg-slate-50/80 rounded-[1.5rem] transition-all group flex items-start gap-5 cursor-pointer border border-transparent hover:border-slate-100">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-white border border-slate-100 group-hover:border-primary/20 transition-all shadow-sm">
                      {getAlertIcon(alert.type)}
                    </div>
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-[11px] font-bold text-secondary truncate tracking-tight">{alert.title}</span>
                        <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter shrink-0">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 font-medium leading-relaxed">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-32 text-center text-slate-200">
                  <Bell className="h-10 w-10 mx-auto mb-4 opacity-10" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.4em] italic">Ledger Empty</p>
                </div>
              )}
            </CardContent>
            <div className="p-8 border-t border-slate-50 bg-slate-50/20">
              <Link href="/dashboard/notifications" className="block">
                <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em] h-12 hover:text-primary hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100">
                  Institutional Feed
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PulseCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm rounded-[1.5rem] bg-white border border-slate-100 overflow-hidden group hover:shadow-xl transition-all duration-500">
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div className={`p-3.5 rounded-2xl bg-slate-50 border border-slate-100 ${color} group-hover:scale-110 transition-transform shadow-inner`}>
            {icon}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em]">{title}</p>
        </div>
        <h3 className="text-2xl font-bold text-secondary tracking-tight group-hover:text-primary transition-colors">{value}</h3>
      </CardContent>
    </Card>
  );
}
