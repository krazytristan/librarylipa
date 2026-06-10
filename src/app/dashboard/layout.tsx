
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@/firebase"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { Bell, User, Loader2, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) return null

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50">
        <AppSidebar />
        <SidebarInset className="flex flex-col">
          <header className="flex h-20 shrink-0 items-center justify-between border-b px-8 bg-white/80 backdrop-blur-xl z-10 sticky top-0">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:text-primary transition-colors" />
              <div className="h-8 w-px bg-slate-200 hidden md:block" />
              <div className="hidden md:flex flex-col">
                <h1 className="text-academic-label leading-none mb-1">
                  Institutional Console
                </h1>
                <span className="font-headline font-black text-secondary tracking-tighter uppercase text-sm">AMALipaLibrary System</span>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Session Secure</span>
              </div>
              <Button variant="ghost" size="icon" className="relative text-slate-500 hover:text-primary transition-all">
                <Bell className="h-6 w-6" />
                <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 bg-primary rounded-full border-2 border-white" />
              </Button>
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border-2 border-primary/20 hover:scale-105 transition-transform cursor-pointer">
                <User className="h-5 w-5 text-primary" />
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-8 md:p-12">
            <div className="mx-auto max-w-7xl">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
