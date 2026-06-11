'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Search, 
  BookMarked, 
  Lock, 
  Loader2,
  Hash,
  Filter,
  AlertCircle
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
  const { data: userReservations } = useCollection<any>(userReservationsQuery);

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
        title: "New Hold",
        message: `${reservationData.userName} requested "${selectedBook.title}".`,
        type: "reservation",
        createdAt: serverTimestamp(),
        read: false
      });
      toast({ title: "Resource Reserved" });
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
      <h2 className="text-2xl font-bold text-primary">Student Only Access</h2>
      <p className="text-slate-400 text-sm">Please use management dashboards for inventory control.</p>
    </div>
  );

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-8 font-sans animate-in fade-in duration-700 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Catalog Explorer</h1>
          <p className="text-slate-500 font-medium text-xs">Discover academic resources across the institutional network.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="border-none shadow-sm bg-white rounded-lg h-fit">
          <CardHeader><CardTitle className="text-[10px] font-bold uppercase tracking-widest text-primary">Discovery</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <Input placeholder="Search title or author..." className="pl-10 h-10 bg-slate-50 border-none rounded-lg text-sm" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
            <CardContent className="p-0">
              {loading ? <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin opacity-10" /></div> : (
                <Table>
                  <TableHeader className="bg-slate-50/30">
                    <TableRow>
                      <TableHead className="text-[10px] font-bold uppercase tracking-widest pl-6">Visual</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase tracking-widest">Resource</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase tracking-widest text-center">Status</TableHead>
                      <TableHead className="text-right pr-6 text-[10px] font-bold uppercase tracking-widest">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCatalog.map(item => {
                      const isAvailable = item.quantity > 0;
                      const alreadyHeld = userReservations?.some(res => res.bookId === item.id);
                      return (
                        <TableRow key={item.id} className="hover:bg-slate-50/30">
                          <TableCell className="pl-6 py-4">
                            <div className="relative h-16 w-11 rounded shadow-sm border border-slate-100 overflow-hidden">
                              <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-sm text-primary leading-tight">{item.title}</span>
                              <span className="text-[10px] font-bold text-slate-400">By {item.author}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={isAvailable ? "default" : "secondary"} className={`text-[9px] font-bold uppercase rounded-sm ${isAvailable ? 'bg-green-600' : 'bg-amber-500'}`}>
                              {item.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            <Button size="sm" className="font-bold text-[9px] h-9 px-6 rounded-lg bg-primary" disabled={!isAvailable || alreadyHeld} onClick={() => { setSelectedBook(item); setReserveDialogOpen(true); }}>
                              {alreadyHeld ? "HELD" : "RESERVE"}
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
        </div>
      </div>

      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="max-w-sm rounded-lg">
          <DialogHeader><DialogTitle>Confirm Hold</DialogTitle><DialogDescription>Academic resources are held for 24 hours.</DialogDescription></DialogHeader>
          <div className="bg-amber-50 p-4 rounded-lg flex items-start gap-3 mt-4">
            <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-700 leading-relaxed font-medium italic">Failure to collect within the window will release the item.</p>
          </div>
          <DialogFooter className="mt-6"><Button className="w-full h-11 font-bold text-xs uppercase bg-primary" onClick={handleConfirmReservation} disabled={isReserving}>{isReserving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Hold"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
