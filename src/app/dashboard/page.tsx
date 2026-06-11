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
  ShieldCheck, 
  Loader2, 
  ArrowRight, 
  BookMarked, 
  RotateCcw,
  Quote,
  Star,
  ExternalLink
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
  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);
  const reservationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "reservations")) : null), [db, user]);
  const citationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "citations")) : null), [db, user]);
  const historyQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "history"), orderBy("returnedDate", "desc"), limit(3)) : null), [db, user]);
  
  const notificationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "notifications"),
      where("recipientId", "in", ["staff", user.uid]),
      orderBy("createdAt", "desc"),
      limit(4)
    );
  }, [db, user]);

  const catalogQuery = useMemo(() => (db ? query(collection(db, "catalog"), limit(5)) : null), [db]);

  const { data: borrowedItems, loading: borrowedLoading } = useCollection<any>(borrowedQuery);
  const { data: reservations } = useCollection<any>(reservationsQuery);
  const { data: citations } = useCollection<any>(citationsQuery);
  const { data: history } = useCollection<any>(historyQuery);
  const { data: alerts } = useCollection<any>(notificationsQuery);
  const { data: catalogItems } = useCollection<any>(catalogQuery);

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
      {/* Header & Search Gateway */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Institutional Workspace</h1>
          <p className="text-slate-500 font-medium text-xs">
            Welcome back, <span className="text-primary font-bold">{profile?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "Member"}</span>.
          </p>
        </div>
        <div className="relative w-full lg:w-96 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search catalog or AI discovery..." 
            className="pl-11 h-12 bg-white border-none shadow-sm rounded-lg text-sm"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`);
            }}
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-4 w-4" />} label="Current" />
        <StatCard title="Reservations" value={reservations?.length.toString() || "0"} icon={<Calendar className="h-4 w-4" />} label="Hold Queue" />
        <StatCard title="Saved Citations" value={citations?.length.toString() || "0"} icon={<Quote className="h-4 w-4" />} label="Bibliography" />
        <StatCard title="Reward Points" value="120" icon={<Star className="h-4 w-4" />} label="Academic Rank" isGood />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Borrowing Feed */}
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-slate-50 px-6 pt-6">
              <div>
                <CardTitle className="text-lg font-bold tracking-tight text-slate-800">Current Circulation</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Live Institutional Records</CardDescription>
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
                <div className="text-center py-20 px-6">
                  <BookOpen className="h-10 w-10 text-slate-100 mx-auto mb-4" />
                  <p className="text-slate-300 font-bold uppercase tracking-[0.2em] text-[10px] italic">
                    No active institutional loans.
                  </p>
                  <Link href="/dashboard/catalog" className="mt-4 inline-block">
                    <Button variant="outline" size="sm" className="text-[10px] font-bold uppercase tracking-widest rounded-lg border-slate-200">Browse Catalog</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recommended & Discovery Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-none shadow-sm bg-white overflow-hidden rounded-lg">
              <CardHeader className="p-6 pb-4 border-b border-slate-50">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                  <Star className="h-4 w-4" /> Recommended for You
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {catalogItems && catalogItems.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="relative h-24 w-16 shrink-0 rounded-lg overflow-hidden shadow-md">
                        <Image 
                          src={catalogItems[0].imageUrl || defaultBookCover} 
                          alt={catalogItems[0].title} 
                          fill 
                          className="object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-900 leading-tight">{catalogItems[0].title}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">By {catalogItems[0].author}</p>
                        <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mt-1">
                          {catalogItems[0].summary || "No institutional summary available."}
                        </p>
                      </div>
                    </div>
                    <Link href="/dashboard/catalog" className="w-full inline-block">
                      <Button variant="secondary" className="w-full h-10 text-[9px] font-bold uppercase tracking-widest rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100">
                        View Item Details
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-10 text-slate-300 text-[10px] font-bold uppercase tracking-widest italic">Syncing Recommendations...</div>
                )}
              </CardContent>
            </Card>

            <Link href="/dashboard/ai-discovery" className="group h-full">
              <Card className="h-full border-none shadow-sm hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 bg-primary text-white relative overflow-hidden rounded-lg p-8">
                <div className="relative z-10 space-y-4">
                  <div className="h-12 w-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
                    <Sparkles className="h-6 w-6 text-accent" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold tracking-tight">AI Research Assistant</h3>
                    <p className="text-white/60 text-[11px] font-medium leading-relaxed">
                      Advanced semantic discovery tools tailored to institutional standards.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-widest pt-4">
                    Launch Engine <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Sparkles className="h-40 w-40" />
                </div>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          {/* Institutional Alerts Hub */}
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-lg">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
              <CardTitle className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.2em]">
                <Bell className="h-3.5 w-3.5" /> Institutional Hub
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
          
          {/* Recent History Preview */}
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-lg">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
              <CardTitle className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                <RotateCcw className="h-3.5 w-3.5" /> Recent Returns
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {history && history.length > 0 ? (
                history.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="h-10 w-8 relative rounded overflow-hidden shadow-sm border border-slate-100 shrink-0">
                      <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">{item.title}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Returned {new Date(item.returnedDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[10px] text-center py-6 text-slate-300 font-bold uppercase tracking-widest italic">No return history yet.</p>
              )}
              <Link href="/dashboard/history" className="w-full block">
                 <Button variant="outline" className="w-full h-10 text-[9px] font-bold uppercase tracking-widest rounded-lg border-slate-100">Full Archival View</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Quick Profile/Security Badge */}
          <Card className="border-none shadow-sm bg-secondary text-white rounded-lg p-8 relative overflow-hidden group">
            <CardContent className="p-0 space-y-4 relative z-10">
              <div className="bg-accent h-10 w-10 rounded-lg flex items-center justify-center text-secondary shadow-lg shadow-accent/20 group-hover:scale-110 transition-transform">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold tracking-tight">Academic ID Verified</h3>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                  Institutional policies apply to all materials.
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
          {isGood && <div className="h-1 w-1 rounded-full bg-accent animate-pulse" />}
          <p className={`text-[9px] font-bold uppercase tracking-widest ${isGood ? 'text-accent' : 'text-slate-400'}`}>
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
