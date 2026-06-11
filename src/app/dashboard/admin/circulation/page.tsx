'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ClipboardCheck, 
  Clock, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  Lock,
  ArrowRight,
  BookOpen,
  CalendarDays,
  X,
  RefreshCcw,
  RotateCcw,
  History as HistoryIcon
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, doc, deleteDoc, updateDoc, setDoc, serverTimestamp, addDoc, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function CirculationManagement() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("holds");

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const holdsQuery = useMemo(() => (db ? query(collection(db, "holds")) : null), [db]);
  const loansQuery = useMemo(() => (db ? query(collection(db, "circulation")) : null), [db]);

  const { data: holds, loading: holdsLoading } = useCollection<any>(holdsQuery);
  const { data: loans, loading: loansLoading } = useCollection<any>(loansQuery);

  const handleApproveHold = async (hold: any) => {
    if (!db) return;
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 14-day loan policy

    const loanData = {
      ...hold,
      borrowedDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      status: 'borrowed',
      approvedAt: serverTimestamp()
    };

    try {
      // 1. Convert hold to loan
      await setDoc(doc(db, "circulation", hold.id), loanData);
      await setDoc(doc(db, "users", hold.userId, "borrowed", hold.id), loanData);
      
      // 2. Clean up hold records
      await deleteDoc(doc(db, "holds", hold.id));
      await deleteDoc(doc(db, "users", hold.userId, "reservations", hold.id));
      
      // 3. Update Catalog Status (Quantity was already decremented at reservation)
      await updateDoc(doc(db, "catalog", hold.bookId), { status: 'borrowed' });

      // 4. Notify Student of Approval
      await addDoc(collection(db, "notifications"), {
        recipientId: hold.userId,
        title: "Loan Approved",
        message: `Your hold for "${hold.title}" has been approved. You can pick it up at the circulation desk. Due: ${loanData.dueDate}`,
        type: "approval",
        createdAt: serverTimestamp(),
        read: false
      });

      toast({ title: "Loan Approved", description: `Circulation started for ${hold.userName}.` });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Authorization failure during approval." });
    }
  };

  const handleDisapproveHold = async (hold: any) => {
    if (!db) return;

    try {
      await deleteDoc(doc(db, "holds", hold.id));
      await deleteDoc(doc(db, "users", hold.userId, "reservations", hold.id));
      
      // Restore catalog status and quantity
      await updateDoc(doc(db, "catalog", hold.bookId), { 
        status: 'available',
        quantity: increment(1)
      });

      // Notify Student of Disapproval
      await addDoc(collection(db, "notifications"), {
        recipientId: hold.userId,
        title: "Hold Request Status",
        message: `Unfortunately, your hold request for "${hold.title}" could not be processed at this time.`,
        type: "system",
        createdAt: serverTimestamp(),
        read: false
      });

      toast({ 
        variant: "destructive", 
        title: "Hold Disapproved", 
        description: `Request for ${hold.title} has been rejected and item released.` 
      });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to process disapproval." });
    }
  };

  const handleReturn = async (loan: any) => {
    if (!db) return;

    try {
      const historyData = {
        bookId: loan.bookId,
        title: loan.title,
        userId: loan.userId,
        userName: loan.userName,
        borrowedDate: loan.borrowedDate,
        returnedDate: new Date().toISOString(),
        imageUrl: loan.imageUrl || ""
      };

      // 1. Archive Records
      await addDoc(collection(db, "history"), historyData);
      await addDoc(collection(db, "users", loan.userId, "history"), historyData);
      
      // 2. Clear Active Records
      await deleteDoc(doc(db, "circulation", loan.id));
      await deleteDoc(doc(db, "users", loan.userId, "borrowed", loan.id));
      
      // 3. Reset Catalog Status and Increment Quantity
      await updateDoc(doc(db, "catalog", loan.bookId), { 
        status: 'available',
        quantity: increment(1)
      });

      // 4. Notify Student of Return
      await addDoc(collection(db, "notifications"), {
        recipientId: loan.userId,
        title: "Item Returned Successfully",
        message: `Thank you for returning "${loan.title}". Your record has been cleared.`,
        type: "return",
        createdAt: serverTimestamp(),
        read: false
      });

      toast({ 
        title: "Return Verified", 
        description: "Resource has been archived and returned to the stacks." 
      });
    } catch (err) {
      toast({ 
        variant: "destructive", 
        title: "Return Error", 
        description: "Failed to archive and sync return." 
      });
    }
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email === 'admin@ama.edu.ph';
  if (!isStaff) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6 font-sans">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-primary">Access Denied</h2>
      <p className="text-slate-400 text-sm font-medium">Circulation control is restricted to staff.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Circulation Management</h1>
          <p className="text-muted-foreground font-medium text-sm">Verify student holds and manage the flow of institutional materials.</p>
        </div>
      </div>

      <Tabs defaultValue="holds" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full md:w-[450px] grid-cols-2 mb-8 h-12 bg-slate-100 p-1.5 rounded-lg">
          <TabsTrigger value="holds" className="font-bold text-[10px] uppercase tracking-widest rounded-md data-[state=active]:shadow-sm">
            Active Holds ({holds?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="loans" className="font-bold text-[10px] uppercase tracking-widest rounded-md data-[state=active]:shadow-sm">
            Live Loans ({loans?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="holds">
          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-lg overflow-hidden bg-white">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-5">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> Pending Verification Queue
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/30">
                  <TableRow>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Student Information</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest">Requested Resource</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest text-center">Scheduled Pickup</TableHead>
                    <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Decision</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holdsLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" /></TableCell></TableRow>
                  ) : holds?.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-12 text-slate-300 font-bold uppercase text-[10px] tracking-widest italic">No pending holds.</TableCell></TableRow>
                  ) : holds?.map((hold) => (
                    <TableRow key={hold.id} className="hover:bg-slate-50/50 border-slate-50">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-primary">{hold.userName}</span>
                          <span className="text-[10px] font-mono text-slate-400">{hold.userEmail}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700">{hold.title}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Hold ID: {hold.id.split('_').pop()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                         <div className="flex flex-col items-center">
                            <Badge variant="outline" className="font-bold text-[10px] text-slate-600 border-slate-200">{hold.reservationDate}</Badge>
                            <span className="text-[10px] font-bold text-primary mt-1">{hold.requestedPickupTime || "No time"}</span>
                         </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleDisapproveHold(hold)} 
                            className="gap-2 font-bold text-[10px] uppercase tracking-widest h-9 border-destructive text-destructive hover:bg-destructive hover:text-white rounded-lg transition-all"
                          >
                            <XCircle className="h-3 w-3" /> Disapprove
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveHold(hold)} 
                            className="gap-2 font-bold text-[10px] uppercase tracking-widest h-9 bg-green-600 hover:bg-green-700 rounded-lg shadow-sm transition-all"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Approve
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="loans">
          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-lg overflow-hidden bg-white">
             <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-5">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Active Institutional Loans
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <Table>
                <TableHeader className="bg-slate-50/30">
                  <TableRow>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Student</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest">Resource</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest text-center">Due Date</TableHead>
                    <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Processing</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                   {loansLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" /></TableCell></TableRow>
                  ) : loans?.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-12 text-slate-300 font-bold uppercase text-[10px] tracking-widest italic">No active loans.</TableCell></TableRow>
                  ) : loans?.map((loan) => (
                    <TableRow key={loan.id} className="hover:bg-slate-50/50 border-slate-50">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-primary">{loan.userName}</span>
                          <span className="text-[10px] font-mono text-slate-400">{loan.userEmail}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-slate-700">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-primary/40" />
                          <span>{loan.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={`font-mono text-[10px] font-bold border-slate-200 ${new Date(loan.dueDate) < new Date() ? 'text-destructive' : 'text-slate-600'}`}>
                          {loan.dueDate}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleReturn(loan)} 
                          className="gap-2 font-bold text-[10px] uppercase tracking-widest h-9 border-primary text-primary hover:bg-primary hover:text-white rounded-lg transition-all"
                        >
                          <RotateCcw className="h-3 w-3" /> Mark Returned
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
