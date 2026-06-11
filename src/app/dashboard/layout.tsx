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
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans">
        <AppSidebar />
        <SidebarInset className="flex flex-col overflow-hidden bg-slate-50/50">
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 md:px-10 bg-white sticky top-0 z-40 shadow-sm border-slate-100">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden text-secondary hover:text-primary h-9 w-9 rounded-lg bg-slate-50 transition-colors" />
              <div className="flex flex-col">
                <span className="font-bold text-secondary text-sm md:text-base tracking-tight leading-none uppercase text-nowrap italic">AMA Computer College Lipa Campus, Library Management system</span>
                <span className="text-[8px] md:text-[9px] font-bold text-primary uppercase tracking-widest mt-1 whitespace-nowrap">Institutional node 01</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg h-9 w-9 relative">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-primary rounded-full border border-white" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-lg shadow-xl border-slate-100 overflow-hidden mt-2">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <h3 className="text-[9px] font-bold uppercase tracking-widest text-primary">Intelligence stream</h3>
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
                        <Bell className="h-5 w-5 text-slate-100 mx-auto mb-3" />
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-300 italic">No updates</p>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-slate-50/50 border-t border-slate-100">
                    <Link href="/dashboard/notifications" className="w-full">
                      <Button variant="ghost" className="w-full text-[9px] font-bold text-slate-400 uppercase tracking-widest h-8 hover:text-primary">
                        View all notifications
                      </Button>
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 gap-2 px-2 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100">
                    <div className="h-8 w-8 rounded bg-slate-50 flex items-center justify-center border border-slate-100 text-primary">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <div className="hidden md:flex flex-col items-start text-left">
                      <span className="text-[11px] font-bold text-secondary truncate max-w-[80px]">
                        {fullName?.split(' ')[0]}
                      </span>
                    </div>
                    <ChevronDown className="h-3 w-3 text-slate-300" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 mt-2 rounded-lg shadow-xl border-slate-100 p-1">
                  <DropdownMenuLabel className="font-bold text-[8px] uppercase tracking-widest text-slate-400 px-3 py-2 text-center border-b border-slate-50">Identity node</DropdownMenuLabel>
                  <div className="px-3 py-4 flex flex-col items-center border-b border-slate-50 mb-1">
                    <p className="text-xs font-bold text-secondary text-center leading-tight mb-1">{fullName?.toUpperCase()}</p>
                    <p className="text-[9px] font-medium text-slate-400 text-center lowercase">{user.email?.toLowerCase()}</p>
                  </div>
                  <Link href="/dashboard/profile">
                    <DropdownMenuItem className="cursor-pointer font-bold text-[10px] py-2.5 px-3 rounded-md hover:bg-slate-50 gap-3 mb-1 uppercase tracking-widest">
                      <User className="h-3.5 w-3.5 text-slate-400" /> My profile
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-[10px] py-2.5 px-3 rounded-md text-destructive hover:bg-destructive/5 gap-3 uppercase tracking-widest"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign out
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
