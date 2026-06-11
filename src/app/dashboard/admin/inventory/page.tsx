'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Search, 
  Loader2,
  Trash2,
  Lock,
  Package,
  MapPin,
  Pencil,
  Image as ImageIcon,
  BookMarked,
  LayoutGrid
} from "lucide-react";
import Image from "next/image";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, query, orderBy, serverTimestamp, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function InventoryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<any>(null);

  const initialBookState = { 
    title: "", 
    author: "", 
    isbn: "", 
    type: "book", 
    callNumber: "", 
    location: "", 
    summary: "", 
    quantity: 1, 
    status: "available",
    imageUrl: ""
  };

  const [bookForm, setBookForm] = useState(initialBookState);

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const catalogQuery = useMemo(() => db ? query(collection(db, "catalog"), orderBy("title", "asc")) : null, [db]);
  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);

  const handleAddBook = async () => {
    if (!db || !bookForm.title) return;
    setIsProcessing(true);
    const bookData = { ...bookForm, quantity: Number(bookForm.quantity), createdAt: serverTimestamp() };
    addDoc(collection(db, "catalog"), bookData).then(() => {
      toast({ title: "Resource established", description: "Archival record created." });
      setBookForm(initialBookState);
      setIsAddOpen(false);
    }).finally(() => setIsProcessing(false));
  };

  const handleEditBook = (book: any) => {
    setEditingBook(book);
    setBookForm({ ...book });
    setIsEditOpen(true);
  };

  const handleUpdateBook = async () => {
    if (!db || !editingBook) return;
    setIsProcessing(true);
    updateDoc(doc(db, "catalog", editingBook.id), { ...bookForm, quantity: Number(bookForm.quantity), updatedAt: serverTimestamp() })
      .then(() => {
        toast({ title: "Record updated", description: "Archival sync successful." });
        setIsEditOpen(false);
      }).finally(() => setIsProcessing(false));
  };

  const filteredCatalog = catalog?.filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.isbn?.includes(searchTerm)
  ) || [];

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="animate-spin h-8 w-8 opacity-20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isStaff) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-secondary">Access restricted</h2>
    </div>
  );

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-6xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">Inventory control</h1>
          <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] tracking-tight">
            <Package className="h-3.5 w-3.5 text-primary" />
            Institutional archival management
          </div>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="h-11 px-6 rounded-xl font-bold text-xs gap-2 shadow-lg shadow-primary/10">
              <Plus className="h-4 w-4" /> Add resource
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
            <div className="bg-primary p-8 text-white">
              <DialogTitle className="text-xl font-bold text-white">New catalog entry</DialogTitle>
              <p className="text-white/60 text-[10px] font-bold tracking-tight mt-1">Archival establishment node</p>
            </div>
            <BookFormContent bookForm={bookForm} setBookForm={setBookForm} />
            <DialogFooter className="p-8 bg-slate-50 border-t border-slate-100">
              <Button onClick={handleAddBook} disabled={isProcessing} className="w-full h-12 rounded-xl font-bold text-xs">
                {isProcessing ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete archival sync"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search catalog by title, author, isbn..." className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <div className="p-0">
          {catalogLoading ? (
            <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
          ) : filteredCatalog.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {filteredCatalog.map(item => (
                <div key={item.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 hover:bg-slate-50/50 transition-all gap-6 group">
                  <div className="flex items-center gap-6 min-w-0">
                    <div className="relative h-14 w-10 rounded-lg shadow-sm border border-slate-100 overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-300">
                      <Image src={item.imageUrl || defaultBookCover} alt={item.title} fill className="object-cover" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-secondary text-sm truncate">{item.title}</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[10px] text-primary font-bold italic">{item.author}</span>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {item.location || "stacks"}</span>
                        <span className="text-[10px] text-slate-400 font-mono font-bold tracking-tight">{item.isbn || "no isbn"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-8 shrink-0">
                    <div className="flex flex-col items-center md:items-end">
                      <span className="text-[10px] font-bold text-secondary">{item.quantity} units</span>
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter">{item.status}</span>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditBook(item)} className="h-9 w-9 text-slate-200 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db, "catalog", item.id))} className="h-9 w-9 text-slate-200 hover:text-destructive hover:bg-destructive/5 rounded-xl transition-all">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-32 text-center flex flex-col items-center gap-4">
              <BookMarked className="h-10 w-10 text-slate-100" />
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">Ledger clear</p>
            </div>
          )}
        </div>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          <div className="bg-secondary p-8 text-white">
            <DialogTitle className="text-xl font-bold text-white">Edit catalog record</DialogTitle>
            <p className="text-white/60 text-[10px] font-bold tracking-tight mt-1">Archival record modification</p>
          </div>
          <BookFormContent bookForm={bookForm} setBookForm={setBookForm} />
          <DialogFooter className="p-8 bg-slate-50 border-t border-slate-100">
            <Button onClick={handleUpdateBook} disabled={isProcessing} className="w-full h-12 rounded-xl font-bold text-xs bg-secondary">
              {isProcessing ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete archival sync"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BookFormContent({ bookForm, setBookForm }: { bookForm: any, setBookForm: any }) {
  return (
    <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto scrollbar-hide">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Title</Label>
          <Input className="h-11 bg-slate-50 border-none rounded-lg" value={bookForm.title} onChange={e => setBookForm({...bookForm, title: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Author</Label>
          <Input className="h-11 bg-slate-50 border-none rounded-lg" value={bookForm.author} onChange={e => setBookForm({...bookForm, author: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ISBN</Label>
          <Input className="h-11 bg-slate-50 border-none rounded-lg font-mono" value={bookForm.isbn} onChange={e => setBookForm({...bookForm, isbn: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Type</Label>
          <Select value={bookForm.type} onValueChange={v => setBookForm({...bookForm, type: v})}>
            <SelectTrigger className="h-11 bg-slate-50 border-none rounded-lg text-xs font-bold"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="book">Book</SelectItem>
              <SelectItem value="periodical">Periodical</SelectItem>
              <SelectItem value="academic paper">Academic paper</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Call number</Label>
          <Input className="h-11 bg-slate-50 border-none rounded-lg font-mono" value={bookForm.callNumber} onChange={e => setBookForm({...bookForm, callNumber: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Location</Label>
          <Input className="h-11 bg-slate-50 border-none rounded-lg" value={bookForm.location} onChange={e => setBookForm({...bookForm, location: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Quantity</Label>
          <Input type="number" className="h-11 bg-slate-50 border-none rounded-lg" value={bookForm.quantity} onChange={e => setBookForm({...bookForm, quantity: parseInt(e.target.value) || 0})} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Image path</Label>
          <Input className="h-11 bg-slate-50 border-none rounded-lg" value={bookForm.imageUrl} onChange={e => setBookForm({...bookForm, imageUrl: e.target.value})} />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Summary</Label>
        <Textarea className="min-h-[100px] bg-slate-50 border-none rounded-xl text-sm leading-relaxed" value={bookForm.summary} onChange={e => setBookForm({...bookForm, summary: e.target.value})} />
      </div>
    </div>
  );
}
