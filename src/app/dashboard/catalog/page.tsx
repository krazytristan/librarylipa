'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { 
  Search, 
  BookMarked, 
  Lock, 
  Loader2,
  Filter,
  AlertCircle,
  MapPin,
  Library,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Database,
  CalendarDays,
  Clock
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
} from "@/components/ui/dialog";

const ITEMS_PER_PAGE = 3;

function ISBNBarcode({ isbn }: { isbn: string }) {
  if (!isbn) return null;
  const cleanIsbn = isbn.replace(/[^0-9X]/g, '');
  const lines = cleanIsbn.split('').map((char, i) => {
    const width = (parseInt(char, 16) % 3) + 1;
    return (
      <rect 
        key={i} 
        x={i * 3.5} 
        y="0" 
        width={width} 
        height="14" 
        fill="black" 
      />
    );
  });

  return (
    <div className="absolute bottom-2 right-2 bg-white/95 backdrop-blur-sm p-1 rounded-none flex flex-col items-center gap-0.5 shadow-sm border border-white/20 select-none pointer-events-none">
      <svg width={cleanIsbn.length * 3.5} height="14" className="opacity-90">
        {lines}
      </svg>
      <span className="text-[6px] font-mono font-bold text-black tracking-tighter">{isbn}</span>
    </div>
  );
}

