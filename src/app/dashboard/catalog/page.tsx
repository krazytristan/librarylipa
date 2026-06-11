'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Search, 
  BookMarked, 
  Clock, 
  Lock, 
  CalendarDays, 
  Info, 
  ChevronRight, 
  Loader2,
  MapPin,
  Hash
} from "lucide-react";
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
      userName: profile?.displayName || user.displayName || "Student",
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

      // Notify Staff (Librarians/Admins)
      await addDoc(collection(db, "notifications"), {
        recipientId: 'staff',
        title: "New Hold Request",
        message: `${reservationData.userName} has requested a hold for "${selectedBook.title}". Check circulation queue.`,
        type: "reservation",
        createdAt: serverTimestamp(),
        read: false
      });

      toast({
        title: "Resource Reserved",
        description: `Your hold for ${selectedBook.title} has been logged for institutional processing.`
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
        <p className="text-slate-400 text-sm font-medium max-w-sm">The Catalog Explorer is restricted to students. Staff should use Inventory Control for management.</p>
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
    <div className="space-y-10 font-sans animate-in fade-in duration-700 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full mb-2">
            <BookMarked className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Institutional Catalog</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Resource Explorer</h1>
          <p className="text-slate-500 font-medium text-sm max-w-xl leading-relaxed">
            Search and discover academic resources across the AMA Lipa network.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Filter Console */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden sticky top-28">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                <Search className="h-4 w-4" /> Search Console
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Title / Author / ISBN</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                  <Input 
                    placeholder="Search holdings..." 
                    className="pl-10 h-11 bg-slate-50 border-none rounded-lg text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resource Category</label>
                <div className="flex flex-col gap-2">
                  <Badge 
                    variant={activeType === null ? "default" : "outline"} 
                    className="justify-between cursor-pointer h-10 px-4 border-none shadow-sm font-bold uppercase tracking-widest text-[9px] rounded-lg"
                    onClick={() => setActiveType(null)}
                  >
                    All Collections {activeType === null && <ChevronRight className="h-3 w-3" />}
                  </Badge>
                  {resourceTypes.map(type => (
                    <Badge 
                      key={type}
                      variant={activeType === type ? "default" : "outline"}
                      className="justify-between capitalize cursor-pointer h-10 px-4 border-none shadow-sm font-bold uppercase tracking-widest text-[9px] rounded-lg"
                      onClick={() => setActiveType(type)}
                    >
                      {type}s {activeType === type && <ChevronRight className="h-3 w-3" />}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex gap-3">
                <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">
                  Availability is updated in real-time as items circulate through the campus.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Holdings Table */}
        <div className="lg:col-span-9 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden min-h-[600px]">
            <CardContent className="p-0">
              {loading ? (
                <div className="flex justify-center items-center py-40">
                  <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
                </div>
              ) : filteredCatalog.length > 0 ? (
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-8">Resource Visual</TableHead>
                      <TableHead className="font-bold text-[10px] uppercase tracking-widest">Metadata & Identity</TableHead>
                      <TableHead className="font-bold text-[10px] uppercase tracking-widest text-center">Status</TableHead>
                      <TableHead className="text-right pr-8 font-bold text-[10px] uppercase tracking-widest">Circulation</TableHead>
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
                          <TableCell className="pl-8 py-6">
                            <div className="relative h-20 w-14 rounded-lg overflow-hidden bg-slate-100 shadow-md border border-slate-200 group">
                              <Image 
                                src={item.imageUrl || defaultBookCover} 
                                alt={item.title} 
                                fill 
                                className="object-cover transition-transform group-hover:scale-105"
                                data-ai-hint="book cover"
                              />
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <div className="flex flex-col space-y-1.5">
                              <span className="font-bold text-primary text-base leading-tight tracking-tight">{item.title}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">By {item.author}</span>
                                <Badge variant="outline" className="text-[8px] h-4 uppercase font-bold tracking-tighter border-slate-200">
                                  {item.type}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                                 <div className="flex items-center gap-1.5 text-slate-400">
                                    <Hash className="h-3 w-3" />
                                    <span className="text-[9px] font-mono font-bold">{item.callNumber || "NO-REF"}</span>
                                 </div>
                                 <div className="flex items-center gap-1.5 text-slate-400">
                                    <MapPin className="h-3 w-3" />
                                    <span className="text-[9px] font-bold uppercase tracking-tight">{item.location || "General Stacks"}</span>
                                 </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 text-center">
                            <div className="flex flex-col items-center gap-2">
                              <Badge variant={isAvailable ? "default" : "secondary"} className={`text-[8px] font-bold tracking-widest uppercase px-3 py-0.5 rounded-sm ${isAvailable ? 'bg-green-600' : 'bg-amber-500'}`}>
                                {item.quantity <= 0 ? "Out of Stock" : item.status}
                              </Badge>
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                                {item.quantity} Copy Remaining
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right pr-8 py-6">
                            <Button 
                              size="sm"
                              className="font-bold text-[10px] h-10 px-6 rounded-lg shadow-lg active:scale-95 transition-all bg-primary"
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
              ) : (
                <div className="flex flex-col items-center justify-center py-40 space-y-6 px-10">
                  <div className="p-6 bg-slate-50 rounded-full">
                    <BookMarked className="h-12 w-12 text-slate-200" />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest">No Matches Found</h3>
                    <p className="text-xs font-medium text-slate-400 max-w-sm italic">
                      We couldn't locate any records matching your search query. Try adjusting your parameters or resource type filters.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-md rounded-lg p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="bg-primary p-6 text-white text-center">
            <div className="bg-white/10 h-12 w-12 rounded-lg mx-auto flex items-center justify-center border border-white/20 mb-4">
              <Clock className="h-6 w-6 text-accent" />
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight">Institutional Hold Request</DialogTitle>
            <DialogDescription className="text-xs text-white/70 font-medium">
              Specify your planned pickup date and time for verification.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-8 space-y-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pickup Date</label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  type="date" 
                  className="pl-10 h-12 bg-slate-50 border-none rounded-lg font-medium"
                  value={reservationDate}
                  onChange={(e) => setReservationDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pickup Time Schedule</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  type="time" 
                  className="pl-10 h-12 bg-slate-50 border-none rounded-lg font-medium"
                  value={reservationTime}
                  onChange={(e) => setReservationTime(e.target.value)}
                />
              </div>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Academic Integrity Policy</p>
              <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">
                Reservations are held for 24 hours. Failure to collect materials within this window releases the item back to the registry.
              </p>
            </div>
          </div>

          <DialogFooter className="p-8 pt-0 bg-white">
            <Button 
              className="w-full h-14 font-bold uppercase tracking-widest text-[11px] bg-primary rounded-lg shadow-xl shadow-primary/20 active:scale-98 transition-all"
              onClick={handleConfirmReservation}
              disabled={isReserving}
            >
              {isReserving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Processing Hold...
                </>
              ) : "Confirm Institutional Hold"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
