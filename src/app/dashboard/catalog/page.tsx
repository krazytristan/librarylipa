'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Layers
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

export default function CatalogExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [reserveDialogOpen, setReserveDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [isReserving, setIsReserving] = useState(false);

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

  // Pagination Logic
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
      userName: profile?.displayName || user.displayName || "Member",
      userEmail: user.email,
      reservationDate: new Date().toISOString().split('T')[0],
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
        message: `${reservationData.userName} requested a hold for "${selectedBook.title}".`,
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
    <div className="space-y-8 font-sans animate-in fade-in duration-700 max-w-7xl mx-auto pb-16 px-4">
      {/* Header Console */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary tracking-tight">Institutional catalog</h1>
          <div className="flex items-center gap-3 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
            <Library className="h-3.5 w-3.5 text-primary" />
            Lipa campus holdings
          </div>
        </div>
        <div className="flex items-center gap-4 px-5 py-3 bg-white border border-slate-100 rounded-xl shadow-sm">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Node active</span>
          </div>
          <div className="h-4 w-px bg-slate-100" />
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{catalog?.length || 0} Records</span>
          </div>
        </div>
      </div>

      {/* Discovery Console */}
      <Card className="border-none shadow-sm bg-white rounded-[2rem] overflow-hidden p-8">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by title, author, or ISBN..." 
              className="pl-14 h-14 bg-slate-50 border-none rounded-2xl text-sm shadow-inner focus:ring-primary/5 transition-all placeholder:text-slate-300" 
              value={searchQuery} 
              onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} 
            />
          </div>
          <div className="flex items-center gap-4 w-full lg:w-auto shrink-0">
             <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               <Filter className="h-4 w-4" />
               Filter node:
             </div>
             <div className="flex gap-2">
               <Badge variant="secondary" className="bg-primary/10 text-primary border-none px-5 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest cursor-pointer hover:bg-primary hover:text-white transition-all">Lipa main</Badge>
               <Badge variant="outline" className="text-slate-300 border-slate-100 px-5 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest cursor-pointer hover:border-primary hover:text-primary transition-all">Graduate school</Badge>
             </div>
          </div>
        </div>
      </Card>

      {/* Resource Ledger */}
      <div className="space-y-6">
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary/10" />
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">Synchronizing digital archives...</p>
          </div>
        ) : currentItems.length > 0 ? (
          <div className="flex flex-col gap-6">
            {currentItems.map(item => {
              const isAvailable = item.quantity > 0;
              const alreadyHeld = userReservations?.some(res => res.bookId === item.id);
              const alreadyBorrowed = userBorrowed?.some(loan => loan.bookId === item.id);
              
              return (
                <Card key={item.id} className="border-none shadow-sm bg-white rounded-[2rem] overflow-hidden hover:shadow-xl transition-all duration-500 group border border-transparent hover:border-slate-50">
                  <CardContent className="p-0 flex flex-col md:flex-row">
                    {/* Thumbnail Zone */}
                    <div className="relative w-full md:w-56 h-72 md:h-auto shrink-0 overflow-hidden">
                      <Image 
                        src={item.imageUrl || defaultBookCover} 
                        alt={item.title} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-1000" 
                        sizes="(max-width: 768px) 100vw, 250px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      <div className="absolute top-6 left-6">
                        <Badge className={`text-[9px] font-bold uppercase tracking-widest py-2 px-4 rounded-xl shadow-lg border-none ${isAvailable ? 'bg-emerald-500 text-white' : 'bg-primary text-white'}`}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Metadata Zone */}
                    <div className="flex-1 p-10 flex flex-col justify-between gap-8">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest py-1.5 px-4 border-slate-100 text-slate-400 rounded-xl bg-slate-50/50">
                            {item.type || 'Academic resource'}
                          </Badge>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                            <MapPin className="h-3.5 w-3.5 text-primary/50" />
                            {item.location || "General stacks"}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-bold text-2xl text-secondary leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                          <p className="text-sm font-bold text-primary italic">By {item.author}</p>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">
                          {item.summary || "This institutional resource is part of the Lipa Campus core collection. Access is available for verified academic research purposes."}
                        </p>
                      </div>

                      {/* Action Bar */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-8 border-t border-slate-50">
                        <div className="flex items-center gap-12">
                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest block">Available stock</span>
                            <span className="text-base font-bold text-secondary">{item.quantity} Units</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest block">Call number</span>
                            <span className="text-xs font-mono font-bold text-primary">{item.callNumber || "N/A"}</span>
                          </div>
                          <div className="hidden lg:block space-y-1">
                             <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest block">Sync index</span>
                             <div className="flex items-center gap-2">
                               <Layers className="h-3.5 w-3.5 text-emerald-500" />
                               <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Verified node</span>
                             </div>
                          </div>
                        </div>
                        <Button 
                          className="w-full sm:w-auto h-14 px-10 rounded-2xl font-bold text-[10px] uppercase tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-primary/10 bg-secondary hover:bg-primary text-white border-none" 
                          disabled={!isAvailable || alreadyHeld || alreadyBorrowed}
                          onClick={() => { setSelectedBook(item); setReserveDialogOpen(true); }}
                        >
                          {alreadyHeld ? "Current hold" : alreadyBorrowed ? "In possession" : "Authorize hold"}
                          <ChevronRight className="h-4 w-4 ml-3 opacity-50" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-12">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-12 w-12 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                >
                  <ChevronsLeft className="h-4 w-4 text-slate-400" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-12 w-12 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 text-slate-400" />
                </Button>
                
                <div className="flex items-center gap-2 px-6">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "ghost"}
                      className={`h-12 w-12 rounded-xl font-bold text-xs transition-all ${currentPage === page ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-110' : 'text-slate-400 hover:bg-slate-50'}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Button>
                  ))}
                </div>

                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-12 w-12 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl h-12 w-12 border-slate-100 bg-white hover:bg-slate-50"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronsRight className="h-4 w-4 text-slate-400" />
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-40 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 flex flex-col items-center gap-6">
            <div className="h-20 w-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200">
              <BookMarked className="h-10 w-10" />
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.3em]">No records discovered</p>
              <p className="text-xs font-medium text-slate-300 italic">Adjust your search parameters to re-scan the node.</p>
            </div>
          </div>
        )}
      </div>

      {/* Reservation Dialog */}
      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-[420px] p-0 overflow-hidden border-none rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-500">
          <div className="bg-primary p-12 text-white text-center space-y-3">
            <div className="h-16 w-16 bg-white/10 rounded-[1.5rem] flex items-center justify-center mx-auto mb-4">
              <BookMarked className="h-8 w-8 text-accent" />
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight text-white">Confirm reservation</DialogTitle>
            <p className="text-white/60 text-[9px] font-bold uppercase tracking-[0.3em]">Institutional node sync</p>
          </div>
          <div className="p-10 space-y-8">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-start gap-5">
              <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-1" />
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Possession window</p>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium italic">
                  Present your digital institutional ID at the Lipa Main circulation desk within 24 hours to finalize possession.
                </p>
              </div>
            </div>
            
            <div className="space-y-4 pt-2">
               <div className="flex justify-between items-start gap-6">
                 <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-1">Resource</span>
                 <span className="text-xs font-bold text-secondary text-right line-clamp-2 leading-snug">{selectedBook?.title}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Node status</span>
                 <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-2 uppercase tracking-widest">
                   <Library className="h-3.5 w-3.5" /> Secure sync
                 </span>
               </div>
            </div>

            <Button 
              className="w-full h-16 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] bg-primary text-white border-none" 
              onClick={handleConfirmReservation} 
              disabled={isReserving}
            >
              {isReserving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Establish reservation"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}