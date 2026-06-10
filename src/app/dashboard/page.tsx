
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, Sparkles, BookOpen, Clock, Calendar, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { MOCK_BORROWED_ITEMS, MOCK_RESERVATIONS } from "@/app/lib/mock-data"

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold text-primary">Welcome back, Student</h1>
        <p className="text-muted-foreground">Here is what's happening with your library account today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Borrowed" value={MOCK_BORROWED_ITEMS.length.toString()} icon={<Clock className="h-4 w-4" />} />
        <StatCard title="Reservations" value={MOCK_RESERVATIONS.length.toString()} icon={<Calendar className="h-4 w-4" />} />
        <StatCard title="Overdue" value="0" icon={<Clock className="h-4 w-4 text-destructive" />} />
        <StatCard title="Reading List" value="12" icon={<BookOpen className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Currently Borrowed</CardTitle>
              <CardDescription>Items in your possession and their due dates.</CardDescription>
            </CardHeader>
            <CardContent>
              {MOCK_BORROWED_ITEMS.length > 0 ? (
                <div className="space-y-4">
                  {MOCK_BORROWED_ITEMS.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg bg-glacial-white">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-8 bg-primary/10 rounded flex items-center justify-center">
                          <BookOpen className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{item.title}</p>
                          <p className="text-xs text-muted-foreground">Due: {item.dueDate}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Renew</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No items borrowed.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Link href="/dashboard/catalog" className="group">
              <Card className="h-full hover:border-accent transition-colors">
                <CardHeader>
                  <Search className="h-8 w-8 text-accent mb-2" />
                  <CardTitle className="font-headline">Catalog Explorer</CardTitle>
                  <CardDescription>Search the entire collection of AMA Lipa.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/ai-discovery" className="group">
              <Card className="h-full hover:border-accent transition-colors">
                <CardHeader>
                  <Sparkles className="h-8 w-8 text-accent mb-2" />
                  <CardTitle className="font-headline">AI Research Tool</CardTitle>
                  <CardDescription>Get personalized resource recommendations.</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Bell className="h-5 w-5 text-accent" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <NotificationItem 
                title="Upcoming Due Date" 
                time="2 days ago" 
                description="'Design Patterns' is due in 3 days."
              />
              <NotificationItem 
                title="Reservation Ready" 
                time="5 hours ago" 
                description="'Clean Architecture' is now available for pickup."
              />
              <NotificationItem 
                title="Library Closed" 
                time="Yesterday" 
                description="The library will be closed on June 12 for Independence Day."
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  )
}

function NotificationItem({ title, time, description }: { title: string, time: string, description: string }) {
  return (
    <div className="flex flex-col gap-1 border-b pb-3 last:border-0 last:pb-0">
      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-[10px] text-muted-foreground uppercase">{time}</span>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}

import { Bell } from "lucide-react"
