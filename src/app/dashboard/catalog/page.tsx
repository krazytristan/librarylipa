'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, BookOpen, ExternalLink, Loader2, CalendarDays, BookMarked, Clock, Lock } from "lucide-react";
import Image from "next/image";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, setDoc, updateDoc, serverTimestamp, addDoc, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function CatalogExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState<string | null>(null);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [reserveDialogOpen, setReserveDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [reservationDate, setReservationDate] = useState(new Date().toISOString().split('T')[0]);
  const [reservationTime, setReservationTime] = useState("10:00");
  const [isReserving, setIsReserving] = useState(false);

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const catalogQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "catalog"), orderBy("title", "asc"));
  }, [db]);

  const { data: catalog, loading } = useCollection<any>(catalogQuery);

  // Fetch user's current holdings to prevent double-reservation
  const userReservationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "reservations"));
  }, [db, user]);

  const userLoansQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "borrowed"));
  }, [db, user]);

  const { data: userReservations } = useCollection<any>(userReservationsQuery);
  const { data: userLoans } = useCollection<any>(userLoansQuery);

  const filteredCatalog = catalog?.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.isbn?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeType ? item.type === activeType : true;
    return matchesSearch && matchesType;
  }) || [];

  const resourceTypes = ["book", "periodical", "academic paper"];

  const handleOpenReserve = (book: any) => {
    setSelectedBook(book);
    setReserveDialogOpen(true);
  };

  const handleConfirmReservation = async () => {
    if (!db || !user || !selectedBook) return;
    setIsReserving(true);

    const reservationId = `${user.uid}_${selectedBook.id}`;
    const reservationData = {
      bookId: selectedBook.id,
      title: selectedBook.title,
      userId: user.uid,
      userName: user.displayName || "Student",
      userEmail: user.email,
      reservationDate: reservationDate,
      requestedPickupTime: reservationTime,
      queuePosition: 1,
      createdAt: serverTimestamp(),
      imageUrl: selectedBook.imageUrl || ""
    };

    const userResRef = doc(db, "users", user.uid, "reservations", reservationId);
    const centralHoldRef = doc(db, "holds", reservationId);
    const bookRef = doc(db, "catalog", selectedBook.id);

    try {
      await setDoc(userResRef, reservationData);
      await setDoc(centralHoldRef, reservationData);
      
      await updateDoc(bookRef, { 
        status: selectedBook.quantity <= 1 ? 'reserved' : 'available',
        quantity: increment(-1)
      });

      await addDoc(collection(db, "notifications"), {
        recipientId: 'staff',
        title: "New Resource Hold",
        message: `${user.displayName || 'A student'} has requested a hold for "${selectedBook.title}".`,
        type: "reservation",
        createdAt: serverTimestamp(),
        read: false
      });

      toast({
        title: "Resource Reserved",
        description: `Your request for ${selectedBook.title} on ${reservationDate} at ${reservationTime} has been logged.`
      });
      setReserveDialogOpen(false);
    } catch (err) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ 
        path: `catalog/${selectedBook.id}`, 
        operation: 'update',
        requestResourceData: { status: 'reserved' }
      }));
    } finally {
      setIsReserving(false);
    }
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
        <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
        <h2 className="text-2xl font-bold text-primary tracking-tight">Student Only Access</h2>
        <p className="text-slate-400 text-sm font-medium">The Global Catalog Explorer is intended for student research and resource discovery. Please use the Inventory Control dashboard for catalog management.</p>
        <div className="mt-6 flex gap-4">
          <Button asChild variant="outline" className="rounded-lg h-11 px-6 font-bold uppercase text-[10px] tracking-widest border-primary text-primary hover:bg-primary hover:text-white">
            <a href="/dashboard/admin/inventory">Inventory Control</a>
          </Button>
          <Button asChild className="rounded-lg h-11 px-6 font-bold uppercase text-[10px] tracking-widest bg-primary">
            <a href="/dashboard/admin">Admin Overview</a>
          </Button>
        </div>
      </div>
    );
  }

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
            className="pl-10 h-12 bg-white border-none shadow-sm rounded-lg"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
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

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-lg bg-white">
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
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-center">Qty</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Status</TableHead>
                  <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Request</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCatalog.map((item) => {
                  const isAvailable = (item.quantity > 0);
                  const hasReservation = userReservations?.some(res => res.bookId === item.id);
                  const hasLoan = userLoans?.some(loan => loan.bookId === item.id);
                  const alreadyInPossession = hasReservation || hasLoan;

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
                      <TableCell className="text-center font-bold text-slate-500 text-xs">
                        {item.quantity || 0}
                      </TableCell>
                      <TableCell>
                        <Badge variant={isAvailable ? "default" : "secondary"} className={`text-[8px] font-bold tracking-widest uppercase border-none px-3 ${isAvailable ? 'bg-green-600' : 'bg-amber-500'}`}>
                          {item.quantity <= 0 ? "Out of Stock" : item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button 
                          size="sm"
                          className="font-bold text-[9px] h-8 px-4 rounded-lg shadow-sm"
                          disabled={!isAvailable || alreadyInPossession}
                          onClick={() => handleOpenReserve(item)}
                        >
                          {alreadyInPossession ? (hasLoan ? "BORROWED" : "ALREADY HELD") : (isAvailable ? "RESERVE" : "WAITLIST")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-md rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-primary font-bold">Schedule Reservation</DialogTitle>
            <DialogDescription className="text-xs font-medium">Specify your planned pickup date and time for verification.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pickup Date</label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  type="date" 
                  className="pl-10 h-12 bg-slate-50 border-none rounded-lg"
                  value={reservationDate}
                  onChange={(e) => setReservationDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pickup Time</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  type="time" 
                  className="pl-10 h-12 bg-slate-50 border-none rounded-lg"
                  value={reservationTime}
                  onChange={(e) => setReservationTime(e.target.value)}
                />
              </div>
            </div>
            {selectedBook && (
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 flex items-center gap-3">
                <div className="relative h-12 w-8 shrink-0 rounded overflow-hidden">
                  <Image src={selectedBook.imageUrl || defaultBookCover} alt={selectedBook.title} fill className="object-cover" />
                </div>
                <div>
                  <p className="text-xs font-bold text-primary truncate max-w-[200px]">{selectedBook.title}</p>
                  <p className="text-[10px] font-medium text-slate-500">{selectedBook.author}</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              className="w-full h-12 font-bold uppercase tracking-widest text-[11px] bg-primary rounded-lg"
              onClick={handleConfirmReservation}
              disabled={isReserving}
            >
              {isReserving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Hold Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
