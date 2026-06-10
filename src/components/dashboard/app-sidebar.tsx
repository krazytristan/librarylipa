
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
  CalendarCheck,
  Package,
  LogOut
} from "lucide-react"
import { useAuth } from "@/firebase"
import { signOut } from "firebase/auth"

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
  const auth = useAuth()
  const user = auth?.currentUser

  const handleSignOut = () => {
    if (auth) {
      signOut(auth)
    }
  }

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="p-4 flex flex-row items-center gap-2">
        <div className="bg-white rounded-md p-1.5 shadow-lg shadow-black/20">
          <Library className="h-6 w-6 text-primary" />
        </div>
        <div className="flex flex-col group-data-[collapsible=icon]:hidden text-white">
          <span className="font-headline font-extrabold text-lg tracking-tighter">AMALipaLibrary</span>
          <span className="text-[10px] uppercase font-bold text-accent tracking-widest">AMA Lipa Campus</span>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="bg-white/10" />
      <SidebarContent>
        <SidebarMenu className="px-2 py-4">
          {NAV_ITEMS.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton 
                asChild 
                isActive={pathname === item.href}
                tooltip={item.title}
                className="transition-all duration-200 text-white/70 hover:text-accent hover:bg-white/5 data-[active=true]:bg-accent data-[active=true]:text-secondary"
              >
                <Link href={item.href} className="flex items-center gap-3">
                  <item.icon className="h-5 w-5" />
                  <span className="font-headline font-semibold">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-white/10">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full justify-start gap-3 h-12 text-white/80" asChild>
              <div className="flex items-center">
                <UserCircle className="h-6 w-6 text-accent" />
                <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                  <span className="text-xs font-bold truncate max-w-[120px]">
                    {user?.displayName || user?.email || "Guest"}
                  </span>
                  <span className="text-[10px] text-accent/60 uppercase font-bold">
                    Scholar
                  </span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <SidebarMenuButton 
                onClick={handleSignOut}
                className="w-full justify-start gap-3 text-red-400 hover:text-red-300 hover:bg-red-400/10"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-headline font-bold group-data-[collapsible=icon]:hidden">Sign Out</span>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
