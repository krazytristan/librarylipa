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
  AlertCircle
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
        {/* Active Holds Section */}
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
                    <TableHead className="text-[9px] font-bold text-slate-400 pl-6 h-10 uppercase tracking-tight">Resource</TableHead>
                    <TableHead className="text-right text-[9px] font-bold text-slate-400 pr-6 h-10 uppercase tracking-tight">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reservations.map((res: any) => (
                    <TableRow key={res.id} className="hover:bg-blue-50 border-slate-50 transition-colors bg-white">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-secondary text-sm line-clamp-1">{res.title}</span>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                            <Clock className="h-3 w-3" />
                            Requested: {res.reservationDate}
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

        {/* Active Loans Section */}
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
                    <TableHead className="text-[9px] font-bold text-slate-400 pl-6 h-10 uppercase tracking-tight">Resource</TableHead>
                    <TableHead className="text-right text-[9px] font-bold text-slate-400 pr-6 h-10 uppercase tracking-tight">Action</TableHead>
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

      {/* Institutional Slip Dialog */}
      <Dialog open={isSlipOpen} onOpenChange={setIsSlipOpen}>
        <DialogContent className="max-w-[360px] p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          {selectedSlip ? (
            <div className="bg-white">
              <div className="bg-primary p-10 text-white text-center space-y-2">
                <div className="h-14 w-14 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Library className="h-7 w-7 text-accent" />
                </div>
                <DialogTitle className="font-bold text-xl text-white tracking-tight">Institutional slip</DialogTitle>
                <DialogDescription className="text-[10px] font-bold tracking-widest opacity-70 text-white uppercase">
                  {selectedSlip.slipType === 'hold' ? 'Hold verification' : 'Loan confirmation'}
                </DialogDescription>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="text-center space-y-1">
                    <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Member name</p>
                    <p className="font-bold text-secondary text-base">{selectedSlip.userName}</p>
                  </div>
                  <div className="text-center space-y-1 pt-4 border-t border-slate-50">
                    <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Target resource</p>
                    <p className="font-bold text-slate-700 text-sm leading-tight px-4">{selectedSlip.title}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl flex flex-col items-center justify-center space-y-3 border border-slate-100 shadow-inner">
                  <QrCode className="h-28 w-28 text-slate-800" />
                  <span className="text-[9px] font-mono font-bold text-slate-400 tracking-widest">{selectedSlip.id.substring(0, 12).toUpperCase()}</span>
                </div>

                <div className="bg-emerald-50 p-4 rounded-xl flex items-center gap-3 border border-emerald-100">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-700 tracking-tight">Institutional node sync active</span>
                </div>

                <p className="text-[10px] text-slate-400 text-center font-medium leading-relaxed italic px-2">
                  Present this digital slip at the Lipa main circulation desk to finalize transaction.
                </p>
                
                <Button 
                  className="w-full h-12 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all"
                  onClick={() => setIsSlipOpen(false)}
                >
                  Close verification
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-20 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary/20" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
