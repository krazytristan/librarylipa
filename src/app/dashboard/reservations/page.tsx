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
  DialogDescription,
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  CalendarCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  RotateCcw, 
  MapPin, 
  ShieldCheck,
  FileText,
  Printer,
  QrCode,
  User,
  BookOpen,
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
      // 1. Restore catalog status and quantity atomically
      await updateDoc(doc(db, "catalog", bookId), { 
        status: 'available',
        quantity: increment(1)
      });

      // 2. Clear hold records centrally and per-user
      await deleteDoc(doc(db, "users", user.uid, "reservations", resId));
      await deleteDoc(doc(db, "holds", resId));
      
      toast({ title: "Hold Cancelled", description: "Resource has been released back to the catalog." });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Could not cancel hold." });
    }
  };

  const openSlip = (item: any, type: 'hold' | 'loan') => {
    setSelectedSlip({ ...item, slipType: type });
    setIsSlipOpen(true);
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6 font-sans">
        <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
        <h2 className="text-2xl font-bold text-primary tracking-tight">Student Only Access</h2>
        <p className="text-slate-400 text-sm font-medium">Personal circulation monitoring is intended for students. Please use the Circulation Control dashboard for management.</p>
        <div className="mt-6 flex gap-4">
          <Button asChild variant="outline" className="rounded-lg h-11 px-6 font-bold uppercase text-[10px] tracking-widest border-primary text-primary hover:bg-primary hover:text-white">
            <a href="/dashboard/admin/circulation">Circulation Control</a>
          </Button>
          <Button asChild className="rounded-lg h-11 px-6 font-bold uppercase text-[10px] tracking-widest bg-primary">
            <a href="/dashboard/admin">Admin Overview</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 font-sans animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Circulation & Holds</h1>
          <p className="text-muted-foreground font-medium text-sm">Monitor your active student loans and pending resource holds.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-md text-white shadow-lg">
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
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Hold ID: {res.id.split('_').pop()?.toUpperCase()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-[10px] text-slate-600">{res.reservationDate}</span>
                          <Badge variant="secondary" className="font-bold text-[8px] mt-1 bg-slate-100 rounded-sm">{res.requestedPickupTime || "Anytime"}</Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => openSlip(res, 'hold')}
                            className="font-bold text-[9px] uppercase tracking-widest border-primary text-primary h-8 rounded-lg"
                          >
                            VIEW SLIP
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleCancelHold(res.id, res.bookId)} 
                            className="text-destructive font-bold text-[9px] uppercase tracking-widest h-8 rounded-lg"
                          >
                            CANCEL
                          </Button>
                        </div>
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

        <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent rounded-md text-secondary shadow-lg">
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
                    <TableHead className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 text-center">Due Date</TableHead>
                    <TableHead className="text-right font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400 pr-6">Records</TableHead>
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
                      <TableCell className="text-center">
                        <Badge variant="outline" className="font-bold font-mono text-[10px] text-slate-600 rounded-sm">
                          {item.dueDate}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openSlip(item, 'loan')}
                          className="font-bold text-[9px] uppercase tracking-widest border-slate-200 text-slate-500 h-8 rounded-lg"
                        >
                          RECEIPT
                        </Button>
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
        <Card className="lg:col-span-2 border-none shadow-xl bg-white rounded-lg overflow-hidden p-8">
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

        <Card className="border-none shadow-xl bg-primary text-white rounded-lg p-8 relative overflow-hidden">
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

      {/* Institutional Slip Dialog */}
      <Dialog open={isSlipOpen} onOpenChange={setIsSlipOpen}>
        <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none rounded-lg shadow-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>Institutional Borrow Slip</DialogTitle>
            <DialogDescription>Verification details for your academic resource hold or loan.</DialogDescription>
          </DialogHeader>
          {selectedSlip && (
            <div className="bg-white font-sans">
              <div className="bg-primary p-6 text-white text-center space-y-2">
                <div className="bg-white/10 h-12 w-12 rounded-lg mx-auto flex items-center justify-center border border-white/20">
                  <Library className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg tracking-tight">AMA Lipa Library</h3>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                    {selectedSlip.slipType === 'hold' ? 'Resource Borrow Slip' : 'Loan Confirmation Receipt'}
                  </p>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Student Identity</p>
                      <p className="font-bold text-primary">{selectedSlip.userName}</p>
                      <p className="text-[9px] font-mono text-slate-400">{selectedSlip.userEmail}</p>
                    </div>
                    <div className="h-10 w-10 bg-slate-50 rounded-md flex items-center justify-center border border-slate-100">
                      <User className="h-5 w-5 text-slate-300" />
                    </div>
                  </div>

                  <div className="space-y-0.5 pt-2 border-t border-slate-50">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Academic Resource</p>
                    <p className="font-bold text-slate-800 leading-tight">{selectedSlip.title}</p>
                    <p className="text-[9px] font-mono text-slate-400 mt-1 uppercase">Institutional ID: {selectedSlip.id.split('_').pop()?.substring(0, 10)}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        {selectedSlip.slipType === 'hold' ? 'Scheduled Pickup' : 'Maturity Date'}
                      </p>
                      <p className="font-bold text-slate-700">
                        {selectedSlip.slipType === 'hold' ? selectedSlip.reservationDate : selectedSlip.dueDate}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Time Schedule</p>
                      <p className="font-bold text-slate-700">{selectedSlip.requestedPickupTime || "Anytime"}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-6">
                  <div className="bg-slate-50 p-6 rounded-lg flex flex-col items-center justify-center space-y-4 border border-slate-100">
                    <QrCode className="h-28 w-28 text-slate-800" />
                    <div className="text-center space-y-1">
                       <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">Verification Signature</p>
                       <span className="text-[8px] font-mono text-primary break-all opacity-60">
                         {selectedSlip.id.toUpperCase()}
                       </span>
                    </div>
                  </div>
                </div>

                <div className="text-center space-y-3">
                  <p className="text-[9px] text-slate-400 font-medium leading-relaxed italic">
                    "Present this digital slip to the Librarian at the Main Circulation Desk for verification and material collection."
                  </p>
                  <Button className="w-full h-12 gap-2 font-bold text-[10px] uppercase tracking-widest bg-primary rounded-lg shadow-lg shadow-primary/20">
                    <Printer className="h-3.5 w-3.5" /> Print Physical Copy
                  </Button>
                </div>
              </div>

              <div className="bg-slate-50 p-4 border-t border-slate-100 text-center">
                <div className="flex items-center justify-center gap-2">
                   <ShieldCheck className="h-3 w-3 text-green-600" />
                   <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Verified Institutional Record</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HoldRule({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex flex-col gap-4 p-6 bg-slate-50/50 rounded-lg border border-slate-100 hover:border-primary/10 transition-all group">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-white rounded-md shadow-sm group-hover:scale-110 transition-transform">{icon}</div>
        <h3 className="font-bold text-xs text-primary uppercase tracking-widest">{title}</h3>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">
        {desc}
      </p>
    </div>
  );
}