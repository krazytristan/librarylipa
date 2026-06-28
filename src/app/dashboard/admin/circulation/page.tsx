'use client';

import { useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Clock, 
  Users, 
  Loader2,
  Lock,
  RotateCcw,
  CalendarCheck,
  Mail,
  BookOpen,
  CalendarDays
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, doc, deleteDoc, setDoc, serverTimestamp, addDoc, updateDoc, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function BorrowApprovalPage() {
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
    const loanData = { 
      ...hold, 
      borrowedDate: new Date().toISOString().split('T')[0], 
      dueDate: dueDate.toISOString().split('T')[0], 
      status: 'borrowed', 
      approvedAt: serverTimestamp() 
    };
    setDoc(doc(db, "circulation", hold.id), loanData);
    setDoc(doc(db, "users", hold.userId, "borrowed", hold.id), loanData);
    deleteDoc(doc(db, "holds", hold.id));
    deleteDoc(doc(db, "users", hold.userId, "reservations", hold.id));
    addDoc(collection(db, "notifications"), { 
      recipientId: hold.userId, 
      title: "Loan approved", 
      message: `Your hold for "${hold.title}" is ready for pickup. Intended window: ${hold.reservationDate} at ${hold.requestedPickupTime}.`, 
      type: "approval", 
      createdAt: serverTimestamp(), 
      read: false 
    });
    toast({ title: "Approved", description: "Borrow ledger updated." });
  };

  const handleDisapproveHold = async (hold: any) => {
    if (!db) return;
    updateDoc(doc(db, "catalog", hold.bookId), { status: 'available', quantity: increment(1) });
    deleteDoc(doc(db, "holds", hold.id));
    deleteDoc(doc(db, "users", hold.userId, "reservations", hold.id));
    toast({ variant: "destructive", title: "Disapproved", description: "Hold request cleared." });
  };

  const handleReturn = async (loan: any) => {
    if (!db) return;
    const historyData = { ...loan, returnedDate: new Date().toISOString() };
    addDoc(collection(db, "history"), historyData);
    addDoc(collection(db, "users", loan.userId, "history"), historyData);
    updateDoc(doc(db, "catalog", loan.bookId), { status: 'available', quantity: increment(1) });
    deleteDoc(doc(db, "circulation", loan.id));
    deleteDoc(doc(db, "users", loan.userId, "borrowed", loan.id));
    toast({ title: "Returned", description: "Resource synchronized to archives." });
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="animate-spin h-8 w-8 opacity-20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isStaff) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-secondary tracking-tight">Access restricted</h2>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-6xl mx-auto pb-16">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-secondary tracking-tight">Borrow approval</h1>
        <div className="flex items-center gap-2 text-slate-400 font-bold text-xs tracking-tight">
          <RotateCcw className="h-3.5 w-3.5 text-primary" />
          Real-time institutional logistics
        </div>
      </div>

      <Tabs defaultValue="holds" className="w-full">
        <TabsList className="grid w-full md:w-[500px] grid-cols-2 mb-8 h-12 bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="holds" className="font-bold text-xs rounded-lg">Pending holds ({holds?.length || 0})</TabsTrigger>
          <TabsTrigger value="loans" className="font-bold text-xs rounded-lg">Active loans ({loans?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="holds">
          <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
            <div className="p-0">
              {holdsLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
              ) : holds && holds.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {holds.map(hold => (
                    <div key={hold.id} className="flex flex-col md:flex-row md:items-center justify-between p-8 hover:bg-blue-50/40 transition-all gap-8 group">
                      <div className="flex items-center gap-8 min-w-0">
                        <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                          <Users className="h-6 w-6 text-blue-400" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="font-bold text-secondary text-base truncate">{hold.userName}</p>
                          <div className="flex flex-wrap items-center gap-4">
                            <span className="text-xs text-primary font-bold">Target: {hold.title}</span>
                            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                              <CalendarDays className="h-3.5 w-3.5 text-primary/40" />
                              Pickup: {hold.reservationDate} at {hold.requestedPickupTime}
                            </div>
                            <span className="text-xs text-slate-400 font-medium flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {hold.userEmail}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => handleDisapproveHold(hold)} className="h-11 px-8 text-xs font-bold text-destructive hover:bg-destructive/5 rounded-xl">Reject hold</Button>
                        <Button size="sm" onClick={() => handleApproveHold(hold)} className="h-11 px-8 text-xs font-bold rounded-xl shadow-lg shadow-primary/10">Approve for pickup</Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-32 text-center flex flex-col items-center gap-4">
                  <CalendarCheck className="h-12 w-12 text-slate-100" />
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-widest italic">No pending holds</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="loans">
          <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
            <div className="p-0">
              {loansLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
              ) : loans && loans.length > 0 ? (
                <div className="divide-y divide-slate-50">
                  {loans.map(loan => (
                    <div key={loan.id} className="flex flex-col md:flex-row md:items-center justify-between p-8 hover:bg-red-50/40 transition-all gap-8 group">
                      <div className="flex items-center gap-8 min-w-0">
                        <div className="h-12 w-12 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                          <BookOpen className="h-6 w-6 text-red-400" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="font-bold text-secondary text-base truncate">{loan.userName}</p>
                          <div className="flex flex-wrap items-center gap-4">
                            <span className="text-xs text-primary font-bold">Title: {loan.title}</span>
                            <span className="text-xs text-red-600 font-bold flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Due date: {loan.dueDate}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleReturn(loan)} className="h-11 px-8 text-xs font-bold border-slate-200 hover:bg-white hover:border-primary hover:text-primary rounded-xl transition-all">Mark as returned</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-32 text-center flex flex-col items-center gap-4">
                  <RotateCcw className="h-12 w-12 text-slate-100" />
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-widest italic">No active circulation</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
