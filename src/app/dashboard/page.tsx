
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, Sparkles, BookOpen, Clock, Calendar, Bell, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useUser } from "@/firebase"
import { MOCK_BORROWED_ITEMS, MOCK_RESERVATIONS } from "@/app/lib/mock-data"

export default function DashboardPage() {
  const { user } = useUser()

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-extrabold text-slate-900 tracking-tight">
            Hello, {user?.displayName?.split(' ')[0] || "Scholar"}
          </h1>
          <p className="text-slate-500 font-medium text-lg">Your academic journey at AMA Lipa continues here.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/catalog">
            <Button className="h-11 px-6 gap-2">
              <Search className="h-4 w-4" /> Browse Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Borrowed" value={MOCK_BORROWED_ITEMS.length.toString()} icon={<Clock className="h-5 w-5" />} trend="+0 this week" />
        <StatCard title="Active Reservations" value={MOCK_RESERVATIONS.length.toString()} icon={<Calendar className="h-5 w-5" />} trend="Next: Modern OS" />
        <StatCard title="Overdue Items" value="0" icon={<Clock className="h-5 w-5 text-destructive" />} trend="Excellent" isGood />
        <StatCard title="Reading List" value="12" icon={<BookOpen className="h-5 w-5" />} trend="3 unfinished" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline text-xl">Current Loans</CardTitle>
                <CardDescription>Track your active borrows and upcoming due dates.</CardDescription>
              </div>
              <BookOpen className="h-6 w-6 text-primary/40" />
            </CardHeader>
            <CardContent>
              {MOCK_BORROWED_ITEMS.length > 0 ? (
                <div className="space-y-4">
                  {MOCK_BORROWED_ITEMS.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-5 border border-slate-100 rounded-2xl bg-slate-50/50 hover:bg-white hover:shadow-md transition-all group">
                      <div className="flex items-center gap-5">
                        <div className="h-12 w-10 bg-primary/10 rounded-lg flex items-center justify-center shadow-inner">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{item.title}</p>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Due: {item.dueDate}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="font-headline hover:bg-primary hover:text-white">Renew</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 font-medium">
                  No items borrowed yet.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Link href="/dashboard/catalog" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Search className="h-24 w-24 text-primary" />
                </div>
                <CardHeader>
                  <CardTitle className="font-headline text-primary group-hover:translate-x-1 transition-transform">Catalog Explorer</CardTitle>
                  <CardDescription className="font-medium">Search the entire digitized collection of AMA Lipa.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-primary text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20">
                   <Sparkles className="h-24 w-24" />
                </div>
                <CardHeader>
                  <CardTitle className="font-headline group-hover:translate-x-1 transition-transform">AI Research Tool</CardTitle>
                  <CardDescription className="text-white/80 font-medium">Get high-precision resource recommendations.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-3 text-primary">
                <Bell className="h-5 w-5" />
                Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <NotificationItem 
                title="Upcoming Due Date" 
                time="2h ago" 
                description="'Design Patterns' is due in 3 days."
              />
              <NotificationItem 
                title="Hold Ready" 
                time="5h ago" 
                description="'Clean Architecture' is ready at Stack A."
              />
              <NotificationItem 
                title="Library Advisory" 
                time="Yesterday" 
                description="Summer hours start next week (8AM-5PM)."
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, trend, isGood }: { title: string, value: string, icon: React.ReactNode, trend: string, isGood?: boolean }) {
  return (
    <Card className="border-none shadow-lg bg-white overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</CardTitle>
        <div className="p-2 bg-slate-50 rounded-lg text-primary">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-extrabold text-slate-900">{value}</div>
        <p className={`text-[10px] font-bold mt-2 uppercase tracking-widest ${isGood ? 'text-green-600' : 'text-slate-400'}`}>
          {trend}
        </p>
      </CardContent>
    </Card>
  )
}

function NotificationItem({ title, time, description }: { title: string, time: string, description: string }) {
  return (
    <div className="flex flex-col gap-2 group cursor-pointer">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</span>
        <span className="text-[10px] text-slate-400 font-bold uppercase">{time}</span>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
      <div className="h-px bg-slate-100 w-full mt-2" />
    </div>
  )
}
