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
  Bookmark, 
  Activity,
  ShieldCheck,
  Library,
  Quote,
  CheckCircle2,
  FileText,
  MapPin,
  ArrowRight,
  TrendingUp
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

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations } = useCollection<any>(reservationsQuery);
  const { data: citations } = useCollection<any>(citationsQuery);
  const { data: alerts } = useCollection<any>(notificationsQuery);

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
    <div className="space-y-10 animate-in fade-in duration-700 font-sans max-w-7xl mx-auto pb-16">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary tracking-tight">
            Greetings, {profile?.displayName?.split(' ')[0] || "Scholar"}
          </h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2">
            <Library className="h-3 w-3 text-primary" />
            AMA Lipa Library System Portal
          </p>
        </div>
        <div className="relative w-full md:w-[450px] group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search catalog nodes..." 
            className="h-12 pl-12 bg-white border-slate-100 rounded-[1rem] text-sm shadow-sm focus:ring-primary/10 transition-all placeholder:text-slate-300"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
          />
        </div>
      </div>

      {/* Modern Four-Grid Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricNode title="Active Circulation" value={borrowedItems?.length || 0} icon={<Clock className="h-4 w-4" />} color="bg-blue-50/50" />
        <MetricNode title="Hold Registry" value={reservations?.length || 0} icon={<Bookmark className="h-4 w-4" />} color="bg-amber-50/50" />
        <MetricNode title="Bibliography Nodes" value={citations?.length || 0} icon={<Quote className="h-4 w-4" />} color="bg-green-50/50" />
        <MetricNode title="Network Sync" value="Online" icon={<ShieldCheck className="h-4 w-4" />} color="bg-slate-50/50" />
      </div>

      {/* Main Dashboard Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: Main Content (8 Columns) */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Circulation Ledger Module */}
          <Card className="border-none shadow-sm rounded-[1.5rem] overflow-hidden bg-white">
            <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between bg-white">
              <div className="space-y-1">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Circulation Ledger</CardTitle>
                <CardDescription className="text-[10px] font-medium text-slate-400">Institutional possession tracking.</CardDescription>
              </div>
              <Activity className="h-4 w-4 text-slate-100" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-20 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto opacity-10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-8 hover:bg-slate-50/50 transition-all gap-6 group">
                      <div className="flex items-center gap-6">
                        <div className="relative h-16 w-11 rounded-lg shadow-sm border border-slate-100 overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-1.5">
                          <p className="font-bold text-secondary text-base truncate max-w-[280px]">{item.title}</p>
                          <div className="flex flex-wrap items-center gap-2">
                             <Badge variant="outline" className="text-[8px] font-bold py-0.5 px-2 h-auto border-slate-100 bg-slate-50/50">Lipa Node Sync</Badge>
                             <span className="text-[10px] font-bold text-primary flex items-center gap-1.5">
                               <Clock className="h-3 w-3" /> Due: {item.dueDate}
                             </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRenewRequest(item)}
                          className="h-11 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-primary transition-colors"
                        >
                          Request Extension
                        </Button>
                        <Link href="/dashboard/reservations">
                          <Button size="sm" className="h-11 px-6 text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-primary/10">Verification Slip</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 px-6 space-y-4">
                  <div className="h-16 w-16 rounded-[2rem] bg-slate-50 flex items-center justify-center mx-auto">
                    <BookOpen className="h-8 w-8 text-slate-100" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-200 italic">No active circulation</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* New Arrivals / Discovery Feed Placeholder or any secondary data */}
          <div className="bg-slate-50/50 p-8 rounded-[1.5rem] border border-slate-100 flex items-start gap-6 group hover:bg-white hover:shadow-lg transition-all duration-500">
            <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-secondary">Institutional Engagement</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                Our semantic engine is currently indexing new acquisitions from the AMA Institutional Network. Expect high-relevance updates in your discovery feed shortly.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Modern Sidebar Modules (4 Columns) */}
        <div className="lg:col-span-4 space-y-10">
          
          {/* High-Impact AI Discovery Node */}
          <Card className="border-none shadow-2xl bg-secondary text-white p-10 rounded-[2.5rem] relative overflow-hidden group">
            <div className="relative z-10 space-y-8">
              <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center">
                <Sparkles className="h-7 w-7 text-accent" />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-bold tracking-tight">AI Discovery Node</h3>
                <p className="text-white/50 text-xs leading-relaxed font-medium">
                  Map institutional knowledge instantly using semantic intelligence across all AMA nodes.
                </p>
              </div>
              <Link href="/dashboard/ai-discovery" className="block pt-2">
                <Button className="w-full h-14 bg-accent text-secondary hover:bg-white transition-all font-bold text-[10px] uppercase tracking-[0.3em] rounded-2xl shadow-xl shadow-accent/20">
                  Initialize Discovery
                </Button>
              </Link>
            </div>
            <div className="absolute bottom-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
              <Library className="h-64 w-64" />
            </div>
          </Card>

          {/* Modern Research Modules Block */}
          <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden bg-white">
            <CardHeader className="p-8 border-b border-slate-50">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary flex items-center gap-3">
                <FileText className="h-4 w-4 text-primary" /> Research Modules
              </h3>
            </CardHeader>
            <CardContent className="p-4 space-y-1">
               <QuickActionItem href="/dashboard/bibliography" title="Citation Builder" desc="Academic Standards" icon={<Quote className="h-4 w-4" />} />
               <QuickActionItem href="/dashboard/ai-discovery" title="Semantic Mapping" desc="Deep Discovery" icon={<Sparkles className="h-4 w-4" />} />
               <QuickActionItem href="/dashboard/catalog" title="Global Discovery" desc="Full Catalog Node" icon={<Search className="h-4 w-4" />} />
            </CardContent>
          </Card>

          {/* Institutional Alert Ledger Module */}
          <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden bg-white flex flex-col min-h-[420px]">
            <CardHeader className="p-8 border-b border-slate-50">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-primary" />
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Institutional Alerts</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-2 space-y-1 flex-1">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-6 hover:bg-slate-50 rounded-2xl transition-all flex items-start gap-5 group">
                    <div className="mt-1.5 shrink-0">
                      <CheckCircle2 className="h-3 w-3 text-primary opacity-20 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-[11px] font-bold text-secondary truncate">{alert.title}</span>
                        <span className="text-[9px] font-bold text-slate-300 uppercase shrink-0 tracking-tighter">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 mt-1.5 font-medium italic leading-relaxed">{alert.message}</p>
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

function MetricNode({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <Card className={`border-none shadow-sm rounded-[1.5rem] ${color} border border-slate-100/30 overflow-hidden group hover:shadow-lg transition-all duration-500`}>
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="p-3.5 rounded-2xl bg-white text-slate-400 group-hover:text-primary transition-all shadow-sm">
            {icon}
          </div>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        </div>
        <h3 className="text-3xl font-bold text-secondary tracking-tight group-hover:translate-x-1 transition-transform">{value}</h3>
      </CardContent>
    </Card>
  );
}

function QuickActionItem({ href, title, desc, icon }: { href: string, title: string, desc: string, icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-5 p-5 rounded-2xl hover:bg-slate-50 transition-all group">
      <div className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary transition-all shadow-sm">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-xs font-bold text-secondary group-hover:text-primary transition-colors">{title}</p>
        <p className="text-[10px] text-slate-400 font-medium">{desc}</p>
      </div>
    </Link>
  );
}
