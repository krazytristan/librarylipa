'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { Bell, User, Loader2, ShieldCheck, LogOut, ChevronDown } from 'lucide-react';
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
                <span className="font-bold text-secondary text-sm">AMA Lipa Library System</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 border border-slate-200">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Session Secure</span>
              </div>
              
              <Button variant="ghost" size="icon" className="text-slate-500 hover:bg-slate-50 rounded-full h-11 w-11">
                <Bell className="h-6 w-6" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-12 gap-3 px-3 hover:bg-slate-50 rounded-[2rem] transition-all border border-transparent hover:border-slate-200">
                    <div className="h-10 w-10 rounded-[1.2rem] bg-primary/10 flex items-center justify-center border border-primary/20">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-[11px] font-bold text-slate-700 leading-none mb-1 truncate max-w-[140px]">
                        {fullName}
                      </span>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">
                        {displayRole}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 mt-2 rounded-[2rem] shadow-2xl border-slate-100 p-2">
                  <DropdownMenuLabel className="font-bold text-[10px] uppercase tracking-widest text-slate-400 px-4 py-3">Member Account</DropdownMenuLabel>
                  <div className="px-4 pb-4">
                    <p className="text-sm font-bold text-slate-900 truncate">{fullName}</p>
                    <p className="text-[11px] font-medium text-slate-400 truncate">{user.email}</p>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-3">{displayRole}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/dashboard/profile" className="w-full">
                    <DropdownMenuItem className="cursor-pointer font-medium text-sm py-3 px-4 rounded-[1.5rem] focus:bg-slate-50">
                      <User className="mr-3 h-5 w-5 text-slate-400" /> My Profile
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-sm py-3 px-4 rounded-[1.5rem] text-destructive focus:text-destructive focus:bg-destructive/5"
                  >
                    <LogOut className="mr-3 h-5 w-5" /> Sign Out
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
