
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
} from '@/components/ui/sidebar';

const NAV_ITEMS = [
  { title: 'Student Feed', icon: LayoutDashboard, href: '/dashboard', roles: ['student'] },
  { title: 'Admin Overview', icon: BarChart3, href: '/dashboard/admin', roles: ['admin', 'librarian'] },
  { title: 'Inventory Control', icon: Package, href: '/dashboard/admin/inventory', roles: ['admin', 'librarian'] },
  { title: 'Circulation Control', icon: RefreshCcw, href: '/dashboard/admin/circulation', roles: ['admin', 'librarian'] },
  { title: 'User Management', icon: UsersRound, href: '/dashboard/admin/staff', roles: ['admin'] },
  { title: 'Global Catalog', icon: Search, href: '/dashboard/catalog', roles: ['student', 'librarian', 'admin'] },
  { title: 'AI Discovery', icon: Sparkles, href: '/dashboard/ai-discovery', roles: ['student', 'librarian', 'admin'] },
  { title: 'Bibliography', icon: BookOpen, href: '/dashboard/bibliography', roles: ['student', 'librarian', 'admin'] },
  { title: 'Reservations', icon: CalendarCheck, href: '/dashboard/reservations', roles: ['student', 'librarian', 'admin'] },
  { title: 'Loan History', icon: HistoryIcon, href: '/dashboard/history', roles: ['student', 'librarian', 'admin'] },
  { title: 'Notifications', icon: Bell, href: '/dashboard/notifications', roles: ['student', 'librarian', 'admin'] },
  { title: 'My Profile', icon: User, href: '/dashboard/profile', roles: ['student', 'librarian', 'admin'] },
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
    <Sidebar variant="sidebar" collapsible="icon" className="border-r border-slate-200">
      <SidebarHeader className="p-5 flex flex-row items-center gap-3">
        <div className="bg-primary rounded-xl p-2 shadow-lg shadow-primary/20">
          <Library className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col group-data-[collapsible=icon]:hidden">
          <span className="font-bold text-secondary text-lg tracking-tighter leading-none">AMALipa</span>
          <span className="text-[10px] uppercase font-bold text-primary tracking-widest leading-none">Library System</span>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="bg-slate-100" />
      <SidebarContent className="p-3">
        <SidebarMenu>
          {filteredItems.map((item) => (
            <SidebarMenuItem key={item.href} className="mb-1">
              <SidebarMenuButton 
                asChild 
                isActive={pathname === item.href}
                tooltip={item.title}
                className="h-11 rounded-xl px-4 transition-all duration-200 text-slate-500 hover:text-primary hover:bg-slate-50 data-[active=true]:bg-primary data-[active=true]:text-white data-[active=true]:shadow-lg data-[active=true]:shadow-primary/20"
              >
                <Link href={item.href} className="flex items-center gap-3">
                  <item.icon className="h-5 w-5" />
                  <span className="font-bold text-sm">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
