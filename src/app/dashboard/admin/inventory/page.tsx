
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
  Pencil
} from "lucide-react";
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

  const [newBook, setNewBook] = useState({
    title: "", author: "", isbn: "", type: "book",
    callNumber: "", location: "General Stacks",
    status: "available", summary: ""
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
    addDoc(collection(db, "catalog"), newBook)
      .then(() => {
        toast({ title: "Resource Added", description: `${newBook.title} is now in the catalog.` });
        setNewBook({ title: "", author: "", isbn: "", type: "book", callNumber: "", location: "General Stacks", status: "available", summary: "" });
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
    updateDoc(doc(db, "catalog", editingBook.id), editFormData)
      .then(() => {
        toast({ title: "Resource Updated", description: "Catalog synchronized." });
        setIsEditOpen(false);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `catalog/${editingBook.id}`, operation: 'update', requestResourceData: editFormData }));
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
      <p className="text-slate-400 text-sm">Inventory is restricted to authorized staff.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Inventory Control</h1>
          <p className="text-muted-foreground font-medium">Manage library resources and availability.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
              <Plus className="h-5 w-5" /> Add Resource
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Register New Volume</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Title" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} />
              <Input placeholder="Author" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} />
              <Input placeholder="Call Number" value={newBook.callNumber} onChange={e => setNewBook({...newBook, callNumber: e.target.value})} />
              <Select value={newBook.status} onValueChange={v => setNewBook({...newBook, status: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="borrowed">Borrowed</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button onClick={handleAddBook} disabled={isAdding} className="w-full h-12">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Finalize Acquisition"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Resource Metadata</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <Input placeholder="Title" value={editFormData.title} onChange={e => setEditFormData({...editFormData, title: e.target.value})} />
            <Input placeholder="Author" value={editFormData.author} onChange={e => setEditFormData({...editFormData, author: e.target.value})} />
            <Input placeholder="Call Number" value={editFormData.callNumber} onChange={e => setEditFormData({...editFormData, callNumber: e.target.value})} />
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
            <Button onClick={handleUpdateBook} disabled={isUpdating} className="w-full h-12">
              {isUpdating ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-slate-50 px-6 py-5">
          <div className="relative w-64 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search catalog..." className="pl-10 h-11 bg-slate-50 border-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Resource & Call Number</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Status</TableHead>
                <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Control</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalogLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" /></TableCell></TableRow>
              ) : filteredCatalog.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="pl-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-primary">{item.title}</span>
                      <span className="text-[10px] font-mono text-slate-400 uppercase">{item.callNumber || "NO-CALL-NO"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.status === 'available' ? 'default' : 'secondary'} className={`text-[9px] uppercase font-bold tracking-widest ${item.status === 'available' ? 'bg-green-600' : 'bg-amber-500'}`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary" onClick={() => openEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>Delete Resource?</AlertDialogTitle><AlertDialogDescription>This will permanently remove {item.title}.</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Abort</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(item.id)} className="bg-destructive">Confirm</AlertDialogAction>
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
