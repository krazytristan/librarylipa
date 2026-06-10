
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarCheck, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import { MOCK_RESERVATIONS, MOCK_BORROWED_ITEMS } from "@/app/lib/mock-data"

export default function ReservationsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold text-primary">Reservations & Circulation</h1>
        <p className="text-muted-foreground">Manage your borrowed items and active resource holds.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-accent" />
              <CardTitle className="font-headline">Active Reservations</CardTitle>
            </div>
            <CardDescription>Items you have reserved for upcoming pickup.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Resource</TableHead>
                  <TableHead>Reserved Date</TableHead>
                  <TableHead>Queue Pos</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_RESERVATIONS.map((res) => (
                  <TableRow key={res.id}>
                    <TableCell className="font-semibold">{res.title}</TableCell>
                    <TableCell className="text-muted-foreground">{res.reservationDate}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-bold">#{res.queuePosition}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="text-destructive">Cancel</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-accent" />
              <CardTitle className="font-headline">Currently Borrowed</CardTitle>
            </div>
            <CardDescription>Items currently in your possession.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Resource</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_BORROWED_ITEMS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold">{item.title}</TableCell>
                    <TableCell className="text-muted-foreground font-mono">{item.dueDate}</TableCell>
                    <TableCell>
                      <Badge className="bg-accent text-white hover:bg-accent/90">Borrowed</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm">Renew</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Campus Hold Rules</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <HoldRule 
            icon={<CheckCircle2 className="h-6 w-6 text-green-500" />}
            title="Max Borrow Capacity"
            desc="Undergraduate students can borrow up to 5 items simultaneously for 14 days."
          />
          <HoldRule 
            icon={<AlertCircle className="h-6 w-6 text-amber-500" />}
            title="Overdue Policy"
            desc="Fines of ₱20 per day are applied to overdue books after a 24-hour grace period."
          />
           <HoldRule 
            icon={<CalendarCheck className="h-6 w-6 text-accent" />}
            title="Reservation Pickup"
            desc="Items held in the queue must be picked up within 48 hours of notification."
          />
        </CardContent>
      </Card>
    </div>
  )
}

function HoldRule({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex flex-col gap-3 p-4 bg-muted/30 rounded-lg border border-dashed">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="font-bold text-sm text-primary">{title}</h3>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {desc}
      </p>
    </div>
  )
}
