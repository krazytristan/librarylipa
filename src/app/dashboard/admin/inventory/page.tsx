'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Plus, 
  Search, 
  Loader2,
  Trash2,
  Lock,
  Pencil
} from "lucide-react";
import Image from "next/image";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, query, orderBy, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function InventoryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [newBook, setNewBook] = useState({ title: "", author: "", type: "book", quantity: 1, status: "available" });

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const catalogQuery = useMemo(() => db ? query(collection(db, "catalog"), orderBy("title", "asc")) : null, [db]);
  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);

  const handleAddBook = async () => {
    if (!db || !newBook.title) return;
    setIsAdding(true);
    addDoc(collection(db, "catalog"), { ...newBook, quantity: Number(newBook.quantity) })
      .then(() => {
        toast({ title: "Resource Added" });
        setNewBook({ title: "", author: "", type: "book", quantity: 1, status: "available" });
        setIsAddOpen(false);
      })
      .finally(() => setIsAdding(false));
  };

  const filteredCatalog = catalog?.filter(item => item.title?.toLowerCase().includes(searchTerm.toLowerCase())) || [];

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="animate-spin h-8 w-8 opacity-20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isStaff) return <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6"><Lock className="h-12 w-12 text-primary opacity-20 mb-4" /><h2 className="text-2xl font-bold text-primary">Access Denied</h2></div>;

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-primary tracking-tight">Inventory Control</h1><p className="text-muted-foreground font-medium text-xs">Manage catalog volumes and stock levels.</p></div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild><Button className="gap-2 h-11 bg-primary"><Plus className="h-4 w-4" /> Add Resource</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>New Catalog Entry</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Title" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} />
              <Input placeholder="Author" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} />
              <Input type="number" placeholder="Qty" value={newBook.quantity} onChange={e => setNewBook({...newBook, quantity: parseInt(e.target.value)})} />
            </div>
            <DialogFooter><Button onClick={handleAddBook} disabled={isAdding} className="w-full">{isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete Entry"}</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm rounded-lg overflow-hidden">
        <CardHeader className="bg-white border-b border-slate-50 p-6">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
            <Input placeholder="Search catalog..." className="pl-10 h-10 bg-slate-50 border-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow><TableHead className="text-[10px] font-bold uppercase pl-6">Visual</TableHead><TableHead className="text-[10px] font-bold uppercase">Resource</TableHead><TableHead className="text-[10px] font-bold uppercase text-center">Qty</TableHead><TableHead className="text-right pr-6 text-[10px] font-bold uppercase">Action</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {catalogLoading ? <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="animate-spin h-6 w-6 mx-auto opacity-10" /></TableCell></TableRow> : filteredCatalog.map(item => (
                <TableRow key={item.id} className="hover:bg-slate-50/50">
                  <TableCell className="pl-6"><div className="relative h-12 w-8 rounded shadow-sm border border-slate-100 overflow-hidden"><Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" /></div></TableCell>
                  <TableCell><div className="flex flex-col"><span className="font-bold text-sm">{item.title}</span><span className="text-[10px] text-slate-400">{item.author}</span></div></TableCell>
                  <TableCell className="text-center font-bold text-sm">{item.quantity}</TableCell>
                  <TableCell className="text-right pr-6"><Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db, "catalog", item.id))} className="h-8 w-8 text-slate-300 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
