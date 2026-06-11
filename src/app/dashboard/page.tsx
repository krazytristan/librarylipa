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
  RotateCcw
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
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Dashboard</h1>
          <p className="text-slate-500 font-medium text-xs">
            Welcome, <span className="text-primary font-bold">{profile?.displayName || user?.displayName || "Member"}</span>.
          </p>
        </div>
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search catalog..." 
            className="pl-10 h-11 bg-white border-none shadow-sm rounded-lg"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/catalog?q=${encodeURIComponent(localSearch)}`)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Active Loans" value={borrowedItems?.length.toString() || "0"} icon={<Clock className="h-4 w-4" />} />
        <StatCard title="Reservations" value={reservations?.length.toString() || "0"} icon={<Calendar className="h-4 w-4" />} />
        <StatCard title="Recent Alerts" value={alerts?.length.toString() || "0"} icon={<Bell className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
            <CardHeader className="border-b border-slate-50 p-6">
              <CardTitle className="text-lg font-bold">Current Circulation</CardTitle>
              <CardDescription className="text-xs">Your active loans from the institutional collection.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {borrowedLoading ? (
                <div className="p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary/10" /></div>
              ) : borrowedItems && borrowedItems.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {borrowedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="relative h-12 w-8 rounded overflow-hidden shadow-sm">
                          <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{item.title}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Due: {item.dueDate}</p>
                        </div>
                      </div>
                      <Link href="/dashboard/reservations">
                        <Button variant="ghost" size="sm" className="text-[10px] font-bold uppercase tracking-widest text-primary">View Slip</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <BookOpen className="h-10 w-10 text-slate-100 mx-auto mb-4" />
                  <p className="text-slate-300 font-bold uppercase tracking-widest text-[10px] italic">No active loans.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Link href="/dashboard/ai-discovery">
            <Card className="border-none shadow-sm hover:shadow-md transition-all bg-primary text-white p-8 rounded-lg relative overflow-hidden">
              <div className="relative z-10 space-y-2">
                <Sparkles className="h-6 w-6 text-accent mb-2" />
                <h3 className="text-xl font-bold">AI Research Assistant</h3>
                <p className="text-white/60 text-xs">Discover relevant academic resources using our semantic search engine.</p>
                <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-widest pt-4">
                  Launch Assistant <ArrowRight className="h-3 w-3" />
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Sparkles className="h-32 w-32" />
              </div>
            </Card>
          </Link>
        </div>

        <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {alerts && alerts.length > 0 ? (
              alerts.map(alert => (
                <div key={alert.id} className="p-3 hover:bg-slate-50 rounded-lg transition-colors flex gap-3">
                  <div className="h-8 w-8 rounded bg-slate-50 flex items-center justify-center shrink-0">
                    <Bell className="h-4 w-4 text-primary/40" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-900 truncate">{alert.title}</span>
                      <span className="text-[8px] font-bold text-slate-300 shrink-0">{formatTime(alert.createdAt)}</span>
                    </div>
                    <p className="text-[9px] text-slate-500 line-clamp-1">{alert.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-slate-200 text-[10px] font-bold uppercase tracking-widest italic">No alerts</div>
            )}
            <Link href="/dashboard/notifications" className="block p-2">
              <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-widest h-8">View All</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-lg">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
          <h3 className="text-xl font-bold text-slate-900">{value}</h3>
        </div>
        <div className="p-2 bg-slate-50 rounded-lg text-primary">{icon}</div>
      </CardContent>
    </Card>
  );
}
