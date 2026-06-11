'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useAuth, useFirestore, useDoc, useCollection } from '@/firebase';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { Bell, User, Loader2, ShieldCheck, LogOut, ChevronDown, BookMarked, RotateCcw, Sparkles, Zap } from 'lucide-react';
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
        <Loader2 className="h-12 w-12 animate-spin text-primary/20" />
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
    const hours = Math.floor(minutes / 60);
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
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
          <header className="flex h-24 shrink-0 items-center justify-between border-b px-8 md:px-12 bg-white/80 backdrop-blur-xl z-40 sticky top-0 shadow-sm border-slate-100">
            <div className="flex items-center gap-6">
              <div className="md:hidden">
                <SidebarTrigger className="text-secondary hover:text-primary h-11 w-11 rounded-xl bg-slate-100" />
              </div>
              <div className="hidden md:flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-secondary text-base tracking-tight leading-none">AMALipa Node</span>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mt-1">Institutional Hub</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden lg:flex items-center gap-2.5 px-4 py-2 rounded-xl bg-green-50 border border-green-100">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-[10px] font-bold uppercase text-green-700 tracking-wider">Secure Node Connection</span>
              </div>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary hover:bg-slate-50 rounded-xl h-12 w-12 relative transition-all active:scale-95">
                    <Bell className="h-6 w-6" />
                    {unreadCount > 0 && (
                      <span className="absolute top-3 right-3 h-2.5 w-2.5 bg-primary rounded-full border-2 border-white shadow-sm" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-[1.5rem] shadow-2xl border-slate-100 overflow-hidden mt-2">
                  <div className="p-5 bg-slate-50 border-b border-slate-100">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Intelligence Stream</h3>
                  </div>
                  <div className="max-h-[28rem] overflow-y-auto p-2">
                    {notifications && notifications.length > 0 ? (
                      notifications.map(notif => (
                        <AlertMiniItem 
                          key={notif.id}
                          icon={getIcon(notif.type)} 
                          title={notif.title} 
                          desc={notif.message} 
                          time={formatTime(notif.createdAt)} 
                        />
                      ))
                    ) : (
                      <div className="p-12 text-center">
                        <Bell className="h-8 w-8 text-slate-100 mx-auto mb-4" />
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300 italic">No updates</p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-slate-50/50 text-center">
                    <Link href="/dashboard/notifications" className="w-full block">
                      <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-widest h-10 hover:text-primary rounded-xl">
                        View Notifications
                      </Button>
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-14 gap-4 px-4 hover:bg-slate-50 rounded-[1.25rem] transition-all border border-transparent hover:border-slate-100 active:scale-95">
                    <div className="h-11 w-11 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 text-primary shadow-inner">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-sm font-bold text-secondary leading-none mb-1.5 truncate max-w-[120px]">
                        {fullName?.split(' ')[0]}
                      </span>
                      <span className="text-[9px] font-bold text-primary uppercase tracking-widest">
                        {displayRole}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-slate-300" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 mt-3 rounded-[1.5rem] shadow-2xl border-slate-100 p-3">
                  <DropdownMenuLabel className="font-bold text-[10px] uppercase tracking-[0.2em] text-slate-400 px-4 py-4">Account Metadata</DropdownMenuLabel>
                  <div className="px-4 pb-6 border-b border-slate-50 mb-3">
                    <p className="text-base font-bold text-secondary truncate mb-1">{fullName}</p>
                    <p className="text-xs font-medium text-slate-400 truncate mb-4">{user.email}</p>
                    <Badge variant="outline" className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] bg-primary/5 py-1 px-3 border-primary/10">
                      {displayRole} Level Access
                    </Badge>
                  </div>
                  <Link href="/dashboard/profile" className="w-full">
                    <DropdownMenuItem className="cursor-pointer font-bold text-xs py-4 px-4 rounded-xl focus:bg-slate-50 gap-4 mb-1">
                      <User className="h-5 w-5 text-slate-400" /> Member Identity
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-xs py-4 px-4 rounded-xl text-destructive focus:text-destructive focus:bg-destructive/5 gap-4"
                  >
                    <LogOut className="h-5 w-5" /> Terminate Session
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-8 md:p-14 scrollbar-hide">
            <div className="mx-auto max-w-7xl w-full">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function AlertMiniItem({ icon, title, desc, time }: { icon: React.ReactNode, title: string, desc: string, time: string }) {
  return (
    <div className="flex gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer group border-b border-transparent last:border-none mb-1">
      <div className="h-10 w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm group-hover:bg-primary transition-colors">
        <div className="text-primary group-hover:text-white transition-colors">
          {icon}
        </div>
      </div>
      <div className="space-y-1 min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold text-secondary truncate group-hover:text-primary transition-colors">{title}</span>
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter shrink-0">{time}</span>
        </div>
        <p className="text-[10px] text-slate-500 font-medium leading-relaxed line-clamp-2">{desc}</p>
      </div>
    </div>
  );
}