
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { Bell, User, Loader2, ShieldCheck, LogOut, ChevronDown, Info, Calendar, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { doc } from 'firebase/firestore';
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
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const displayRole = profileLoading ? 'Loading...' : (profile?.role || (user.email === 'admin@ama.edu.ph' ? 'admin' : 'student'));
  const fullName = profile?.displayName || user.displayName || user.email;

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans">
        <AppSidebar />
        <SidebarInset className="flex flex-col overflow-hidden">
          <header className="flex h-20 shrink-0 items-center justify-between border-b px-8 bg-white z-20 sticky top-0 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="md:hidden">
                <SidebarTrigger className="text-slate-600 hover:text-primary" />
              </div>
              <div className="hidden md:flex flex-col">
                <span className="font-bold text-secondary text-sm leading-tight">AMA Lipa Library</span>
                <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Digital Hub</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-50 border border-slate-100">
                <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Session Secure</span>
              </div>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-500 hover:bg-slate-50 rounded-lg h-11 w-11 relative">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-primary rounded-full border-2 border-white" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-lg shadow-2xl border-slate-100">
                  <div className="p-4 border-b border-slate-50">
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-primary">Institutional Alerts</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto p-2">
                    <AlertMiniItem icon={<Calendar className="h-3.5 w-3.5" />} title="Finals Schedule" desc="Library open 24/7 for exam week." time="2h ago" />
                    <AlertMiniItem icon={<Info className="h-3.5 w-3.5" />} title="New Arrivals" desc="15 new CS textbooks added." time="1d ago" />
                    <AlertMiniItem icon={<Sparkles className="h-3.5 w-3.5" />} title="System Update" desc="AI Engine v2.5 is now live." time="2d ago" />
                  </div>
                  <div className="p-2 border-t border-slate-50 text-center">
                    <Link href="/dashboard/notifications">
                      <Button variant="ghost" className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-widest h-8 hover:text-primary">
                        View All Archives
                      </Button>
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-12 gap-3 px-3 hover:bg-slate-50 rounded-lg transition-all border border-transparent hover:border-slate-200">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-[11px] font-bold text-slate-700 leading-none mb-1 truncate max-w-[140px]">
                        {fullName}
                      </span>
                      <span className="text-[9px] font-bold text-primary uppercase tracking-tighter">
                        {displayRole}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 mt-2 rounded-lg shadow-2xl border-slate-100 p-2">
                  <DropdownMenuLabel className="font-bold text-[10px] uppercase tracking-widest text-slate-400 px-4 py-3">Member Account</DropdownMenuLabel>
                  <div className="px-4 pb-4">
                    <p className="text-sm font-bold text-slate-900 truncate">{fullName}</p>
                    <p className="text-[11px] font-medium text-slate-400 truncate">{user.email}</p>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-3">{displayRole}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/dashboard/profile" className="w-full">
                    <DropdownMenuItem className="cursor-pointer font-bold text-xs py-3 px-4 rounded-lg focus:bg-slate-50 gap-3">
                      <User className="h-4 w-4 text-slate-400" /> My Profile
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-xs py-3 px-4 rounded-lg text-destructive focus:text-destructive focus:bg-destructive/5 gap-3"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-8 md:p-12 scrollbar-hide">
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
    <div className="flex gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer group border-b border-transparent last:border-none">
      <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-white transition-colors">
        <div className="text-primary/40 group-hover:text-primary transition-colors">
          {icon}
        </div>
      </div>
      <div className="space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</span>
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter">{time}</span>
        </div>
        <p className="text-[10px] text-slate-500 font-medium leading-tight line-clamp-2">{desc}</p>
      </div>
    </div>
  );
}