export default function CatalogExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [reserveDialogOpen, setReserveDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [isReserving, setIsReserving] = useState(false);
  
  // Temporal reservation states
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
  const [pickupTime, setPickupTime] = useState("09:00");

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const catalogQuery = useMemo(() => db ? query(collection(db, "catalog"), orderBy("title", "asc")) : null, [db]);
  const { data: catalog, loading } = useCollection<any>(catalogQuery);

  const userReservationsQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "reservations")) : null), [db, user]);
  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);
  
  const { data: userReservations } = useCollection<any>(userReservationsQuery);
  const { data: userBorrowed } = useCollection<any>(borrowedQuery);

  const filteredCatalog = useMemo(() => {
    return catalog?.filter(item => 
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.isbn?.includes(searchQuery)
    ) || [];
  }, [catalog, searchQuery]);

  const totalPages = Math.ceil(filteredCatalog.length / ITEMS_PER_PAGE);
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCatalog.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCatalog, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmReservation = async () => {
    if (!db || !user || !selectedBook) return;
    setIsReserving(true);

    const reservationId = `${user.uid}_${selectedBook.id}`;
    const reservationData = {
      bookId: selectedBook.id,
      title: selectedBook.title,
      userId: user.uid,
      userName: profile?.displayName || user.displayName || "member",
      userEmail: user.email,
      reservationDate: pickupDate,
      requestedPickupTime: pickupTime,
      createdAt: serverTimestamp(),
      imageUrl: selectedBook.imageUrl || ""
    };

    try {
      await setDoc(doc(db, "users", user.uid, "reservations", reservationId), reservationData);
      await setDoc(doc(db, "holds", reservationId), reservationData);
      await updateDoc(doc(db, "catalog", selectedBook.id), { 
        status: selectedBook.quantity <= 1 ? 'reserved' : 'available',
        quantity: increment(-1)
      });
      await addDoc(collection(db, "notifications"), {
        recipientId: 'staff',
        title: "New hold request",
        message: `${reservationData.userName} requested a hold for "${selectedBook.title}" on ${pickupDate} at ${pickupTime}.`,
        type: "reservation",
        createdAt: serverTimestamp(),
        read: false
      });
      toast({ title: "Hold established", description: "Resource successfully reserved." });
      setReserveDialogOpen(false);
    } catch (err) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `catalog/${selectedBook.id}`, operation: 'update' }));
    } finally {
      setIsReserving(false);
    }
  };

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (isStaff) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-secondary tracking-tight">Access restricted</h2>
      <p className="text-slate-400 text-sm max-w-sm font-medium mt-1">Catalog discovery is restricted to student accounts. Please use management dashboards.</p>
    </div>
  );

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-700 max-w-6xl mx-auto pb-16 px-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">Institutional catalog</h1>
          <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] tracking-tight">
            <Library className="h-3.5 w-3.5 text-primary" />
            Lipa campus holdings
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-slate-500 tracking-tight">Node active</span>
          </div>
          <div className="h-3 w-px bg-slate-100" />
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-bold text-slate-500 tracking-tight">{catalog?.length || 0} records</span>
          </div>
        </div>
      </div>

      <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden p-6">
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by title, author, or ISBN..." 
              className="pl-12 h-12 bg-slate-50 border-none rounded-xl text-sm shadow-inner focus:ring-primary/5 transition-all placeholder:text-slate-300" 
              value={searchQuery} 
              onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} 
            />
          </div>
          <div className="flex items-center gap-3 w-full lg:w-auto shrink-0">
             <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 tracking-tight">
               <Filter className="h-3.5 w-3.5" />
               Filter:
             </div>
             <div className="flex gap-1.5">
               <Badge variant="secondary" className="bg-primary/5 text-primary border-none px-4 py-1.5 rounded-lg text-[10px] font-bold tracking-tight cursor-pointer hover:bg-primary hover:text-white transition-all">Lipa main</Badge>
               <Badge variant="outline" className="text-slate-300 border-slate-100 px-4 py-1.5 rounded-lg text-[10px] font-bold tracking-tight cursor-pointer hover:border-primary hover:text-primary transition-all">Graduate</Badge>
             </div>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary/10" />
            <p className="text-xs font-bold text-slate-300 tracking-tight">Synchronizing archives...</p>
          </div>
        ) : currentItems.length > 0 ? (
          <div className="flex flex-col gap-4">
            {currentItems.map(item => {
              const isAvailable = item.quantity > 0;
              const alreadyHeld = userReservations?.some(res => res.bookId === item.id);
              const alreadyBorrowed = userBorrowed?.some(loan => loan.bookId === item.id);
              
              return (
                <Card key={item.id} className="border-none shadow-sm bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 group border border-slate-50">
                  <CardContent className="p-0 flex flex-col md:flex-row">
                    <div className="relative w-full md:w-40 h-52 md:h-auto shrink-0 overflow-hidden bg-slate-100">
                      <Image 
                        src={item.imageUrl || defaultBookCover} 
                        alt={item.title} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-700" 
                        sizes="(max-width: 768px) 100vw, 160px"
                      />
                      <div className="absolute top-3 left-3">
                        <Badge className={`text-[9px] font-bold tracking-tight py-1 px-2 rounded-lg shadow-md border-none ${isAvailable ? 'bg-emerald-500 text-white' : 'bg-primary text-white'}`}>
                          {item.status}
                        </Badge>
                      </div>
                      <ISBNBarcode isbn={item.isbn || "978000000000"} />
                    </div>
                    
                    <div className="flex-1 p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge variant="outline" className="text-[9px] font-bold tracking-tight py-0.5 px-2 border-slate-100 text-slate-400 rounded-lg bg-slate-50/50">
                            {item.type || 'resource'}
                          </Badge>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                            <MapPin className="h-3.5 w-3.5 text-primary/50" />
                            {item.location || "stacks"}
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="font-bold text-lg text-secondary leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                          <p className="text-xs font-bold text-primary italic">By {item.author}</p>
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-medium">
                          {item.summary || "Institutional resource part of the Lipa campus core collection. Access is available for verified research."}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-50">
                        <div className="flex items-center gap-6">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-300 tracking-tight block">ISBN</span>
                            <span className="text-[10px] font-mono font-bold text-secondary">{item.isbn || "N/A"}</span>
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-300 tracking-tight block">Call number</span>
                            <span className="text-[10px] font-mono font-bold text-primary">{item.callNumber || "N/A"}</span>
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-300 tracking-tight block">Stock</span>
                            <span className="text-[11px] font-bold text-secondary">{item.quantity} units</span>
                          </div>
                        </div>
                        <Button 
                          className="w-full sm:w-auto h-11 px-6 rounded-xl font-bold text-xs transition-all hover:scale-[1.02] shadow-sm bg-secondary hover:bg-primary text-white border-none" 
                          disabled={!isAvailable || alreadyHeld || alreadyBorrowed}
                          onClick={() => { setSelectedBook(item); setReserveDialogOpen(true); }}
                        >
                          {alreadyHeld ? "Current hold" : alreadyBorrowed ? "In possession" : "Establish hold"}
                          <ChevronRight className="h-4 w-4 ml-1.5 opacity-50" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-8 w-8 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                >
                  <ChevronsLeft className="h-4 w-4 text-slate-400" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-8 w-8 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 text-slate-400" />
                </Button>
                
                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "ghost"}
                      className={`h-8 w-8 rounded-xl font-bold text-[10px] transition-all ${currentPage === page ? 'bg-primary text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Button>
                  ))}
                </div>

                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-8 w-8 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-8 w-8 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronsRight className="h-4 w-4 text-slate-400" />
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-32 text-center bg-white rounded-2xl border-2 border-dashed border-slate-100 flex flex-col items-center gap-4">
            <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200">
              <BookMarked className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-slate-400 tracking-tight">No records found</p>
              <p className="text-xs font-medium text-slate-300 italic">Adjust search parameters to re-scan the node.</p>
            </div>
          </div>
        )}
      </div>

      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          <div className="bg-primary p-10 text-white text-center space-y-2">
            <div className="h-14 w-14 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <BookMarked className="h-7 w-7 text-accent" />
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight text-white">Establish hold</DialogTitle>
            <p className="text-white/60 text-[10px] font-bold tracking-tight uppercase">Institutional node sync</p>
          </div>
          <div className="p-8 space-y-6">
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 flex items-start gap-4">
              <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-secondary tracking-tight">Pickup parameters</p>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium italic">
                  Specify your intended collection window for archival verification.
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
               <div className="space-y-2">
                 <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Intended pickup date</Label>
                 <div className="relative">
                   <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                   <Input 
                    type="date" 
                    className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm" 
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                   />
                 </div>
               </div>
               <div className="space-y-2">
                 <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Estimated arrival time</Label>
                 <div className="relative">
                   <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                   <Input 
                    type="time" 
                    className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm" 
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                   />
                 </div>
               </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-50">
               <div className="flex justify-between items-start gap-4">
                 <span className="text-[10px] font-bold text-slate-300 tracking-tight uppercase">Resource</span>
                 <span className="text-xs font-bold text-secondary text-right line-clamp-2 leading-snug">{selectedBook?.title}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-bold text-slate-300 tracking-tight uppercase">Verification</span>
                 <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1.5 tracking-tight">
                   <Library className="h-3.5 w-3.5" /> Secure sync node
                 </span>
               </div>
            </div>

            <Button 
              className="w-full h-12 rounded-xl font-bold text-xs tracking-tight shadow-lg shadow-primary/20 transition-all bg-primary text-white border-none" 
              onClick={handleConfirmReservation} 
              disabled={isReserving}
            >
              {isReserving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Establish reservation"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
