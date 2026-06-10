
"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarCheck, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"

export default function ReservationsPage() {
  const { user } = useUser()
  const db = useFirestore()

  const reservationsQuery = useMemo(() => {
    if (!db || !user) return null
    return query(collection(db, "users", user.uid, "reservations"))
  }, [db, user])

  const borrowedQuery = useMemo(() => {
    if (!db || !user) return null
    return query(collection(db, "users", user.uid, "borrowed"))
  }, [db, user])

  const { data: reservations, loading: resLoading } = useCollection<any>(reservationsQuery)
  const { data: borrowed, loading: borrowLoading } = useCollection<any>(borrowedQuery)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Reservations & Circulation</h1>
        <p className="text-muted-foreground font-medium">Manage your active resource holds and scholarly loans.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-accent" />
              <CardTitle className="font-bold text-primary">Active Holds</CardTitle>
            </div>
            <CardDescription className="font-medium">Items you have reserved for campus pickup.</CardDescription>
          </CardHeader>
          <CardContent>
            {resLoading ? (
              <div className="py-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary/10" /></div>
            ) : reservations && reservations.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="font-bold uppercase text-[10px] tracking-widest text-slate-400">Resource</TableHead>
                    <TableHead className="font-bold uppercase text-[10px] tracking-widest text-slate-400">Date</TableHead>
                    <TableHead className="font-bold uppercase text-[10px] tracking-widest text-slate-400">Pos</TableHead>
                    <TableHead className="text-right font-bold uppercase text-[10px] tracking-widest text-slate-400">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reservations.map((res) => (
                    <TableRow key={res.id} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-bold text-primary">{res.title}</TableCell>
                      <TableCell className="text-slate-500 font-medium">{res.reservationDate}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-bold text-[10px]">#{res.queuePosition || 1}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="text-destructive font-bold text-[10px] hover:bg-destructive/10">CANCEL</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-12 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest italic">
                No active reservations found.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-accent" />
              <CardTitle className="font-bold text-primary">Scholarly Loans</CardTitle>
            </div>
            <CardDescription className="font-medium">Items currently in your possession.</CardDescription>
          </CardHeader>
          <CardContent>
             {borrowLoading ? (
               <div className="py-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary/10" /></div>
             ) : borrowed && borrowed.length > 0 ? (
               <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="font-bold uppercase text-[10px] tracking-widest text-slate-400">Resource</TableHead>
                    <TableHead className="font-bold uppercase text-[10px] tracking-widest text-slate-400">Due Date</TableHead>
                    <TableHead className="font-bold uppercase text-[10px] tracking-widest text-slate-400">Status</TableHead>
                    <TableHead className="text-right font-bold uppercase text-[10px] tracking-widest text-slate-400">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {borrowed.map((item) => (
                    <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-bold text-primary">{item.title}</TableCell>
                      <TableCell className="text-slate-500 font-bold font-mono text-[11px]">{item.dueDate}</TableCell>
                      <TableCell>
                        <Badge className={`font-bold text-[9px] uppercase tracking-widest ${item.status === 'overdue' ? 'bg-destructive' : 'bg-green-600'}`}>
                          {item.status || 'Active'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" className="font-bold text-[10px] border-slate-200">RENEW</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
             ) : (
               <div className="py-12 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest italic">
                No active loans found.
              </div>
             )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="font-bold text-primary">Institutional Hold Policies</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <HoldRule 
            icon={<CheckCircle2 className="h-6 w-6 text-green-500" />}
            title="Max Borrow Capacity"
            desc="Undergraduate students can borrow up to 5 items simultaneously for 14 academic days."
          />
          <HoldRule 
            icon={<AlertCircle className="h-6 w-6 text-amber-500" />}
            title="Overdue Policy"
            desc="Late returns incur a fine of ₱20 per day. Access may be restricted for overdue items."
          />
           <HoldRule 
            icon={<CalendarCheck className="h-6 w-6 text-accent" />}
            title="Pickup Window"
            desc="Items held in queue must be claimed within 48 hours of institutional notification."
          />
        </CardContent>
      </Card>
    </div>
  )
}

function HoldRule({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex flex-col gap-3 p-6 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-primary/10 transition-all group">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">{icon}</div>
        <h3 className="font-bold text-sm text-primary uppercase tracking-widest">{title}</h3>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">
        {desc}
      </p>
    </div>
  )
}
