'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useAuth, useFirestore, useDoc, useCollection } from '@/firebase';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { Bell, User, Loader2, ShieldCheck, LogOut, ChevronDown, BookMarked, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { doc, query, collection, where, orderBy, limit } from 'firebase/firestore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from '@/components/ui/badge';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const notificationsQuery = useMemo(() => {
    if (!db || !user || !profile) return null;
    const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user.email?.toLowerCase() === 'admin@ama.edu.ph';
    const recipients = isStaff ? ["staff", user.uid] : [user.uid];
    
    return query(
      collection(db, "notifications"),
      where("recipientId", "in", recipients),
      orderBy("createdAt", "desc"),
      limit(5)
    );
  }, [db, user, profile]);

  const { data: notifications } = useCollection<any>(notificationsQuery);
  const unreadCount = useMemo(() => notifications?.filter(n => !n.read).length || 0, [notifications]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  if (!mounted || loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  if (!user) return null;

  const displayRole = profileLoading ? 'Verifying...' : (profile?.role || (user.email?.toLowerCase() === 'admin@ama.edu.ph' ? 'admin' : 'student'));
  const fullName = profile?.displayName || user.displayName || user.email;

  const formatTime = (timestamp: any) => {
    if (!timestamp) return "...";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m`;
    return date.toLocaleDateString();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'reservation': return <BookMarked className="h-4 w-4" />;
      case 'approval': return <ShieldCheck className="h-4 w-4" />;
      case 'return': return <RotateCcw className="h-4 w-4" />;
      case 'system': return <Sparkles className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans">
        <AppSidebar />
        <SidebarInset className="flex flex-col overflow-hidden bg-slate-50/50">
          <header className="flex h-20 shrink-0 items-center justify-between border-b px-6 md:px-12 bg-white sticky top-0 z-40 shadow-sm border-slate-100">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="text-secondary hover:text-primary h-10 w-10 rounded-lg bg-slate-50 transition-colors" />
              <div className="hidden sm:flex flex-col">
                <span className="font-bold text-secondary text-base tracking-tight leading-none uppercase">AMA Lipa Library System</span>
                <span className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] mt-1.5">Institutional Node 01</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-green-50 border border-green-100">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[9px] font-bold uppercase text-green-700 tracking-wider">Secure Session</span>
              </div>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg h-10 w-10 relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-primary rounded-full border border-white" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-lg shadow-2xl border-slate-100 overflow-hidden mt-2">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary">Intelligence Stream</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto p-1">
                    {notifications && notifications.length > 0 ? (
                      notifications.map(notif => (
                        <div key={notif.id} className="flex gap-4 p-4 hover:bg-slate-50 rounded-md transition-all cursor-pointer group">
                          <div className="h-8 w-8 rounded bg-white border border-slate-100 flex items-center justify-center shrink-0 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            {getIcon(notif.type)}
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex justify-between gap-2">
                              <span className="text-[10px] font-bold text-secondary truncate">{notif.title}</span>
                              <span className="text-[8px] font-bold text-slate-300 uppercase shrink-0">{formatTime(notif.createdAt)}</span>
                            </div>
                            <p className="text-[9px] text-slate-500 line-clamp-2">{notif.message}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-10 text-center">
                        <Bell className="h-6 w-6 text-slate-100 mx-auto mb-3" />
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-300 italic">No updates</p>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-slate-50/50 border-t border-slate-100">
                    <Link href="/dashboard/notifications" className="w-full">
                      <Button variant="ghost" className="w-full text-[9px] font-bold text-slate-400 uppercase tracking-widest h-9 hover:text-primary">
                        View All Notifications
                      </Button>
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-12 gap-3 px-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100">
                    <div className="h-9 w-9 rounded bg-slate-50 flex items-center justify-center border border-slate-100 text-primary">
                      <User className="h-4 w-4" />
                    </div>
                    <div className="hidden md:flex flex-col items-start text-left">
                      <span className="text-xs font-bold text-secondary truncate max-w-[100px]">
                        {fullName?.split(' ')[0]}
                      </span>
                      <span className="text-[8px] font-bold text-primary uppercase tracking-widest">
                        {displayRole}
                      </span>
                    </div>
                    <ChevronDown className="h-3 w-3 text-slate-300" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 mt-2 rounded-lg shadow-2xl border-slate-100 p-2">
                  <DropdownMenuLabel className="font-bold text-[9px] uppercase tracking-[0.2em] text-slate-400 px-3 py-3">Member Metadata</DropdownMenuLabel>
                  <div className="px-3 pb-4 border-b border-slate-50 mb-2">
                    <p className="text-sm font-bold text-secondary truncate mb-0.5">{fullName}</p>
                    <p className="text-[10px] font-medium text-slate-400 truncate mb-3">{user.email}</p>
                    <Badge variant="outline" className="text-[8px] font-bold text-primary uppercase tracking-[0.2em] bg-primary/5 py-0.5 px-2 border-primary/10">
                      Access: {displayRole}
                    </Badge>
                  </div>
                  <Link href="/dashboard/profile">
                    <DropdownMenuItem className="cursor-pointer font-bold text-[10px] py-3 px-3 rounded-md focus:bg-slate-50 gap-3 mb-1 uppercase tracking-widest">
                      <User className="h-4 w-4 text-slate-400" /> Member Identity
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-[10px] py-3 px-3 rounded-md text-destructive focus:text-destructive focus:bg-destructive/5 gap-3 uppercase tracking-widest"
                  >
                    <LogOut className="h-4 w-4" /> Terminate Session
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-hide">
            <div className="mx-auto max-w-7xl w-full">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
