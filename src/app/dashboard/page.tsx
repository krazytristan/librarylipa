'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, BookOpen, Clock, Calendar, Bell, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";
import { MOCK_BORROWED_ITEMS, MOCK_RESERVATIONS } from "@/app/lib/mock-data";

export default function DashboardPage() {
  const { user } = useUser();

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-[9px] font-bold uppercase tracking-wider">
            Verified Academic Profile
          </div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            Hello, <span className="text-primary">{user?.displayName?.split(' ')[0] || "Scholar"}</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-xl">
            Welcome to your academic command center. Track your research and library status in real-time.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/catalog">
            <Button className="h-12 px-8 gap-2 font-bold shadow-lg shadow-primary/20">
              <Search className="h-4 w-4" /> Explore Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Books Held" value={MOCK_BORROWED_ITEMS.length.toString()} icon={<Clock className="h-5 w-5" />} trend="Active Loans" />
        <StatCard title="In Queue" value={MOCK_RESERVATIONS.length.toString()} icon={<Calendar className="h-5 w-5" />} trend="Next: OS Book" />
        <StatCard title="Overdue" value="0" icon={<Clock className="h-5 w-5" />} trend="Clear Standing" isGood />
        <StatCard title="Saved" value="12" icon={<BookOpen className="h-5 w-5" />} trend="Saved for later" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-6 border-b border-slate-50">
              <div>
                <CardTitle className="text-xl font-bold tracking-tight">Current Loans</CardTitle>
                <CardDescription className="font-medium">Track your active borrows and upcoming due dates.</CardDescription>
              </div>
              <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-slate-400" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {MOCK_BORROWED_ITEMS.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {MOCK_BORROWED_ITEMS.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all group cursor-default">
                      <div className="flex items-center gap-5">
                        <div className="h-14 w-11 bg-primary/5 border border-primary/10 rounded-lg flex items-center justify-center shadow-sm">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-lg group-hover:text-primary transition-colors">{item.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">Due: {item.dueDate}</span>
                             <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Normal Return</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="font-bold h-10 px-6 border-slate-200 hover:bg-primary hover:text-white transition-all rounded-xl">Renew</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-slate-400 font-bold uppercase tracking-widest text-sm">
                  No active loans found in your record.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Link href="/dashboard/catalog" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-white relative overflow-hidden p-2">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                   <Search className="h-32 w-32 text-primary" />
                </div>
                <CardHeader>
                  <CardTitle className="font-bold text-primary group-hover:translate-x-1 transition-transform">Catalog Explorer</CardTitle>
                  <CardDescription className="font-medium">Search the entire digitized collection of AMA Lipa.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-primary text-white relative overflow-hidden p-2">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                   <Sparkles className="h-32 w-32" />
                </div>
                <CardHeader>
                  <CardTitle className="font-bold group-hover:translate-x-1 transition-transform">AI Research Assistant</CardTitle>
                  <CardDescription className="text-white/80 font-medium">Get high-precision resource recommendations.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/30 border-b border-slate-100">
              <CardTitle className="flex items-center gap-3 text-primary text-lg font-bold">
                <Bell className="h-5 w-5" />
                Institutional Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <NotificationItem 
                title="Due Date Notice" 
                time="2h ago" 
                description="'Design Patterns' is due in 3 days."
              />
              <NotificationItem 
                title="Reservation Ready" 
                time="5h ago" 
                description="'Clean Architecture' is available at Stack A."
              />
              <NotificationItem 
                title="Library Advisory" 
                time="Yesterday" 
                description="Finals week hours: 7AM - 9PM."
              />
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-secondary text-white">
            <CardContent className="pt-8 space-y-4">
              <div className="bg-accent h-10 w-10 rounded-xl flex items-center justify-center text-secondary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold tracking-tight">System Security</h3>
              <p className="text-white/60 text-sm font-medium leading-relaxed">
                Your session is verified. Remember to return all borrowed items by their due dates to maintain your scholar standing.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, isGood }: { title: string, value: string, icon: React.ReactNode, trend: string, isGood?: boolean }) {
  return (
    <Card className="border-none shadow-lg bg-white overflow-hidden group hover:shadow-xl transition-all">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</CardTitle>
        <div className="p-2.5 bg-slate-50 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-all">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
        <p className={`text-[10px] font-bold mt-2 uppercase tracking-widest ${isGood ? 'text-green-600' : 'text-slate-400'}`}>
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}

function NotificationItem({ title, time, description }: { title: string, time: string, description: string }) {
  return (
    <div className="flex flex-col gap-2 group cursor-pointer p-2 rounded-xl hover:bg-slate-50 transition-all">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</span>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{time}</span>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
    </div>
  );
}
