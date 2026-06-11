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
  Info,
  Library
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
      <p className="text-slate-400 text-sm max-w-sm font-medium mt-1">Global Catalog Discovery is restricted to students. Please use management dashboards for inventory control.</p>
    </div>
  );

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-10 font-sans animate-in fade-in duration-700 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary tracking-tight">Global catalog discovery</h1>
          <p className="text-slate-400 text-[10px] font-bold tracking-wider flex items-center gap-2">
            <Library className="h-3 w-3 text-primary" />
            Lipa institutional node holdings
          </p>
        </div>
        <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-white border border-slate-100 rounded-lg shadow-sm">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Node Lipa active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Search & Filter Sidebar */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
            <CardHeader className="p-6 border-b border-slate-50 bg-slate-50/30">
              <CardTitle className="text-xs font-bold tracking-wider text-secondary flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-primary" />
                Discovery console
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Search parameters</label>
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Title, author, or ISBN..." 
                    className="pl-10 h-11 bg-white border-slate-100 rounded-lg text-sm shadow-sm focus:ring-primary/10 transition-all placeholder:text-slate-300" 
                    value={searchQuery} 
                    onChange={e => setSearchQuery(e.target.value)} 
                  />
                </div>
              </div>
              
              <div className="pt-6 space-y-3 border-t border-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Circulation policy</p>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium italic">
                    Holds are limited to 24 hours. Failure to collect within the window will release the resource back to the general node.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-secondary text-white rounded-lg p-6 group">
             <div className="space-y-4">
               <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center transition-transform group-hover:scale-110">
                 <Hash className="h-5 w-5 text-accent" />
               </div>
               <div className="space-y-1">
                 <h4 className="text-xs font-bold tracking-wider">Archival integrity</h4>
                 <p className="text-[10px] text-white/50 leading-relaxed font-medium">
                   Real-time synchronization ensures the status reflected is the exact physical availability at the AMA Lipa Node.
                 </p>
               </div>
             </div>
          </Card>
        </div>

        {/* Resource Discovery Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Syncing with Lipa node...</p>
            </div>
          ) : filteredCatalog.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredCatalog.map(item => {
                const isAvailable = item.quantity > 0;
                const alreadyHeld = userReservations?.some(res => res.bookId === item.id);
                const alreadyBorrowed = userBorrowed?.some(loan => loan.bookId === item.id);
                
                return (
                  <Card key={item.id} className="border-none shadow-sm bg-white rounded-lg overflow-hidden hover:shadow-xl transition-all duration-500 group flex flex-col">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image 
                        src={item.imageUrl || defaultBookCover} 
                        alt={item.title} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-1000" 
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute top-4 right-4">
                        <Badge className={`text-[9px] font-bold py-1 px-3 rounded-md shadow-lg border-none ${isAvailable ? 'bg-emerald-600' : 'bg-primary'}`}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                          <MapPin className="h-3 w-3" /> {item.location || "General stacks"}
                        </div>
                        <h3 className="font-bold text-base text-secondary leading-tight line-clamp-2 transition-colors group-hover:text-primary">{item.title}</h3>
                        <p className="text-xs font-bold text-primary">By {item.author}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Available</span>
                            <span className="text-sm font-bold text-secondary">{item.quantity} units</span>
                          </div>
                          <div className="flex flex-col text-right">
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Call number</span>
                            <span className="text-[10px] font-mono text-slate-500 font-bold">{item.callNumber || "N/A"}</span>
                          </div>
                        </div>
                        <Button 
                          className="w-full h-11 rounded-lg font-bold text-[10px] uppercase tracking-widest transition-all active:scale-[0.98] shadow-lg shadow-primary/10" 
                          disabled={!isAvailable || alreadyHeld || alreadyBorrowed}
                          onClick={() => { setSelectedBook(item); setReserveDialogOpen(true); }}
                        >
                          {alreadyHeld ? "Currently held" : alreadyBorrowed ? "In possession" : "Establish hold"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="py-32 text-center bg-white rounded-lg border-2 border-dashed border-slate-100 flex flex-col items-center gap-4">
              <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                <BookMarked className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400">No resources found</p>
                <p className="text-[10px] font-medium text-slate-300 italic">Adjust your discovery parameters and try again.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none rounded-lg shadow-2xl animate-in zoom-in-95 duration-300">
          <div className="bg-primary p-10 text-white text-center space-y-2">
            <BookMarked className="h-12 w-12 mx-auto mb-2 text-accent" />
            <DialogTitle className="text-2xl font-bold tracking-tight text-white">Confirm hold</DialogTitle>
            <p className="text-white/60 text-xs font-medium uppercase tracking-widest">Node Lipa authorization</p>
          </div>
          <div className="p-8 space-y-6">
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-100 flex items-start gap-4">
              <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Possession window</p>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium italic">
                  Present your digital institutional ID at the circulation desk within 24 hours to finalize this transaction.
                </p>
              </div>
            </div>
            
            <div className="space-y-4 pt-2">
               <div className="flex justify-between items-start gap-4">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Resource</span>
                 <span className="text-[11px] font-bold text-secondary text-right line-clamp-2">{selectedBook?.title}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verification</span>
                 <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1.5">
                   <Library className="h-3 w-3" /> Secure sync
                 </span>
               </div>
            </div>

            <Button 
              className="w-full h-14 rounded-lg font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.98]" 
              onClick={handleConfirmReservation} 
              disabled={isReserving}
            >
              {isReserving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Authorize reservation"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}