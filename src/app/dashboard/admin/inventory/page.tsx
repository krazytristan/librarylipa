'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  BookMarked,
  Image as ImageIcon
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
    
    const bookData = { 
      ...bookForm, 
      quantity: Number(bookForm.quantity),
      createdAt: serverTimestamp() 
    };

    addDoc(collection(db, "catalog"), bookData)
      .then(() => {
        toast({ title: "Resource established", description: "The new catalog entry has been synchronized." });
        setBookForm(initialBookState);
        setIsAddOpen(false);
      })
      .finally(() => setIsProcessing(false));
  };

  const handleEditBook = (book: any) => {
    setEditingBook(book);
    setBookForm({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      type: book.type || "book",
      callNumber: book.callNumber || "",
      location: book.location || "",
      summary: book.summary || "",
      quantity: book.quantity || 1,
      status: book.status || "available",
      imageUrl: book.imageUrl || ""
    });
    setIsEditOpen(true);
  };

  const handleUpdateBook = async () => {
    if (!db || !editingBook) return;
    setIsProcessing(true);

    const bookData = {
      ...bookForm,
      quantity: Number(bookForm.quantity),
      updatedAt: serverTimestamp()
    };

    updateDoc(doc(db, "catalog", editingBook.id), bookData)
      .then(() => {
        toast({ title: "Record updated", description: "Archival data has been synchronized." });
        setIsEditOpen(false);
      })
      .finally(() => setIsProcessing(false));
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
      <h2 className="text-2xl font-bold text-primary">Access denied</h2>
    </div>
  );

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-secondary tracking-tight">Inventory control</h1>
          <p className="text-slate-400 font-medium text-xs mt-1">Manage institutional volumes and archive health.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (open) setBookForm(initialBookState); }}>
          <DialogTrigger asChild>
            <Button className="gap-3 h-12 px-8 bg-primary rounded-xl font-bold text-xs tracking-widest shadow-xl shadow-primary/20">
              <Plus className="h-4 w-4" /> Add resource
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
            <div className="bg-primary p-8 text-white">
              <DialogTitle className="text-2xl font-bold tracking-tight text-white">New catalog entry</DialogTitle>
              <p className="text-white/60 text-[10px] font-bold tracking-widest mt-1">Institutional record creation</p>
            </div>
            <BookFormContent bookForm={bookForm} setBookForm={setBookForm} />
            <DialogFooter className="p-8 bg-slate-50/50 border-t border-slate-100">
              <Button 
                onClick={handleAddBook} 
                disabled={isProcessing} 
                className="w-full h-14 bg-primary text-white font-bold text-xs tracking-widest rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.01] transition-all"
              >
                {isProcessing ? <Loader2 className="animate-spin h-5 w-5" /> : "Complete archival entry"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
        <CardHeader className="bg-white border-b border-slate-50 p-8">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by title, author, or ISBN..." 
              className="pl-12 h-12 bg-slate-50 border-none rounded-xl text-sm placeholder:text-slate-300" 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow>
                <TableHead className="text-[10px] font-bold tracking-widest pl-8 py-5">Resource</TableHead>
                <TableHead className="text-[10px] font-bold tracking-widest">Metadata</TableHead>
                <TableHead className="text-[10px] font-bold tracking-widest text-center">Stock</TableHead>
                <TableHead className="text-right pr-8 text-[10px] font-bold tracking-widest">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalogLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-20">
                    <Loader2 className="animate-spin h-8 w-8 mx-auto text-primary/10" />
                  </TableCell>
                </TableRow>
              ) : filteredCatalog.length > 0 ? (
                filteredCatalog.map(item => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                    <TableCell className="pl-8 py-6">
                      <div className="flex items-center gap-6">
                        <div className="relative h-16 w-11 rounded-lg shadow-sm border border-slate-100 overflow-hidden shrink-0">
                          <Image 
                            src={item.imageUrl || defaultBookCover} 
                            alt={item.title} 
                            fill 
                            className="object-cover" 
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="font-bold text-sm text-secondary block leading-tight">{item.title}</span>
                          <span className="text-[10px] font-bold text-primary">{item.author}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        <div className="flex items-center gap-4">
                          <Badge variant="outline" className="text-[8px] font-bold py-0.5 px-2 bg-slate-50 border-slate-100 text-slate-400 rounded-sm">
                            {item.type}
                          </Badge>
                          <span className="text-[10px] font-mono text-slate-400 font-bold">{item.callNumber || "no call num"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-300 tracking-widest">
                          <MapPin className="h-3.5 w-3.5" /> {item.location || "general stacks"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-sm text-secondary">{item.quantity}</span>
                        <span className="text-[8px] font-bold text-slate-300 tracking-widest">Units</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEditBook(item)} 
                          className="h-10 w-10 text-slate-200 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => deleteDoc(doc(db, "catalog", item.id))} 
                          className="h-10 w-10 text-slate-200 hover:text-destructive hover:bg-destructive/5 rounded-xl transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-32">
                    <Package className="h-10 w-10 text-slate-100 mx-auto mb-3" />
                    <p className="text-[10px] font-bold tracking-widest text-slate-200 italic">No records found</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          <div className="bg-secondary p-8 text-white">
            <DialogTitle className="text-2xl font-bold tracking-tight text-white">Edit catalog entry</DialogTitle>
            <p className="text-white/60 text-[10px] font-bold tracking-widest mt-1">Institutional record modification</p>
          </div>
          <BookFormContent bookForm={bookForm} setBookForm={setBookForm} />
          <DialogFooter className="p-8 bg-slate-50/50 border-t border-slate-100">
            <Button 
              onClick={handleUpdateBook} 
              disabled={isProcessing} 
              className="w-full h-14 bg-secondary text-white font-bold text-xs tracking-widest rounded-xl shadow-xl shadow-secondary/20 hover:scale-[1.01] transition-all"
            >
              {isProcessing ? <Loader2 className="animate-spin h-5 w-5" /> : "Complete archival sync"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BookFormContent({ bookForm, setBookForm }: { bookForm: any, setBookForm: any }) {
  return (
    <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Title</Label>
          <Input 
            placeholder="Enter resource title" 
            className="h-11 bg-slate-50 border-none rounded-lg" 
            value={bookForm.title} 
            onChange={e => setBookForm({...bookForm, title: e.target.value})} 
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Author</Label>
          <Input 
            placeholder="Enter author name" 
            className="h-11 bg-slate-50 border-none rounded-lg" 
            value={bookForm.author} 
            onChange={e => setBookForm({...bookForm, author: e.target.value})} 
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">ISBN</Label>
          <Input 
            placeholder="e.g. 978-3-16-148410-0" 
            className="h-11 bg-slate-50 border-none rounded-lg" 
            value={bookForm.isbn} 
            onChange={e => setBookForm({...bookForm, isbn: e.target.value})} 
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Category / Type</Label>
          <Select value={bookForm.type} onValueChange={v => setBookForm({...bookForm, type: v})}>
            <SelectTrigger className="h-11 bg-slate-50 border-none rounded-lg text-xs font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="book">Standard book</SelectItem>
              <SelectItem value="periodical">Periodical</SelectItem>
              <SelectItem value="academic paper">Academic paper</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Call number</Label>
          <Input 
            placeholder="e.g. QA76.73.J38" 
            className="h-11 bg-slate-50 border-none rounded-lg font-mono" 
            value={bookForm.callNumber} 
            onChange={e => setBookForm({...bookForm, callNumber: e.target.value})} 
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Physical location</Label>
          <Input 
            placeholder="e.g. Stack A-12" 
            className="h-11 bg-slate-50 border-none rounded-lg" 
            value={bookForm.location} 
            onChange={e => setBookForm({...bookForm, location: e.target.value})} 
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Quantity</Label>
          <Input 
            type="number" 
            placeholder="Stock units" 
            className="h-11 bg-slate-50 border-none rounded-lg" 
            value={bookForm.quantity} 
            onChange={e => setBookForm({...bookForm, quantity: parseInt(e.target.value) || 0})} 
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold tracking-widest text-slate-400">Resource image path</Label>
          <div className="relative">
            <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
            <Input 
              placeholder="Enter cover image URL" 
              className="h-11 pl-10 bg-slate-50 border-none rounded-lg" 
              value={bookForm.imageUrl} 
              onChange={e => setBookForm({...bookForm, imageUrl: e.target.value})} 
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold tracking-widest text-slate-400">Archival summary</Label>
        <Textarea 
          placeholder="Brief institutional summary of the resource..." 
          className="min-h-[120px] bg-slate-50 border-none rounded-xl text-sm leading-relaxed" 
          value={bookForm.summary} 
          onChange={e => setBookForm({...bookForm, summary: e.target.value})} 
        />
      </div>
    </div>
  );
}
