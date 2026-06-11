'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, History as HistoryIcon, BookOpen, CalendarDays, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function LoanHistoryPage() {
  const { user } = useUser();
  const db = useFirestore();

  const historyQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "users", user.uid, "history"),
      orderBy("returnedDate", "desc")
    );
  }, [db, user]);

  const { data: history, loading } = useCollection<any>(historyQuery);

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Loan History</h1>
          <p className="text-muted-foreground font-medium text-sm">Review your past academic resource usage and returned items.</p>
        </div>
        <div className="p-3 bg-slate-100 rounded-2xl flex items-center gap-3">
           <HistoryIcon className="h-5 w-5 text-primary" />
           <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Archival Registry</span>
        </div>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 rounded-lg overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-5">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" /> Institutional Loan Archives
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>
          ) : history && history.length > 0 ? (
            <Table>
              <TableHeader className="bg-slate-50/30">
                <TableRow>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Resource</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Borrowed</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Returned</TableHead>
                  <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((record: any) => (
                  <TableRow key={record.id} className="hover:bg-slate-50/50 border-slate-50 transition-colors">
                    <TableCell className="pl-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative h-12 w-8 shrink-0 rounded overflow-hidden shadow-sm border border-slate-200">
                          <Image 
                            src={record.imageUrl || defaultBookCover} 
                            alt={record.title} 
                            fill 
                            className="object-cover"
                            data-ai-hint="book cover"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-primary text-sm">{record.title}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Book ID: {record.bookId}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-slate-600">
                        <CalendarDays className="h-3 w-3 text-slate-300" />
                        <span className="font-mono text-xs">{record.borrowedDate}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-primary font-bold">
                        <RotateCcw className="h-3 w-3 text-primary/40" />
                        <span className="font-mono text-xs">{new Date(record.returnedDate).toLocaleDateString()}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <span className="text-[9px] font-bold uppercase tracking-widest px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-100">
                        Completed
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-24 text-center">
               <HistoryIcon className="h-12 w-12 text-slate-200 mx-auto mb-4" />
               <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] italic">No historical records found.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
