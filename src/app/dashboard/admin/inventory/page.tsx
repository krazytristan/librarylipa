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
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { 
  Plus, 
  Search, 
  Loader2,
  Trash2,
  Lock,
  Pencil,
  BookOpen,
  Image as ImageIcon,
  Hash
} from "lucide-react";
import Image from "next/image";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, query, orderBy, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function InventoryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<any>(null);

  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  const [newBook, setNewBook] = useState({
    title: "", author: "", isbn: "", type: "book",
    callNumber: "", location: "General Stacks",
    status: "available", summary: "", imageUrl: "", quantity: 1
  });

  const [editFormData, setEditFormData] = useState<any>({});

  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const catalogQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "catalog"), orderBy("title", "asc"));
  }, [db]);

  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);

  const handleAddBook = async () => {
    if (!db || !newBook.title) return;
    setIsAdding(true);
    addDoc(collection(db, "catalog"), {
      ...newBook,
      quantity: Number(newBook.quantity)
    })
      .then(() => {
        toast({ title: "Resource Added", description: `${newBook.title} is now in the catalog.` });
        setNewBook({ title: "", author: "", isbn: "", type: "book", callNumber: "", location: "General Stacks", status: "available", summary: "", imageUrl: "", quantity: 1 });
        setIsAddOpen(false);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'catalog', operation: 'create', requestResourceData: newBook }));
      })
      .finally(() => setIsAdding(false));
  };

  const handleUpdateBook = async () => {
    if (!db || !editingBook) return;
    setIsUpdating(true);
    const updateData = {
      ...editFormData,
      quantity: Number(editFormData.quantity)
    };
    updateDoc(doc(db, "catalog", editingBook.id), updateData)
      .then(() => {
        toast({ title: "Resource Updated", description: "Catalog synchronized." });
        setIsEditOpen(false);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `catalog/${editingBook.id}`, operation: 'update', requestResourceData: updateData }));
      })
      .finally(() => setIsUpdating(false));
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    deleteDoc(doc(db, "catalog", id))
      .then(() => toast({ title: "Deleted", description: "Resource removed." }))
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `catalog/${id}`, operation: 'delete' }));
      });
  };

  const openEdit = (book: any) => {
    setEditingBook(book);
    setEditFormData({ ...book });
    setIsEditOpen(true);
  };

  const filteredCatalog = catalog?.filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.author?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isStaff = profile?.role === 'admin' || profile?.role === 'librarian' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isStaff) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-primary">Access Denied</h2>
      <p className="text-slate-400 text-sm">Inventory Control is restricted to authorized personnel.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Inventory Control</h1>
          <p className="text-muted-foreground font-medium text-sm">Manage institutional volumes and circulation status.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
              <Plus className="h-5 w-5" /> Add Resource
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Register New Resource</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Resource Title" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} />
              <Input placeholder="Primary Author" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} />
              <Input placeholder="Image URL (Optional)" value={newBook.imageUrl} onChange={e => setNewBook({...newBook, imageUrl: e.target.value})} />
              <Input placeholder="ISBN / Reference" value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} />
              <Input placeholder="Call Number" value={newBook.callNumber} onChange={e => setNewBook({...newBook, callNumber: e.target.value})} />
              <div className="flex items-center gap-3">
                <Hash className="h-4 w-4 text-slate-400" />
                <Input type="number" placeholder="Quantity in Stock" value={newBook.quantity} onChange={e => setNewBook({...newBook, quantity: parseInt(e.target.value)})} />
              </div>
              <Select value={newBook.type} onValueChange={v => setNewBook({...newBook, type: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="book">Book</SelectItem>
                  <SelectItem value="periodical">Periodical</SelectItem>
                  <SelectItem value="academic paper">Academic Paper</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button onClick={handleAddBook} disabled={isAdding} className="w-full h-12 font-bold uppercase tracking-widest text-[11px]">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete Entry"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Resource Details</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <Input placeholder="Title" value={editFormData.title} onChange={e => setEditFormData({...editFormData, title: e.target.value})} />
            <Input placeholder="Author" value={editFormData.author} onChange={e => setEditFormData({...editFormData, author: e.target.value})} />
            <Input placeholder="Image URL" value={editFormData.imageUrl} onChange={e => setEditFormData({...editFormData, imageUrl: e.target.value})} />
            <Input placeholder="Call Number" value={editFormData.callNumber} onChange={e => setEditFormData({...editFormData, callNumber: e.target.value})} />
            <div className="flex items-center gap-3">
              <Hash className="h-4 w-4 text-slate-400" />
              <Input type="number" placeholder="Quantity" value={editFormData.quantity} onChange={e => setEditFormData({...editFormData, quantity: e.target.value})} />
            </div>
            <Select value={editFormData.status} onValueChange={v => setEditFormData({...editFormData, status: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="borrowed">Borrowed</SelectItem>
                <SelectItem value="reserved">Reserved</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdateBook} disabled={isUpdating} className="w-full h-12 font-bold uppercase tracking-widest text-[11px]">
              {isUpdating ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-slate-50 px-6 py-5">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search catalog records..." className="pl-10 h-11 bg-slate-50 border-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Visual</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Resource Information</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-center">Qty</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Status</TableHead>
                <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalogLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" /></TableCell></TableRow>
              ) : filteredCatalog.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                  <TableCell className="pl-6">
                    <div className="relative h-12 w-9 rounded-md overflow-hidden bg-slate-100 shadow-sm border border-slate-200">
                      <Image 
                        src={item.imageUrl || defaultBookCover} 
                        alt={item.title} 
                        fill 
                        className="object-cover"
                        data-ai-hint="book cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-primary">{item.title}</span>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">{item.callNumber || "NO-REF"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="text-xs font-bold text-slate-600">{item.quantity || 0}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.status === 'available' ? 'default' : 'secondary'} className={`text-[9px] uppercase font-bold tracking-widest ${item.status === 'available' ? 'bg-green-600' : 'bg-amber-500'}`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary h-8 w-8" onClick={() => openEdit(item)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-destructive h-8 w-8"><Trash2 className="h-3.5 w-3.5" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>Delete Resource?</AlertDialogTitle><AlertDialogDescription>Permanently remove {item.title} from institutional records?</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Abort</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(item.id)} className="bg-destructive hover:bg-destructive/90">Remove Permanently</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
