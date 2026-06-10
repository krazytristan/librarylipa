'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, BookOpen, ExternalLink, Loader2, CalendarDays, BookMarked } from "lucide-react";
import Image from "next/image";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, orderBy, doc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function CatalogExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState<string | null>(null);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const catalogQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "catalog"), orderBy("title", "asc"));
  }, [db]);

  const { data: catalog, loading } = useCollection<any>(catalogQuery);

  const filteredCatalog = catalog?.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.isbn?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeType ? item.type === activeType : true;
    return matchesSearch && matchesType;
  }) || [];

  const resourceTypes = ["book", "periodical", "academic paper"];

  const handleReserve = async (book: any) => {
    if (!db || !user) return;

    const reservationId = `${user.uid}_${book.id}`;
    const reservationData = {
      bookId: book.id,
      title: book.title,
      userId: user.uid,
      userName: user.displayName || "Student",
      userEmail: user.email,
      reservationDate: new Date().toISOString().split('T')[0],
      queuePosition: 1,
      createdAt: serverTimestamp(),
      imageUrl: book.imageUrl || ""
    };

    const userResRef = doc(db, "users", user.uid, "reservations", reservationId);
    const centralHoldRef = doc(db, "holds", reservationId);
    const bookRef = doc(db, "catalog", book.id);

    try {
      await setDoc(userResRef, reservationData);
      await setDoc(centralHoldRef, reservationData);
      await updateDoc(bookRef, { status: 'reserved' });

      toast({
        title: "Resource Reserved",
        description: `Your request for ${book.title} has been logged in the institutional queue.`
      });
    } catch (err) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ 
        path: `catalog/${book.id}`, 
        operation: 'update',
        requestResourceData: { status: 'reserved' }
      }));
    }
  };

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-8 font-sans animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Global Catalog Explorer</h1>
          <p className="text-muted-foreground font-medium text-sm">Search and discover institutional resources across the network.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by title, author, or ISBN..." 
            className="pl-10 h-12 bg-white border-none shadow-sm rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-12 gap-2 border-none shadow-sm bg-white rounded-xl">
            <Filter className="h-4 w-4" /> Filters
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge 
          variant={activeType === null ? "default" : "outline"} 
          className="cursor-pointer px-5 py-2 border-none shadow-sm font-bold uppercase tracking-widest text-[9px] rounded-lg"
          onClick={() => setActiveType(null)}
        >
          All Volumes
        </Badge>
        {resourceTypes.map(type => (
          <Badge 
            key={type}
            variant={activeType === type ? "default" : "outline"}
            className="capitalize cursor-pointer px-5 py-2 border-none shadow-sm font-bold uppercase tracking-widest text-[9px] rounded-lg"
            onClick={() => setActiveType(type)}
          >
            {type}s
          </Badge>
        ))}
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-2xl bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
            <BookMarked className="h-4 w-4" /> Institutional Holdings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50/30">
                <TableRow>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Visual</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Resource Details</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Type</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Status</TableHead>
                  <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Request</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCatalog.map((item) => {
                  const isAvailable = item.status === 'available';
                  return (
                    <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                      <TableCell className="pl-6 py-4">
                        <div className="relative h-14 w-10 rounded-md overflow-hidden bg-slate-100 shadow-sm border border-slate-200">
                          <Image 
                            src={item.imageUrl || defaultBookCover} 
                            alt={item.title} 
                            fill 
                            className="object-cover"
                            data-ai-hint="book cover"
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-primary text-sm leading-tight">{item.title}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">By {item.author}</span>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[9px] font-mono text-slate-300 font-bold">{item.callNumber || "NO-REF"}</span>
                             <span className="text-[9px] text-slate-300">•</span>
                             <span className="text-[9px] text-slate-400 font-bold uppercase">{item.location || "General Stacks"}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize text-[8px] font-bold tracking-widest bg-slate-100 text-slate-600 border-none px-3">
                          {item.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={isAvailable ? "default" : "secondary"} className={`text-[8px] font-bold tracking-widest uppercase border-none px-3 ${isAvailable ? 'bg-green-600' : 'bg-amber-500'}`}>
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button 
                          size="sm"
                          className="font-bold text-[9px] h-8 px-4 rounded-lg shadow-sm"
                          disabled={!isAvailable}
                          onClick={() => handleReserve(item)}
                        >
                          {isAvailable ? "RESERVE" : "WAITLIST"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredCatalog.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-24 text-center">
                      <BookOpen className="h-10 w-10 text-slate-200 mx-auto mb-4" />
                      <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">No matching institutional records found.</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}