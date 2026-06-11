'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  BookMarked, 
  Lock, 
  Loader2,
  Filter,
  AlertCircle,
  MapPin,
  Hash,
  ChevronRight,
  Info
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

  const filteredCatalog = catalog?.filter(item => 
    item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.author?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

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
        title: "New Hold Requested",
        message: `${reservationData.userName} requested a hold for "${selectedBook.title}".`,
        type: "reservation",
        createdAt: serverTimestamp(),
        read: false
      });
      toast({ title: "Hold Established", description: "Resource successfully reserved." });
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
      <h2 className="text-2xl font-bold text-secondary tracking-tight">Access Restricted</h2>
      <p className="text-slate-400 text-sm max-w-sm">Global Catalog Discovery is restricted to students. Please use management dashboards for inventory control.</p>
    </div>
  );

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-10 font-sans animate-in fade-in duration-700 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary tracking-tight">Global Catalog Discovery</h1>
          <p className="text-slate-500 font-medium text-xs">Access real-time holdings across the institutional network.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm">
          <Info className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Node Lipa: Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Search Console */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-[1.5rem] overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Search Filters</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  placeholder="Title, Author, or ISBN..." 
                  className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm" 
                  value={searchQuery} 
                  onChange={e => setSearchQuery(e.target.value)} 
                />
              </div>
              <div className="pt-4 space-y-2 border-t border-slate-50">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Library Policy</p>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium italic">Holds are limited to 24 hours. Failure to collect will release the resource back to the general catalog.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-secondary text-white rounded-[1.5rem] p-6 space-y-4">
             <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                 <Hash className="h-5 w-5 text-accent" />
               </div>
               <h4 className="text-[11px] font-bold uppercase tracking-widest">Holdings Integrity</h4>
             </div>
             <p className="text-[10px] text-white/50 leading-relaxed font-medium">Real-time synchronization ensures that the status reflected is the exact physical availability at the AMA Lipa Node.</p>
          </Card>
        </div>

        {/* Resource Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="py-24 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/20" /></div>
          ) : filteredCatalog.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredCatalog.map(item => {
                const isAvailable = item.quantity > 0;
                const alreadyHeld = userReservations?.some(res => res.bookId === item.id);
                const alreadyBorrowed = userBorrowed?.some(loan => loan.bookId === item.id);
                
                return (
                  <Card key={item.id} className="border-none shadow-sm bg-white rounded-[1.5rem] overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image 
                        src={item.imageUrl || defaultBookCover} 
                        alt={item.title} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-700" 
                      />
                      <div className="absolute top-4 right-4">
                        <Badge className={`text-[9px] font-bold uppercase py-1 px-3 rounded-lg shadow-lg border-none ${isAvailable ? 'bg-green-600' : 'bg-primary'}`}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                          <MapPin className="h-3 w-3" /> {item.location || "General Stacks"}
                        </div>
                        <h3 className="font-bold text-base text-secondary leading-tight line-clamp-2">{item.title}</h3>
                        <p className="text-xs font-bold text-primary">By {item.author}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-300 uppercase">Available</span>
                            <span className="text-sm font-bold text-secondary">{item.quantity} units</span>
                          </div>
                          <div className="flex flex-col text-right">
                            <span className="text-[9px] font-bold text-slate-300 uppercase">Call No.</span>
                            <span className="text-[10px] font-mono text-slate-500 font-bold">{item.callNumber || "N/A"}</span>
                          </div>
                        </div>
                        <Button 
                          className="w-full h-11 rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-primary/10 transition-all active:scale-95" 
                          disabled={!isAvailable || alreadyHeld || alreadyBorrowed}
                          onClick={() => { setSelectedBook(item); setReserveDialogOpen(true); }}
                        >
                          {alreadyHeld ? "Currently Held" : alreadyBorrowed ? "In Possession" : "Establish Hold"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="py-32 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
              <BookMarked className="h-12 w-12 text-slate-100 mx-auto mb-4" />
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">No matching resources found.</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none rounded-[1.5rem] shadow-2xl animate-in zoom-in-95">
          <div className="bg-primary p-8 text-white text-center space-y-2">
            <BookMarked className="h-10 w-10 mx-auto mb-2 text-accent" />
            <DialogTitle className="text-2xl font-bold tracking-tight">Confirm Hold</DialogTitle>
            <p className="text-white/60 text-xs font-medium">Academic resources are locked for 24 hours.</p>
          </div>
          <div className="p-8 space-y-6">
            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex items-start gap-4">
              <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-amber-800 uppercase tracking-widest">Collection Policy</p>
                <p className="text-[10px] text-amber-700 leading-relaxed font-medium">Present your digital ID at the circulation desk within the window to finalize this transaction.</p>
              </div>
            </div>
            
            <div className="space-y-4 pt-2">
               <div className="flex justify-between items-center px-2">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Resource</span>
                 <span className="text-[11px] font-bold text-secondary text-right line-clamp-1 max-w-[200px]">{selectedBook?.title}</span>
               </div>
               <div className="flex justify-between items-center px-2">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lipa Node</span>
                 <span className="text-[11px] font-bold text-secondary">Verified</span>
               </div>
            </div>

            <Button 
              className="w-full h-14 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all" 
              onClick={handleConfirmReservation} 
              disabled={isReserving}
            >
              {isReserving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Authorize Reservation"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
