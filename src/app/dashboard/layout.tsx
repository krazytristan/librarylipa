'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useAuth, useFirestore, useDoc, useCollection } from '@/firebase';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { Bell, User, Loader2, LogOut, ChevronDown, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { doc, query, collection, where, orderBy, limit } from 'firebase/firestore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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

  // Executive identity formatting
  const fullName = (profile?.displayName || user.displayName || user.email || "Member").toUpperCase();
  const displayEmail = (user.email || "").toLowerCase();

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans">
        <AppSidebar />
        <SidebarInset className="flex flex-col overflow-hidden bg-slate-50/50">
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 md:px-10 bg-white sticky top-0 z-40 shadow-sm border-slate-100">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden text-secondary hover:text-primary h-9 w-9 rounded-lg bg-slate-50 transition-colors" />
            </div>

            <div className="flex items-center gap-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg h-9 w-9 relative transition-all">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-primary rounded-full border border-white" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-2xl shadow-xl border-slate-100 overflow-hidden mt-2">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <h3 className="text-xs font-bold text-primary">Notifications</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto p-1">
                    {notifications && notifications.length > 0 ? (
                      notifications.map(notif => (
                        <div key={notif.id} className="flex gap-4 p-4 hover:bg-slate-50 rounded-xl transition-all cursor-pointer group">
                          <div className="h-8 w-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center shrink-0 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <Sparkles className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex justify-between gap-2">
                              <span className="text-xs font-bold text-secondary truncate">{notif.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{notif.message}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-10 text-center">
                        <Bell className="h-5 w-5 text-slate-100 mx-auto mb-3" />
                        <p className="text-xs font-bold text-slate-300 italic">No updates</p>
                      </div>
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 gap-3 px-2 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-all">
                    <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-100 text-primary">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex flex-col items-end text-right">
                      <span className="text-xs font-bold text-secondary truncate max-w-[200px]">
                        {fullName}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 truncate max-w-[200px]">
                        {displayEmail}
                      </span>
                    </div>
                    <ChevronDown className="h-3 w-3 text-slate-300" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 mt-2 rounded-2xl shadow-xl border-slate-100 p-1 overflow-hidden">
                  <div className="px-3 py-6 flex flex-col items-center border-b border-slate-50 mb-1 bg-slate-50/30">
                    <p className="text-sm font-bold text-secondary text-center leading-tight mb-1 truncate w-full px-2">{fullName}</p>
                    <p className="text-[10px] font-medium text-slate-400 text-center truncate w-full px-2">{displayEmail}</p>
                  </div>
                  <Link href="/dashboard/profile">
                    <DropdownMenuItem className="cursor-pointer font-bold text-xs py-2.5 px-3 rounded-xl hover:bg-slate-50 gap-3 mb-1 transition-all">
                      <User className="h-3.5 w-3.5 text-slate-400" /> My profile
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-xs py-2.5 px-3 rounded-xl text-destructive hover:bg-destructive/5 gap-3 transition-all"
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
