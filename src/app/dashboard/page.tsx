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
  Bookmark, 
  Activity,
  RotateCcw,
  ShieldCheck,
  Library,
  Quote,
  CheckCircle2,
  FileText,
  BookmarkPlus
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
      toast({ title: "Request Sent", description: "Librarian notified." });
    } catch (err) {
      toast({ variant: "destructive", title: "Error" });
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
      {/* Institutional Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-secondary tracking-tight">
            Hello, {profile?.displayName?.split(' ')[0] || "Scholar"}
          </h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2">
            <Library className="h-3 w-3 text-primary" />
            AMA Lipa Library System Portal
          </p>
        </div>
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search catalog discovery..." 
            className="h-11 pl-10 bg-white border-slate-100 rounded-xl text-sm shadow-sm focus:ring-primary/10 transition-all"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
          />
        </div>
      </div>

      {/* Metric Pulse Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricNode title="Active Loans" value={borrowedItems?.length || 0} icon={<Clock className="h-4 w-4" />} />
        <MetricNode title="Hold Registry" value={reservations?.length || 0} icon={<Bookmark className="h-4 w-4" />} />
        <MetricNode title="Bibliography" value={citations?.length || 0} icon={<Quote className="h-4 w-4" />} />
        <MetricNode title="Sync Status" value="Online" icon={<ShieldCheck className="h-4 w-4 text-green-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Primary Command Deck */}
        <div className="lg:col-span-8 space-y-10">
          <Card className="border-none shadow-md rounded-2xl overflow-hidden bg-white">
            <CardHeader className="p-6 border-b border-slate-50 flex flex-row items-center justify-between bg-white">
              <div className="space-y-1">
                <CardTitle className="text-xs font-bold uppercase tracking-[0.15em] text-secondary">Circulation Ledger</CardTitle>
                <CardDescription className="text-[10px] font-medium text-slate-400">Possession and deadline tracking.</CardDescription>
              </div>
              <Activity className="h-4 w-4 text-slate-100" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-16 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto opacity-10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all gap-6 group">
                      <div className="flex items-center gap-5">
                        <div className="relative h-14 w-10 rounded-lg shadow-sm border border-slate-100 overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-secondary text-sm truncate max-w-[200px]">{item.title}</p>
                          <div className="flex items-center gap-2">
                             <Badge variant="outline" className="text-[8px] font-bold py-0.5 px-2 h-auto border-slate-100 bg-slate-50/50">Node Sync: Valid</Badge>
                             <span className="text-[9px] font-bold text-primary">Due: {item.dueDate}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRenewRequest(item)}
                          className="h-9 px-4 text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
                        >
                          Request Extension
                        </Button>
                        <Link href="/dashboard/reservations">
                          <Button size="sm" className="h-9 px-5 text-[9px] font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/10">Possession Slip</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 px-6 space-y-4">
                  <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto">
                    <BookOpen className="h-6 w-6 text-slate-200" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300 italic">Circulation node clear</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* New Catalog Arrivals */}
          <div className="space-y-6">
             <div className="flex items-center justify-between px-2">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-secondary">Institutional Arrivals</h3>
                <Link href="/dashboard/catalog" className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-widest flex items-center gap-2">
                  Catalog Node <ArrowRight className="h-3 w-3" />
                </Link>
             </div>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {arrivals?.map((book: any) => (
                  <Card key={book.id} className="border-none shadow-sm rounded-2xl overflow-hidden group bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div className="relative aspect-[3/4]">
                      <Image src={book.imageUrl || defaultBookCover} alt={book.title} fill className="object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent group-hover:from-black/40 transition-colors" />
                    </div>
                  </Card>
                ))}
             </div>
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-10">
          <Card className="border-none shadow-xl bg-primary text-white p-8 rounded-2xl relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold tracking-tight">AI Discovery Node</h3>
                <p className="text-white/60 text-[11px] leading-relaxed font-medium">
                  Utilize semantic intelligence to bridge institutional knowledge fragments instantly.
                </p>
              </div>
              <Link href="/dashboard/ai-discovery" className="block pt-2">
                <Button className="w-full h-12 bg-accent text-secondary hover:bg-white transition-all font-bold text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-accent/20">
                  Initialize Discovery
                </Button>
              </Link>
            </div>
            <div className="absolute bottom-0 right-0 p-12 opacity-[0.03] pointer-events-none">
              <Library className="h-48 w-48" />
            </div>
          </Card>

          <Card className="border-none shadow-md rounded-2xl overflow-hidden bg-white">
            <CardHeader className="p-6 border-b border-slate-50">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary flex items-center gap-3">
                <FileText className="h-4 w-4 text-primary" /> Research Modules
              </h3>
            </CardHeader>
            <CardContent className="p-3 space-y-2">
               <QuickActionItem href="/dashboard/bibliography" title="Citation Builder" desc="APA/MLA Academic Standards" icon={<Quote className="h-3.5 w-3.5" />} />
               <QuickActionItem href="/dashboard/ai-discovery" title="Semantic Discovery" desc="Deep Research Mapping" icon={<Sparkles className="h-3.5 w-3.5" />} />
               <QuickActionItem href="/dashboard/catalog" title="Node Registry" desc="Global Catalog Discovery" icon={<Search className="h-3.5 w-3.5" />} />
            </CardContent>
          </Card>

          {/* Intelligence Stream */}
          <Card className="border-none shadow-md rounded-2xl overflow-hidden bg-white flex flex-col min-h-[350px]">
            <CardHeader className="p-6 border-b border-slate-50">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-primary" />
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Institutional Alert Ledger</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-2 space-y-1 flex-1">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-4 hover:bg-slate-50 rounded-xl transition-all flex items-start gap-4 group">
                    <div className="mt-1.5 shrink-0"><CheckCircle2 className="h-3 w-3 text-primary opacity-20 group-hover:opacity-100 transition-opacity" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-[10px] font-bold text-secondary truncate">{alert.title}</span>
                        <span className="text-[8px] font-bold text-slate-300 uppercase shrink-0 tracking-tighter">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-1 mt-1 font-medium italic opacity-70">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-24 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-slate-200 italic">Ledger clear</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricNode({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm rounded-2xl bg-white border border-slate-50/50 overflow-hidden group hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="p-2.5 rounded-xl bg-slate-50 text-slate-400 group-hover:text-primary transition-colors">
            {icon}
          </div>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        </div>
        <h3 className="text-2xl font-bold text-secondary tracking-tight group-hover:translate-x-1 transition-transform">{value}</h3>
      </CardContent>
    </Card>
  );
}

function QuickActionItem({ href, title, desc, icon }: { href: string, title: string, desc: string, icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-all group">
      <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary transition-all shadow-sm">
        {icon}
      </div>
      <div className="space-y-0.5">
        <p className="text-[11px] font-bold text-secondary group-hover:text-primary transition-colors">{title}</p>
        <p className="text-[9px] text-slate-400 font-medium">{desc}</p>
      </div>
    </Link>
  );
}
