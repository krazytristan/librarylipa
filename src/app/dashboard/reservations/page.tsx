'use client';

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  CalendarCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  RotateCcw, 
  MapPin, 
  ShieldCheck 
} from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function ReservationsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const reservationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "reservations"));
  }, [db, user]);

  const borrowedQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "borrowed"));
  }, [db, user]);

  const { data: reservations, loading: resLoading } = useCollection<any>(reservationsQuery);
  const { data: borrowed, loading: borrowLoading } = useCollection<any>(borrowedQuery);

  const handleCancelHold = async (resId: string, bookId: string) => {
    if (!db || !user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "reservations", resId));
      await deleteDoc(doc(db, "holds", resId));
      await updateDoc(doc(db, "catalog", bookId), { status: 'available' });
      toast({ title: "Hold Cancelled", description: "Resource has been released back to the catalog." });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Could not cancel hold." });
    }
  };

  return (
    <div className="space-y-10 font-sans animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Circulation & Holds</h1>
        <p className="text-muted-foreground font-medium text-sm">Monitor your active student loans and pending resource holds.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-xl bg-white rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-xl text-white shadow-lg shadow-primary/20">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="font-bold text-primary text-lg">Active Holds</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Queue</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {resLoading ? (
              <div className="py-16 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary/10" /></div>
            ) : reservations && reservations.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/30">
                    <TableHead className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 pl-6">Resource</TableHead>
                    <TableHead className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 text-center">Scheduled Pickup</TableHead>
                    <TableHead className="text-right font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 pr-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reservations.map((res) => (
                    <TableRow key={res.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-primary text-sm">{res.title}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Queue Position #1</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-[10px] text-slate-600">{res.reservationDate}</span>
                          <Badge variant="secondary" className="font-bold text-[8px] mt-1 bg-slate-100">{res.requestedPickupTime || "Anytime"}</Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button variant="ghost" size="sm" onClick={() => handleCancelHold(res.id, res.bookId)} className="text-destructive font-bold text-[9px] uppercase tracking-widest hover:bg-destructive/10">CANCEL HOLD</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-20 text-center text-slate-300 font-bold uppercase text-[10px] tracking-widest italic">
                No active resource holds.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent rounded-xl text-secondary shadow-lg shadow-accent/20">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="font-bold text-primary text-lg">Active Loans</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Current Possessions</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
             {borrowLoading ? (
               <div className="py-16 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary/10" /></div>
             ) : borrowed && borrowed.length > 0 ? (
               <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/30">
                    <TableHead className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 pl-6">Resource</TableHead>
                    <TableHead className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400">Due Date</TableHead>
                    <TableHead className="text-right font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {borrowed.map((item) => (
                    <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-primary text-sm">{item.title}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Borrowed: {item.borrowedDate}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold font-mono text-[10px] text-slate-600">{item.dueDate}</TableCell>
                      <TableCell className="text-right pr-6">
                        <Badge className={`font-bold text-[8px] uppercase tracking-widest ${item.status === 'overdue' ? 'bg-destructive' : 'bg-green-600'}`}>
                          {item.status || 'Active'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
             ) : (
               <div className="py-20 text-center text-slate-300 font-bold uppercase text-[10px] tracking-widest italic">
                No active institutional loans.
              </div>
             )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-xl bg-white rounded-2xl overflow-hidden p-8">
          <CardHeader className="p-0 mb-8">
            <CardTitle className="font-bold text-primary text-xl tracking-tight">Institutional Return Protocol</CardTitle>
            <CardDescription className="text-sm font-medium">Standard guidelines for academic resource management.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 grid grid-cols-1 md:grid-cols-3 gap-8">
            <HoldRule 
              icon={<MapPin className="h-6 w-6 text-primary" />}
              title="Return Location"
              desc="Resources must be returned to the Main Circulation Desk at the AMA Lipa Campus Library."
            />
            <HoldRule 
              icon={<RotateCcw className="h-6 w-6 text-green-500" />}
              title="Verify Return"
              desc="Ensure the Librarian marks your item as 'Returned' to clear your institutional record immediately."
            />
             <HoldRule 
              icon={<AlertCircle className="h-6 w-6 text-amber-500" />}
              title="Damage Policy"
              desc="Returned items must be in the same condition as when borrowed to avoid institutional fees."
            />
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-primary text-white rounded-2xl p-8 relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-accent" />
              <h3 className="font-bold text-lg">Clearing Your Record</h3>
            </div>
            <p className="text-sm font-medium text-white/80 leading-relaxed">
              Once you return your items, the Librarian will process them in the system. Your "Active Loans" list will update instantly, allowing you to borrow more academic materials.
            </p>
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Library Node Active</span>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <RotateCcw className="h-32 w-32" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function HoldRule({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex flex-col gap-4 p-6 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-primary/10 transition-all group">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">{icon}</div>
        <h3 className="font-bold text-xs text-primary uppercase tracking-widest">{title}</h3>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">
        {desc}
      </p>
    </div>
  );
}
