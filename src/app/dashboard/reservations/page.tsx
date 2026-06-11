'use client';

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription
} from "@/components/ui/dialog";
import { 
  CalendarCheck, 
  Clock, 
  Loader2, 
  RotateCcw, 
  MapPin, 
  ShieldCheck,
  QrCode,
  Library,
  Lock
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc, deleteDoc, updateDoc, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function ReservationsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [selectedSlip, setSelectedSlip] = useState<any>(null);
  const [isSlipOpen, setIsSlipOpen] = useState(false);

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const reservationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "reservations")) : null), [db, user]);
  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);

  const { data: reservations, loading: resLoading } = useCollection<any>(reservationsQuery);
  const { data: borrowed, loading: borrowLoading } = useCollection<any>(borrowedQuery);

  const handleCancelHold = async (resId: string, bookId: string) => {
    if (!db || !user) return;
    try {
      await updateDoc(doc(db, "catalog", bookId), { status: 'available', quantity: increment(1) });
      await deleteDoc(doc(db, "users", user.uid, "reservations", resId));
      await deleteDoc(doc(db, "holds", resId));
      toast({ title: "Hold Cancelled" });
    } catch (err) {
      toast({ variant: "destructive", title: "Error" });
    }
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) return <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6"><Lock className="h-12 w-12 text-primary opacity-20 mb-4" /><h2 className="text-2xl font-bold text-primary">Student Only Access</h2></div>;

  return (
    <div className="space-y-10 font-sans animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Circulation & Holds</h1>
        <p className="text-muted-foreground font-medium text-xs">Monitor your active loans and pending holds.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6"><CardTitle className="font-bold text-primary text-sm uppercase tracking-widest">Active Holds</CardTitle></CardHeader>
          <CardContent className="p-0">
            {resLoading ? <div className="py-12 flex justify-center"><Loader2 className="h-4 w-4 animate-spin opacity-10" /></div> : (reservations?.length ? (
              <Table>
                <TableBody>
                  {reservations.map((res: any) => (
                    <TableRow key={res.id} className="hover:bg-slate-50/50">
                      <TableCell className="pl-6"><div className="flex flex-col"><span className="font-bold text-primary text-sm">{res.title}</span><span className="text-[9px] text-slate-400">Pickup: {res.reservationDate}</span></div></TableCell>
                      <TableCell className="text-right pr-6"><div className="flex gap-2 justify-end"><Button size="sm" variant="outline" className="h-8 text-[9px] uppercase font-bold" onClick={() => { setSelectedSlip({...res, slipType: 'hold'}); setIsSlipOpen(true); }}>Slip</Button><Button size="sm" variant="ghost" className="h-8 text-[9px] uppercase font-bold text-destructive" onClick={() => handleCancelHold(res.id, res.bookId)}>Cancel</Button></div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : <div className="py-20 text-center text-slate-300 text-[10px] font-bold italic uppercase">No holds</div>)}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6"><CardTitle className="font-bold text-primary text-sm uppercase tracking-widest">Active Loans</CardTitle></CardHeader>
          <CardContent className="p-0">
             {borrowLoading ? <div className="py-12 flex justify-center"><Loader2 className="h-4 w-4 animate-spin opacity-10" /></div> : (borrowed?.length ? (
               <Table>
                <TableBody>
                  {borrowed.map((item: any) => (
                    <TableRow key={item.id} className="hover:bg-slate-50/50">
                      <TableCell className="pl-6"><div className="flex flex-col"><span className="font-bold text-primary text-sm">{item.title}</span><span className="text-[9px] text-slate-400">Due: {item.dueDate}</span></div></TableCell>
                      <TableCell className="text-right pr-6"><Button size="sm" variant="outline" className="h-8 text-[9px] uppercase font-bold" onClick={() => { setSelectedSlip({...item, slipType: 'loan'}); setIsSlipOpen(true); }}>Slip</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
             ) : <div className="py-20 text-center text-slate-300 text-[10px] font-bold italic uppercase">No loans</div>)}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isSlipOpen} onOpenChange={setIsSlipOpen}>
        <DialogContent className="max-w-[350px] p-0 overflow-hidden border-none rounded-lg shadow-2xl">
          {selectedSlip ? (
            <div className="bg-white">
              <div className="bg-primary p-6 text-white text-center space-y-1">
                <Library className="h-6 w-6 mx-auto mb-2" />
                <DialogTitle className="font-bold text-lg text-white">Institutional Slip</DialogTitle>
                <DialogDescription className="text-[9px] uppercase tracking-widest opacity-60 text-white">
                  {selectedSlip.slipType === 'hold' ? 'Hold Verification' : 'Loan Confirmation'}
                </DialogDescription>
              </div>
              <div className="p-8 space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Member</p>
                  <p className="font-bold text-primary text-sm">{selectedSlip.userName}</p>
                </div>
                <div className="text-center space-y-1 pt-2 border-t border-slate-50">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Resource</p>
                  <p className="font-bold text-slate-700 text-sm leading-tight">{selectedSlip.title}</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-lg flex flex-col items-center justify-center space-y-2 border border-slate-100">
                  <QrCode className="h-24 w-24 text-slate-800" />
                  <span className="text-[8px] font-mono opacity-40">{selectedSlip.id.toUpperCase()}</span>
                </div>
                <p className="text-[9px] text-slate-400 text-center italic">Present this digital slip to the Librarian for verification.</p>
              </div>
            </div>
          ) : (
            <div className="hidden">
              <DialogTitle>Slip Details</DialogTitle>
              <DialogDescription>View slip information.</DialogDescription>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}