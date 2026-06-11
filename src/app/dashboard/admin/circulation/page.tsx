'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Clock, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  Lock,
  RotateCcw
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, doc, deleteDoc, setDoc, serverTimestamp, addDoc, updateDoc, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function CirculationManagement() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const holdsQuery = useMemo(() => db ? query(collection(db, "holds")) : null, [db]);
  const loansQuery = useMemo(() => db ? query(collection(db, "circulation")) : null, [db]);

  const { data: holds, loading: holdsLoading } = useCollection<any>(holdsQuery);
  const { data: loans, loading: loansLoading } = useCollection<any>(loansQuery);

  const handleApproveHold = async (hold: any) => {
    if (!db) return;
    const dueDate = new Date(); dueDate.setDate(dueDate.getDate() + 14);
    const loanData = { ...hold, borrowedDate: new Date().toISOString().split('T')[0], dueDate: dueDate.toISOString().split('T')[0], status: 'borrowed', approvedAt: serverTimestamp() };
    setDoc(doc(db, "circulation", hold.id), loanData);
    setDoc(doc(db, "users", hold.userId, "borrowed", hold.id), loanData);
    deleteDoc(doc(db, "holds", hold.id));
    deleteDoc(doc(db, "users", hold.userId, "reservations", hold.id));
    addDoc(collection(db, "notifications"), { recipientId: hold.userId, title: "Loan Approved", message: `Your request for "${hold.title}" is ready.`, type: "approval", createdAt: serverTimestamp(), read: false });
    toast({ title: "Approved" });
  };

  const handleDisapproveHold = async (hold: any) => {
    if (!db) return;
    updateDoc(doc(db, "catalog", hold.bookId), { status: 'available', quantity: increment(1) });
    deleteDoc(doc(db, "holds", hold.id));
    deleteDoc(doc(db, "users", hold.userId, "reservations", hold.id));
    toast({ variant: "destructive", title: "Disapproved" });
  };

  const handleReturn = async (loan: any) => {
    if (!db) return;
    const historyData = { ...loan, returnedDate: new Date().toISOString() };
    addDoc(collection(db, "history"), historyData);
    addDoc(collection(db, "users", loan.userId, "history"), historyData);
    updateDoc(doc(db, "catalog", loan.bookId), { status: 'available', quantity: increment(1) });
    deleteDoc(doc(db, "circulation", loan.id));
    deleteDoc(doc(db, "users", loan.userId, "borrowed", loan.id));
    toast({ title: "Returned" });
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="animate-spin h-8 w-8 opacity-20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isStaff) return <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6"><Lock className="h-12 w-12 text-primary opacity-20 mb-4" /><h2 className="text-2xl font-bold text-primary">Access Denied</h2></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-bold text-primary tracking-tight">Circulation Management</h1><p className="text-muted-foreground font-medium text-xs">Verify holds and manage active loans.</p></div>

      <Tabs defaultValue="holds" className="w-full">
        <TabsList className="grid w-full md:w-[400px] grid-cols-2 mb-8 h-12 bg-slate-100 p-1 rounded-lg"><TabsTrigger value="holds" className="font-bold text-[10px] uppercase">Pending ({holds?.length || 0})</TabsTrigger><TabsTrigger value="loans" className="font-bold text-[10px] uppercase">Loans ({loans?.length || 0})</TabsTrigger></TabsList>

        <TabsContent value="holds">
          <Card className="border-none shadow-sm rounded-lg overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/30"><TableRow><TableHead className="font-bold text-[10px] uppercase pl-6">Student</TableHead><TableHead className="font-bold text-[10px] uppercase">Resource</TableHead><TableHead className="text-right pr-6 font-bold text-[10px] uppercase">Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {holdsLoading ? <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="animate-spin h-6 w-6 mx-auto opacity-10" /></TableCell></TableRow> : holds?.map(hold => (
                    <TableRow key={hold.id} className="hover:bg-slate-50/50">
                      <TableCell className="pl-6"><div className="flex flex-col"><span className="font-bold text-sm">{hold.userName}</span><span className="text-[10px] text-slate-400">{hold.userEmail}</span></div></TableCell>
                      <TableCell><span className="text-sm font-medium">{hold.title}</span></TableCell>
                      <TableCell className="text-right pr-6"><div className="flex gap-2 justify-end"><Button size="sm" variant="ghost" className="text-destructive h-8 text-[9px] uppercase font-bold" onClick={() => handleDisapproveHold(hold)}>Reject</Button><Button size="sm" className="bg-primary h-8 text-[9px] uppercase font-bold" onClick={() => handleApproveHold(hold)}>Approve</Button></div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="loans">
          <Card className="border-none shadow-sm rounded-lg overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/30"><TableRow><TableHead className="font-bold text-[10px] uppercase pl-6">Student</TableHead><TableHead className="font-bold text-[10px] uppercase">Due Date</TableHead><TableHead className="text-right pr-6 font-bold text-[10px] uppercase">Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loansLoading ? <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="animate-spin h-6 w-6 mx-auto opacity-10" /></TableCell></TableRow> : loans?.map(loan => (
                    <TableRow key={loan.id} className="hover:bg-slate-50/50">
                      <TableCell className="pl-6"><div className="flex flex-col"><span className="font-bold text-sm">{loan.userName}</span><span className="text-[10px] text-slate-400">{loan.title}</span></div></TableCell>
                      <TableCell><Badge variant="outline" className="text-[9px] font-bold font-mono">{loan.dueDate}</Badge></TableCell>
                      <TableCell className="text-right pr-6"><Button variant="outline" size="sm" onClick={() => handleReturn(loan)} className="h-8 text-[9px] uppercase font-bold border-primary text-primary">Mark Returned</Button></TableCell>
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
