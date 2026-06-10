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
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 bg-white z-20 sticky top-0 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="md:hidden">
                <SidebarTrigger className="text-slate-600 hover:text-primary" />
              </div>
              <div className="hidden md:flex flex-col">
                <span className="font-bold text-secondary text-sm">AMA Lipa Library System</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Session Secure</span>
              </div>
              
              <Button variant="ghost" size="icon" className="text-slate-500 hover:bg-slate-50 rounded-full h-9 w-9">
                <Bell className="h-5 w-5" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 gap-2 px-2 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-200">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-[10px] font-bold text-slate-700 leading-none mb-0.5 truncate max-w-[120px]">
                        {fullName}
                      </span>
                      <span className="text-[9px] font-bold text-primary uppercase tracking-tighter">
                        {displayRole}
                      </span>
                    </div>
                    <ChevronDown className="h-3 w-3 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 mt-1 rounded-xl shadow-xl border-slate-100">
                  <DropdownMenuLabel className="font-bold text-xs uppercase tracking-widest text-slate-400 p-4">Member Account</DropdownMenuLabel>
                  <div className="px-4 pb-4">
                    <p className="text-sm font-bold text-slate-900 truncate">{fullName}</p>
                    <p className="text-[10px] font-medium text-slate-400 truncate">{user.email}</p>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-2">{displayRole}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/dashboard/profile" className="w-full">
                    <DropdownMenuItem className="cursor-pointer font-medium text-sm py-2.5 rounded-lg focus:bg-slate-50">
                      <User className="mr-2 h-4 w-4 text-slate-400" /> My Profile
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="cursor-pointer font-bold text-sm py-2.5 rounded-lg text-destructive focus:text-destructive focus:bg-destructive/5"
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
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