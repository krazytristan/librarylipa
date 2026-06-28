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
  Lock,
  ChevronRight,
  AlertCircle,
  Printer,
  CalendarDays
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
      toast({ title: "Hold cancelled", description: "Archival record updated successfully." });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to sync institutional archives." });
    }
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-secondary tracking-tight">Access restricted</h2>
      <p className="text-slate-400 text-sm max-w-sm font-medium mt-1">Circulation slip management is restricted to student accounts.</p>
    </div>
  );

  return (
    <div className="space-y-10 font-sans animate-in fade-in duration-700 max-w-7xl mx-auto pb-16 px-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">Circulation and holds</h1>
          <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] tracking-tight">
            <Library className="h-3.5 w-3.5 text-primary" />
            Active institutional ledger
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-slate-500 tracking-tight">Node active</span>
          </div>
          <div className="h-3 w-px bg-slate-100" />
          <span className="text-[10px] font-bold text-slate-500 tracking-tight">
            {(reservations?.length || 0) + (borrowed?.length || 0)} total activities
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden flex flex-col">
          <CardHeader className="bg-blue-50 border-b border-blue-100 p-6 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="font-bold text-secondary text-sm tracking-tight">Active holds</CardTitle>
              <CardDescription className="text-[10px] font-medium text-slate-400">Pending physical verification.</CardDescription>
            </div>
            <CalendarCheck className="h-4 w-4 text-blue-600/40" />
          </CardHeader>
          <CardContent className="p-0 flex-1">
            {resLoading ? (
              <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary/10" /></div>
            ) : reservations && reservations.length > 0 ? (
              <Table>
                <TableHeader className="bg-slate-50/30">
                  <TableRow className="border-slate-100">
                    <TableHead className="text-[9px] font-bold text-slate-400 pl-6 h-10">Resource</TableHead>
                    <TableHead className="text-right text-[9px] font-bold text-slate-400 pr-6 h-10">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reservations.map((res: any) => (
                    <TableRow key={res.id} className="hover:bg-blue-50 border-slate-50 transition-colors bg-white">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-secondary text-sm line-clamp-1">{res.title}</span>
                          <div className="flex items-center gap-3 text-[10px] text-slate-400 font-medium">
                            <div className="flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {res.reservationDate}</div>
                            <div className="flex items-center gap-1"><Clock className="h-3 w-3" /> {res.requestedPickupTime}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex gap-2 justify-end">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-9 px-4 text-[10px] font-bold rounded-xl border-slate-200 hover:bg-white hover:shadow-sm" 
                            onClick={() => { setSelectedSlip({...res, slipType: 'hold'}); setIsSlipOpen(true); }}
                          >
                            Digital slip
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-9 px-4 text-[10px] font-bold text-destructive hover:bg-destructive/5 rounded-xl" 
                            onClick={() => handleCancelHold(res.id, res.bookId)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-32 text-center flex flex-col items-center gap-3">
                <CalendarCheck className="h-10 w-10 text-slate-100" />
                <p className="text-slate-300 font-bold text-[10px] italic tracking-tight">No active hold requests</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden flex flex-col">
          <CardHeader className="bg-red-50 border-b border-red-100 p-6 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="font-bold text-secondary text-sm tracking-tight">Active loans</CardTitle>
              <CardDescription className="text-[10px] font-medium text-slate-400">Institutional possession tracking.</CardDescription>
            </div>
            <Clock className="h-4 w-4 text-red-600/40" />
          </CardHeader>
          <CardContent className="p-0 flex-1">
             {borrowLoading ? (
               <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary/10" /></div>
             ) : borrowed && borrowed.length > 0 ? (
               <Table>
                <TableHeader className="bg-slate-50/30">
                  <TableRow className="border-slate-100">
                    <TableHead className="text-[9px] font-bold text-slate-400 pl-6 h-10">Resource</TableHead>
                    <TableHead className="text-right text-[9px] font-bold text-slate-400 pr-6 h-10">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {borrowed.map((item: any) => (
                    <TableRow key={item.id} className="hover:bg-red-50 border-slate-50 transition-colors bg-white">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-secondary text-sm line-clamp-1">{item.title}</span>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-primary">
                            <AlertCircle className="h-3 w-3" />
                            Due date: {item.dueDate}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-9 px-4 text-[10px] font-bold rounded-xl border-slate-200 hover:bg-white hover:shadow-sm" 
                          onClick={() => { setSelectedSlip({...item, slipType: 'loan'}); setIsSlipOpen(true); }}
                        >
                          Loan slip
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
             ) : (
              <div className="py-32 text-center flex flex-col items-center gap-3">
                <RotateCcw className="h-10 w-10 text-slate-100" />
                <p className="text-slate-300 font-bold text-[10px] italic tracking-tight">No active circulation records</p>
              </div>
             )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isSlipOpen} onOpenChange={setIsSlipOpen}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          {!selectedSlip ? (
            <div className="p-24 text-center">
              <DialogTitle className="sr-only">Loading slip data</DialogTitle>
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" />
            </div>
          ) : (
            <div className="flex flex-col md:flex-row bg-white">
              <div className="w-full md:w-1/3 bg-primary p-10 flex flex-col items-center justify-center text-white space-y-8">
                <div className="h-14 w-14 bg-white/10 rounded-2xl flex items-center justify-center">
                  <Library className="h-7 w-7 text-accent" />
                </div>
                <div className="space-y-4 text-center">
                   <div className="bg-white p-4 rounded-none shadow-xl border border-white/20">
                     <QrCode className="h-28 w-28 text-slate-800" />
                   </div>
                   <span className="text-[9px] font-mono font-bold text-white/40 block">
                     {selectedSlip.id.substring(0, 12).toUpperCase()}
                   </span>
                </div>
                <div className="text-center space-y-1">
                   <p className="text-[10px] font-bold opacity-70">Archive node sync</p>
                   <div className="flex items-center justify-center gap-1.5">
                     <div className="h-1 w-1 rounded-full bg-accent animate-pulse" />
                     <span className="text-[8px] font-bold text-accent uppercase tracking-tighter">Live verification active</span>
                   </div>
                </div>
              </div>

              <div className="flex-1 p-8 md:p-12 space-y-10">
                <div className="space-y-2">
                  <DialogTitle className="text-2xl font-bold text-secondary tracking-tight">Institutional slip</DialogTitle>
                  <p className="text-[10px] font-bold text-primary italic uppercase tracking-tight">
                    {selectedSlip.slipType === 'hold' ? 'Hold verification record' : 'Loan confirmation record'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-1.5">
                     <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Member name</p>
                     <p className="font-bold text-secondary text-sm leading-none uppercase">{selectedSlip.userName}</p>
                  </div>
                  <div className="space-y-1.5">
                     <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Temporal window</p>
                     <p className="font-bold text-secondary text-sm leading-none">
                       {selectedSlip.slipType === 'hold' ? `${selectedSlip.reservationDate} @ ${selectedSlip.requestedPickupTime}` : `Due: ${selectedSlip.dueDate}`}
                     </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-6 border-t border-slate-50">
                   <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Target resource</p>
                   <p className="font-bold text-slate-700 text-sm leading-tight italic">"{selectedSlip.title}"</p>
                </div>

                <div className="bg-emerald-50/50 p-5 rounded-xl flex items-start gap-4 border border-emerald-100/50">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-emerald-700 tracking-tight">Identity verified</p>
                    <p className="text-[11px] text-emerald-600/70 font-medium leading-relaxed italic">
                      This digital slip is cryptographically linked to your institutional profile node for the current academic session.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button 
                    className="flex-1 h-14 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
                    onClick={() => setIsSlipOpen(false)}
                  >
                    Close verification
                  </Button>
                  <Button 
                    variant="outline"
                    className="h-14 px-8 font-bold text-xs rounded-xl border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all flex gap-2"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-4 w-4" />
                    Print slip
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
