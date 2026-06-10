
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  Library, 
  Search, 
  Sparkles, 
  BookOpen, 
  UserCircle, 
  LayoutDashboard, 
  Bell, 
  CalendarCheck,
  Package
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"

const NAV_ITEMS = [
  { title: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { title: "Catalog", icon: Search, href: "/dashboard/catalog" },
  { title: "AI Discovery", icon: Sparkles, href: "/dashboard/ai-discovery" },
  { title: "Bibliography", icon: BookOpen, href: "/dashboard/bibliography" },
  { title: "Reservations", icon: CalendarCheck, href: "/dashboard/reservations" },
  { title: "Inventory", icon: Package, href: "/dashboard/admin" },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="p-4 flex flex-row items-center gap-2">
        <div className="bg-primary rounded-md p-1.5">
          <Library className="h-6 w-6 text-white" />
        </div>
        <div className="flex flex-col group-data-[collapsible=icon]:hidden">
          <span className="font-headline font-bold text-lg text-primary tracking-tight">LipaStacks</span>
          <span className="text-[10px] uppercase font-bold text-muted-foreground">AMA Lipa Campus</span>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarMenu className="px-2 py-4">
          {NAV_ITEMS.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton 
                asChild 
                isActive={pathname === item.href}
                tooltip={item.title}
                className="transition-all duration-200"
              >
                <Link href={item.href} className="flex items-center gap-3">
                  <item.icon className="h-5 w-5" />
                  <span className="font-headline font-medium">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full justify-start gap-3">
              <UserCircle className="h-5 w-5" />
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold truncate">Student #2024001</span>
                <span className="text-xs text-muted-foreground truncate">BS Computer Science</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
