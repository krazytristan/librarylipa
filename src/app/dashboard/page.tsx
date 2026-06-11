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
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">
            Hello, {profile?.displayName?.split(' ')[0] || "Scholar"}
          </h1>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">AMA Lipa Library Portal</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
          <Input 
            placeholder="Search catalog..." 
            className="h-10 pl-10 bg-white border-slate-100 rounded-lg text-sm"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Active Loans" value={borrowedItems?.length || 0} icon={<Clock className="h-5 w-5" />} />
        <MetricCard title="Active Holds" value={reservations?.length || 0} icon={<Bookmark className="h-5 w-5" />} />
        <MetricCard title="Saved Citations" value={citations?.length || 0} icon={<Quote className="h-5 w-5" />} />
        <MetricCard title="Node Status" value="Online" icon={<ShieldCheck className="h-5 w-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="p-6 border-b border-slate-50 flex flex-row items-center justify-between bg-white">
              <div>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-secondary">Active Circulation</CardTitle>
                <CardDescription className="text-[10px] font-medium text-slate-400">Current possession records.</CardDescription>
              </div>
              <Activity className="h-4 w-4 text-slate-100" />
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto opacity-10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all gap-4">
                      <div className="flex items-center gap-4">
                        <div className="relative h-12 w-8 rounded shadow-sm border border-slate-100 overflow-hidden shrink-0">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-secondary text-sm truncate max-w-[200px]">{item.title}</p>
                          <Badge variant="outline" className="text-[9px] font-bold py-0 h-4 border-slate-100">Due: {item.dueDate}</Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRenewRequest(item)}
                          className="h-8 px-3 text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary"
                        >
                          Renew
                        </Button>
                        <Link href="/dashboard/reservations">
                          <Button size="sm" className="h-8 px-4 text-[9px] font-bold uppercase tracking-widest rounded-lg">Details</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 px-6">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-10" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300 italic">No active loans.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
             <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Arrivals</h3>
                <Link href="/dashboard/catalog" className="text-[9px] font-bold text-primary hover:underline uppercase tracking-widest flex items-center gap-1">
                  Catalog Node <ArrowRight className="h-3 w-3" />
                </Link>
             </div>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {arrivals?.map((book: any) => (
                  <Card key={book.id} className="border-none shadow-sm rounded-lg overflow-hidden group bg-white hover:shadow-md transition-all">
                    <div className="relative aspect-[3/4]">
                      <Image src={book.imageUrl || defaultBookCover} alt={book.title} fill className="object-cover" />
                      <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                    </div>
                  </Card>
                ))}
             </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none shadow-sm bg-primary text-white p-8 rounded-xl relative overflow-hidden group">
            <div className="relative z-10 space-y-4">
              <Sparkles className="h-6 w-6 text-accent" />
              <div className="space-y-1">
                <h3 className="text-lg font-bold tracking-tight">AI Discovery</h3>
                <p className="text-white/60 text-xs leading-relaxed">
                  Bridge institutional knowledge nodes instantly.
                </p>
              </div>
              <Link href="/dashboard/ai-discovery" className="block">
                <Button variant="outline" className="w-full h-10 border-white/20 text-white hover:bg-white hover:text-primary text-[10px] font-bold uppercase tracking-widest rounded-lg">
                  Launch Engine
                </Button>
              </Link>
            </div>
            <div className="absolute bottom-0 right-0 p-12 opacity-[0.05] pointer-events-none">
              <Library className="h-48 w-48" />
            </div>
          </Card>

          <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="p-6 border-b border-slate-50">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-secondary flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-primary" /> Research Quick-Actions
              </h3>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
               <QuickActionLink href="/dashboard/bibliography" title="Citation Builder" desc="APA/MLA standards." icon={<Quote className="h-3.5 w-3.5" />} />
               <QuickActionLink href="/dashboard/ai-discovery" title="Thesis Mapping" desc="Semantic topic analysis." icon={<Sparkles className="h-3.5 w-3.5" />} />
               <QuickActionLink href="/dashboard/catalog" title="Hold Registry" desc="Reserve physical volumes." icon={<BookmarkPlus className="h-3.5 w-3.5" />} />
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white flex flex-col min-h-[300px]">
            <CardHeader className="p-6 border-b border-slate-50 bg-white">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-primary" />
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-secondary">Institutional Feed</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-2 space-y-1 flex-1">
              {alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <div key={alert.id} className="p-4 hover:bg-slate-50 rounded-lg transition-all flex items-start gap-4">
                    <div className="mt-1 shrink-0"><CheckCircle2 className="h-3.5 w-3.5 text-primary opacity-20" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[10px] font-bold text-secondary truncate">{alert.title}</span>
                        <span className="text-[8px] font-bold text-slate-300 uppercase shrink-0">{formatTime(alert.createdAt)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{alert.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-slate-200 italic">Feed Clear</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm rounded-xl bg-white border border-slate-50 overflow-hidden group hover:shadow-md transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2.5 rounded-lg bg-slate-50 text-slate-400 group-hover:text-primary transition-colors">
            {icon}
          </div>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        </div>
        <h3 className="text-2xl font-bold text-secondary tracking-tight">{value}</h3>
      </CardContent>
    </Card>
  );
}

function QuickActionLink({ href, title, desc, icon }: { href: string, title: string, desc: string, icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group">
      <div className="p-2 bg-slate-50 rounded-lg text-slate-400 group-hover:text-primary transition-colors">
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-bold text-secondary">{title}</p>
        <p className="text-[9px] text-slate-400">{desc}</p>
      </div>
    </Link>
  );
}
