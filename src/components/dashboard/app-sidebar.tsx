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
  { title: 'Student dashboard', icon: LayoutDashboard, href: '/dashboard', roles: ['student'] },
  { title: 'System overview', icon: BarChart3, href: '/dashboard/admin', roles: ['admin', 'librarian'] },
  { title: 'Inventory control', icon: Package, href: '/dashboard/admin/inventory', roles: ['admin', 'librarian'] },
  { title: 'Circulation control', icon: RefreshCcw, href: '/dashboard/admin/circulation', roles: ['admin', 'librarian'] },
  { title: 'Member registry', icon: UsersRound, href: '/dashboard/admin/staff', roles: ['admin'] },
  { title: 'Global catalog', icon: Search, href: '/dashboard/catalog', roles: ['student'] },
  { title: 'Ai discovery', icon: Sparkles, href: '/dashboard/ai-discovery', roles: ['student', 'librarian', 'admin'] },
  { title: 'Bibliography hub', icon: BookOpen, href: '/dashboard/bibliography', roles: ['student', 'librarian', 'admin'] },
  { title: 'Reservations', icon: CalendarCheck, href: '/dashboard/reservations', roles: ['student'] },
  { title: 'Loan history', icon: HistoryIcon, href: '/dashboard/history', roles: ['student'] },
  { title: 'Notifications', icon: Bell, href: '/dashboard/notifications', roles: ['student', 'librarian', 'admin'] },
  { title: 'My profile', icon: User, href: '/dashboard/profile', roles: ['student', 'librarian', 'admin'] },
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
      <SidebarHeader className="p-6 flex flex-row items-center gap-4">
        <div className="bg-primary rounded-xl p-2.5 shadow-lg shadow-primary/20 shrink-0">
          <Library className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col group-data-[collapsible=icon]:hidden overflow-hidden">
          <span className="font-bold text-secondary text-[10px] tracking-tight leading-none truncate uppercase">AMA Computer College Lipa Campus</span>
          <span className="text-[8px] uppercase font-bold text-primary tracking-widest leading-none mt-1.5 truncate">Library Management System</span>
        </div>
      </SidebarHeader>
      
      <SidebarSeparator className="bg-slate-50 mx-4 mb-4" />
      
      <SidebarContent className="px-3">
        <SidebarMenu>
          {filteredItems.map((item) => (
            <SidebarMenuItem key={item.href} className="mb-1">
              <SidebarMenuButton 
                asChild 
                isActive={pathname === item.href}
                tooltip={item.title}
                className="h-11 rounded-lg px-4 transition-all text-slate-400 hover:text-primary hover:bg-slate-50 data-[active=true]:bg-primary data-[active=true]:text-white data-[active=true]:shadow-lg data-[active=true]:shadow-primary/20"
              >
                <Link href={item.href} className="flex items-center gap-4">
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="font-bold text-[11px] tracking-tight group-data-[collapsible=icon]:hidden">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-6 group-data-[collapsible=icon]:hidden">
        <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-100">
          <div className="h-8 w-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center text-primary shadow-sm">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <p className="text-[9px] font-bold text-secondary uppercase tracking-widest leading-none">Status: secure</p>
            <p className="text-[8px] font-medium text-slate-400 leading-relaxed italic">Archival sync verified.</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
