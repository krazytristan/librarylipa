'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, History as HistoryIcon, Lock, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function LoanHistoryPage() {
  const { user } = useUser();
  const db = useFirestore();

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const historyQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "history"), orderBy("returnedDate", "desc")) : null), [db, user]);
  const { data: history, loading } = useCollection<any>(historyQuery);

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) return <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6"><Lock className="h-12 w-12 text-primary opacity-20 mb-4" /><h2 className="text-2xl font-bold text-primary">Student Only Access</h2></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Loan History</h1>
        <p className="text-muted-foreground font-medium text-xs">Review your past academic resource usage.</p>
      </div>

      <Card className="border-none shadow-sm rounded-lg overflow-hidden bg-white">
        <CardContent className="p-0">
          {loading ? <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin opacity-10" /></div> : history && history.length > 0 ? (
            <Table>
              <TableHeader className="bg-slate-50/30">
                <TableRow>
                  <TableHead className="text-[10px] font-bold uppercase pl-6">Resource</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase">Borrowed</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase">Returned</TableHead>
                  <TableHead className="text-right pr-6 text-[10px] font-bold uppercase">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((record: any) => (
                  <TableRow key={record.id} className="hover:bg-slate-50/50">
                    <TableCell className="pl-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative h-10 w-7 rounded overflow-hidden shadow-sm border border-slate-100">
                          <Image src={record.imageUrl || defaultBookCover} alt={record.title} fill className="object-cover" />
                        </div>
                        <span className="font-bold text-primary text-sm">{record.title}</span>
                      </div>
                    </TableCell>
                    <TableCell><span className="font-mono text-[10px] text-slate-500">{record.borrowedDate}</span></TableCell>
                    <TableCell><span className="font-mono text-[10px] text-primary font-bold">{new Date(record.returnedDate).toLocaleDateString()}</span></TableCell>
                    <TableCell className="text-right pr-6"><Badge variant="secondary" className="text-[8px] font-bold uppercase bg-green-50 text-green-700">Completed</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-24 text-center">
               <HistoryIcon className="h-10 w-10 text-slate-100 mx-auto mb-2" />
               <p className="text-slate-300 font-bold uppercase text-[9px] tracking-widest italic">No history.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
