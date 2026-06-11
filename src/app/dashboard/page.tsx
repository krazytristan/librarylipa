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

  useEffect(() => {
    if (!profileLoading && profile) {
      const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
      if (isStaff) router.push('/dashboard/admin');
    }
  }, [profile, profileLoading, user, router]);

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
      toast({ title: "Request Sent", description: "The Librarian has been notified of your extension request." });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "System communication failed." });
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
      <section className="relative overflow-hidden rounded-[2rem] bg-secondary p-10 md:p-14 text-white shadow-xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-accent">
              <ShieldCheck className="h-3.5 w-3.5" /> Secure Institutional Session
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back, {profile?.displayName?.split(' ')[0] || "Scholar"}.
              </h1>
              <p className="text-slate-400 text-sm font-medium">
                Connected to AMA Lipa Library System node.
              </p>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input 
              placeholder="Search catalog..." 
              className="h-14 pl-14 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:bg-white/10 rounded-xl transition-all border"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
          <Library className="h-64 w-64" />
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Active Loans" value={borrowedItems?.length || 0} icon={<Clock className="h-5 w-5" />} color="text-blue-500" />
        <MetricCard title="Hold Registry" value={reservations?.length || 0} icon={<Bookmark className="h-5 w-5" />} color="text-amber-500" />
        <MetricCard title="Saved Citations" value={citations?.length || 0} icon={<Quote className="h-5 w-5" />} color="text-indigo-500" />
        <MetricCard title="System Node" value="Live" icon={<TrendingUp className="h-5 w-5" />} color="text-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-secondary">Circulation Ledger</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Current possession records.</CardDescription>
              </div>
              <Activity className="h-5 w-5 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-8 hover:bg-slate-50/50 transition-all gap-6">
                      <div className="flex items-center gap-6">
                        <div className="relative h-16 w-11 rounded shadow-sm border border-slate-100 overflow-hidden shrink-0">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-secondary text-sm leading-tight">{item.title}</p>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-[9px] font-bold px-2 py-0.5">Due: {item.dueDate}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRenewRequest(item)}
                          className="h-9 px-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary"
                        >
                          <RotateCcw className="h-3.5 w-3.5 mr-2" /> Extension
                        </Button>
                        <Link href="/dashboard/reservations">
                          <Button size="sm" className="h-9 px-4 text-[10px] font-bold uppercase tracking-widest rounded-lg">Verify</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 px-8 text-slate-300">
                  <BookOpen className="h-10 w-10 mx-auto mb-4 opacity-10" />
                  <p className="text-[11px] font-bold uppercase tracking-widest italic">No active circulation.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
             <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-secondary">Institutional Arrivals</h3>
                <Link href="/dashboard/catalog" className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest">
                  View Full Catalog
                </Link>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {arrivals?.map((book: any) => (
                  <Card key={book.id} className="border-none shadow-sm rounded-xl overflow-hidden group bg-white hover:shadow-lg transition-all">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image src={book.imageUrl || defaultBookCover} alt={book.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                         <p className="text-white text-[10px] font-bold truncate">{book.title}</p>
                      </div>
                    </div>
                  </Card>
                ))}
             </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none shadow-lg bg-primary text-white p-8 rounded-2xl relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <Sparkles className="h-8 w-8 text-accent" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold">AI Research Synthesis</h3>
                <p className="text-white/60 text-xs leading-relaxed">
                  Bridge academic nodes and discover relevant cross-references instantly.
                </p>
              </div>
              <Link href="/dashboard/ai-discovery" className="block">
                <Button variant="outline" className="w-full h-12 border-white/20 text-white hover:bg-white hover:text-primary text-[10px] font-bold uppercase tracking-widest">
                  Initiate Discovery <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white flex flex-col min-h-[400px]">
            <CardHeader className="p-6 border-b border-slate-50 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-primary" />
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-secondary">Institutional Feed</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-2 space-y-1 flex-1 overflow-y-auto">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-4 hover:bg-slate-50 rounded-xl transition-all flex items-start gap-4">
                    <div className="mt-1 shrink-0">{getAlertIcon(alert.type)}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[11px] font-bold text-secondary truncate">{alert.title}</span>
                        <span className="text-[9px] font-bold text-slate-300 uppercase shrink-0">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center text-slate-200">
                  <p className="text-[10px] font-bold uppercase tracking-widest italic">Feed Clear</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm rounded-xl bg-white border border-slate-100 overflow-hidden group hover:shadow-md transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2 rounded-lg bg-slate-50 ${color}`}>
            {icon}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        </div>
        <h3 className="text-2xl font-bold text-secondary tracking-tight">{value}</h3>
      </CardContent>
    </Card>
  );
}
