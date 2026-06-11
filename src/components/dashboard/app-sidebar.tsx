'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Library, 
  Search, 
  Sparkles, 
  BookOpen, 
  LayoutDashboard, 
  CalendarCheck,
  Package,
  User,
  ShieldCheck,
  BarChart3,
  UsersRound,
  RefreshCcw,
  History as HistoryIcon,
  Bell
} from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useUser, useFirestore, useDoc } from '@/firebase';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarFooter,
} from '@/components/ui/sidebar';

const NAV_ITEMS = [
  { title: 'Student Feed', icon: LayoutDashboard, href: '/dashboard', roles: ['student'] },
  { title: 'System Overview', icon: BarChart3, href: '/dashboard/admin', roles: ['admin', 'librarian'] },
  { title: 'Inventory control', icon: Package, href: '/dashboard/admin/inventory', roles: ['admin', 'librarian'] },
  { title: 'Circulation control', icon: RefreshCcw, href: '/dashboard/admin/circulation', roles: ['admin', 'librarian'] },
  { title: 'Member Registry', icon: UsersRound, href: '/dashboard/admin/staff', roles: ['admin'] },
  { title: 'Global Catalog', icon: Search, href: '/dashboard/catalog', roles: ['student'] },
  { title: 'AI Discovery', icon: Sparkles, href: '/dashboard/ai-discovery', roles: ['student', 'librarian', 'admin'] },
  { title: 'Bibliography', icon: BookOpen, href: '/dashboard/bibliography', roles: ['student', 'librarian', 'admin'] },
  { title: 'Reservations', icon: CalendarCheck, href: '/dashboard/reservations', roles: ['student'] },
  { title: 'Loan History', icon: HistoryIcon, href: '/dashboard/history', roles: ['student'] },
  { title: 'Alert Center', icon: Bell, href: '/dashboard/notifications', roles: ['student', 'librarian', 'admin'] },
  { title: 'Member Profile', icon: User, href: '/dashboard/profile', roles: ['student', 'librarian', 'admin'] },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useUser();
  const db = useFirestore();

  const userRef = React.useMemo(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const filteredItems = React.useMemo(() => {
    if (profileLoading) return [];
    const userRole = (user?.email?.toLowerCase() === 'admin@ama.edu.ph') ? 'admin' : (profile?.role || 'student');
    return NAV_ITEMS.filter(item => item.roles.includes(userRole));
  }, [profile, profileLoading, user]);

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r border-slate-100 bg-white">
      <SidebarHeader className="p-8 flex flex-row items-center gap-4">
        <div className="bg-primary rounded-[1.25rem] p-3 shadow-xl shadow-primary/20 shrink-0">
          <Library className="h-6 w-6 text-white" />
        </div>
        <div className="flex flex-col group-data-[collapsible=icon]:hidden">
          <span className="font-bold text-secondary text-base tracking-tighter leading-none whitespace-nowrap">AMA Lipa</span>
          <span className="text-[10px] uppercase font-bold text-primary tracking-[0.2em] leading-none mt-2 whitespace-nowrap">Library System</span>
        </div>
      </SidebarHeader>
      
      <SidebarSeparator className="bg-slate-50 mx-6 mb-6" />
      
      <SidebarContent className="px-4">
        <SidebarMenu>
          {filteredItems.map((item) => (
            <SidebarMenuItem key={item.href} className="mb-2">
              <SidebarMenuButton 
                asChild 
                isActive={pathname === item.href}
                tooltip={item.title}
                className="h-14 rounded-2xl px-5 transition-all duration-300 text-slate-400 hover:text-primary hover:bg-slate-50 data-[active=true]:bg-primary data-[active=true]:text-white data-[active=true]:shadow-2xl data-[active=true]:shadow-primary/30"
              >
                <Link href={item.href} className="flex items-center gap-4">
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span className="font-bold text-sm tracking-tight group-data-[collapsible=icon]:hidden">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-8 group-data-[collapsible=icon]:hidden">
        <div className="bg-slate-50 p-6 rounded-[1.5rem] space-y-4 border border-slate-100">
          <div className="h-10 w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-primary shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest leading-none">Status: Secure</p>
            <p className="text-[9px] font-medium text-slate-400 leading-relaxed italic">Archival integrity verified.</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
