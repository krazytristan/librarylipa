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
} from 'lucide-react';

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
  { title: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { title: 'Catalog', icon: Search, href: '/dashboard/catalog' },
  { title: 'AI Discovery', icon: Sparkles, href: '/dashboard/ai-discovery' },
  { title: 'Bibliography', icon: BookOpen, href: '/dashboard/bibliography' },
  { title: 'Reservations', icon: CalendarCheck, href: '/dashboard/reservations' },
  { title: 'Inventory', icon: Package, href: '/dashboard/admin' },
];

export function AppSidebar() {
  const pathname = usePathname();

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
          {NAV_ITEMS.map((item) => (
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
