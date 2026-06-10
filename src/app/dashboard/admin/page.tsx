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
  Package, 
  Plus, 
  Search, 
  ArrowUpRight, 
  ShieldCheck, 
  Loader2,
  Trash2,
  Lock
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // User Role Check
  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Firestore Collection
  const catalogQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "catalog"), orderBy("title", "asc"));
  }, [db]);

  const { data: catalog, loading: catalogLoading } = useCollection<any>(catalogQuery);

  // New Book State
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    isbn: "",
    type: "book",
    callNumber: "",
    location: "General Stacks",
    status: "available",
    summary: ""
  });

  const handleAddBook = async () => {
    if (!db || !newBook.title) return;
    setIsAdding(true);
    
    addDoc(collection(db, "catalog"), newBook)
      .then(() => {
        toast({ title: "Resource Added", description: `${newBook.title} is now in the catalog.` });
        setNewBook({
          title: "", author: "", isbn: "", type: "book",
          callNumber: "", location: "General Stacks",
          status: "available", summary: ""
        });
      })
      .catch(async (err) => {
        const permsError = new FirestorePermissionError({
          path: 'catalog',
          operation: 'create',
          requestResourceData: newBook
        });
        errorEmitter.emit('permission-error', permsError);
      })
      .finally(() => setIsAdding(false));
  };

  const handleDelete = (id: string, title: string) => {
    if (!db) return;
    deleteDoc(doc(db, "catalog", id))
      .then(() => {
        toast({ title: "Deleted", description: `${title} removed from catalog.` });
      })
      .catch(async () => {
        const permsError = new FirestorePermissionError({
          path: `catalog/${id}`,
          operation: 'delete'
        });
        errorEmitter.emit('permission-error', permsError);
      });
  };

  const filteredCatalog = catalog?.filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.callNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  // Security Gate
  if (profile?.role !== 'admin' && user?.email?.toLowerCase() !== 'admin@ama.edu.ph') {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4 font-sans text-center px-6">
        <div className="bg-primary/5 p-6 rounded-3xl mb-4">
          <Lock className="h-12 w-12 text-primary opacity-20" />
        </div>
        <h2 className="text-2xl font-bold text-primary tracking-tight">Institutional Access Denied</h2>
        <p className="text-slate-400 text-sm font-medium max-w-sm">Inventory controls are restricted to verified librarians and administrative staff.</p>
        <div className="pt-4">
          <Badge variant="outline" className="text-[10px] font-bold text-slate-300 uppercase tracking-widest px-4 py-1.5 border-slate-200">
            Auth: {user?.email}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Inventory Control</h1>
          <p className="text-muted-foreground font-medium">Librarian dashboard for collection management.</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
              <Plus className="h-5 w-5" /> Add New Resource
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-primary font-bold">Register New Volume</DialogTitle>
              <DialogDescription>Add a new item to the AMALipa digital catalog.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Title</label>
                  <Input value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} placeholder="e.g. Design Patterns" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Author</label>
                  <Input value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} placeholder="e.g. Erich Gamma" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Call Number</label>
                  <Input value={newBook.callNumber} onChange={e => setNewBook({...newBook, callNumber: e.target.value})} placeholder="QA76.64" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">ISBN</label>
                  <Input value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} placeholder="978-..." />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">Brief Summary</label>
                <Input value={newBook.summary} onChange={e => setNewBook({...newBook, summary: e.target.value})} placeholder="Brief description..." />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddBook} disabled={isAdding} className="w-full h-12">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Finalize Acquisition"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InventoryStat label="Total Volume" value={catalog?.length.toString() || "..."} change="+4 this week" />
        <InventoryStat label="Available" value={catalog?.filter(b => b.status === 'available').length.toString() || "..."} change="In Stock" />
        <InventoryStat label="System Status" value="Secure" change="Institutional Active" isSecure />
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-slate-50 px-6 py-5">
          <div>
            <CardTitle className="text-xl font-bold">Collection Master List</CardTitle>
            <CardDescription className="font-medium">Manage stock levels, location, and conditions.</CardDescription>
          </div>
          <div className="relative w-64 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search catalog..." 
              className="pl-10 h-11 bg-slate-50 border-none" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-xs uppercase tracking-widest pl-6">Resource & Call Number</TableHead>
                <TableHead className="font-bold text-xs uppercase tracking-widest">Location</TableHead>
                <TableHead className="font-bold text-xs uppercase tracking-widest">Status</TableHead>
                <TableHead className="text-right pr-6 font-bold text-xs uppercase tracking-widest">Control</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalogLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" />
                  </TableCell>
                </TableRow>
              ) : filteredCatalog.length > 0 ? (
                filteredCatalog.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="pl-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-primary">{item.title}</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-tighter">{item.callNumber || "NO-CALL-NO"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                        <span className="text-sm font-bold text-slate-600">{item.location}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.status === 'available' ? 'default' : 'secondary'} className={`text-[10px] uppercase font-bold tracking-widest ${item.status === 'available' ? 'bg-green-600' : 'bg-amber-500'}`}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-slate-300 hover:text-destructive transition-colors"
                        onClick={() => handleDelete(item.id, item.title)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-20 text-slate-400 font-bold uppercase tracking-widest text-[10px] italic">
                    No resources found in the archives.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function InventoryStat({ label, value, change, isSecure = false }: { label: string, value: string, change: string, isSecure?: boolean }) {
  return (
    <Card className="bg-white border-none shadow-lg">
      <CardContent className="pt-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
            <h3 className="text-3xl font-bold mt-1 text-primary">{value}</h3>
          </div>
          <div className={`p-2.5 rounded-xl ${isSecure ? 'bg-green-50' : 'bg-primary/5'}`}>
            <Package className={`h-5 w-5 ${isSecure ? 'text-green-600' : 'text-primary'}`} />
          </div>
        </div>
        <div className="flex items-center gap-1 mt-4">
          <ArrowUpRight className="h-3 w-3 text-accent" />
          <span className="text-[10px] font-bold text-accent uppercase tracking-widest">{change}</span>
        </div>
      </CardContent>
    </Card>
  );
}