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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Search, 
  Loader2,
  Lock,
  UserPlus,
  Trash2,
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
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, updateDoc, doc, query, orderBy, addDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function UserManagementPage() {
  const { user: currentUser } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const [newUser, setNewUser] = useState({ displayName: "", email: "", studentId: "", role: "student" });
  const [editFormData, setEditFormData] = useState({ displayName: "", studentId: "", role: "student" });

  const userRef = useMemo(() => (db && currentUser ? doc(db, "users", currentUser.uid) : null), [db, currentUser]);
  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const usersQuery = useMemo(() => db ? query(collection(db, "users"), orderBy("email", "asc")) : null, [db]);
  const { data: allUsers, loading: usersLoading } = useCollection<any>(usersQuery);

  const uniqueUsers = useMemo(() => {
    if (!allUsers) return [];
    const map = new Map<string, any>();
    allUsers.forEach(u => map.set(u.email?.toLowerCase(), u));
    return Array.from(map.values());
  }, [allUsers]);

  const handleAddUser = async () => {
    if (!db || !newUser.email) return;
    setIsAdding(true);
    addDoc(collection(db, "users"), { ...newUser, createdAt: serverTimestamp(), email: newUser.email.toLowerCase() })
      .then(() => {
        toast({ title: "Registered", description: "Member record created." });
        setNewUser({ displayName: "", email: "", studentId: "", role: "student" });
        setIsAddOpen(false);
      })
      .finally(() => setIsAdding(false));
  };

  const handleUpdateUser = async () => {
    if (!db || !editingUser) return;
    setIsUpdating(editingUser.id);
    updateDoc(doc(db, "users", editingUser.id), editFormData)
      .then(() => {
        toast({ title: "Updated", description: "User synchronized." });
        setIsEditOpen(true);
      })
      .finally(() => setIsUpdating(null));
  };

  const filteredUsers = uniqueUsers.filter(u => u.email?.toLowerCase().includes(searchTerm.toLowerCase()));

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isAdmin = profile?.role === 'admin' || currentUser?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isAdmin) return <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6"><Lock className="h-12 w-12 text-primary opacity-20 mb-4" /><h2 className="text-2xl font-bold text-primary">Access Denied</h2></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Institutional Registry</h1>
          <p className="text-muted-foreground font-medium text-xs">Manage campus access and member roles.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild><Button className="gap-2 h-11 bg-primary"><UserPlus className="h-4 w-4" /> Add Member</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Register Member</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Full Name" value={newUser.displayName} onChange={e => setNewUser({...newUser, displayName: e.target.value})} />
              <Input placeholder="Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              <Input placeholder="ID Number" value={newUser.studentId} onChange={e => setNewUser({...newUser, studentId: e.target.value})} />
              <Select value={newUser.role} onValueChange={v => setNewUser({...newUser, role: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="student">Student</SelectItem><SelectItem value="librarian">Librarian</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent>
              </Select>
            </div>
            <DialogFooter><Button onClick={handleAddUser} disabled={isAdding} className="w-full">{isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete Registry"}</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm rounded-lg overflow-hidden">
        <CardHeader className="bg-white border-b border-slate-50 p-6">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
            <Input placeholder="Search registry..." className="pl-10 h-10 bg-slate-50 border-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest pl-6">Member</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Role</TableHead>
                <TableHead className="text-right pr-6 text-[10px] font-bold uppercase tracking-widest">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="animate-spin h-6 w-6 mx-auto opacity-20" /></TableCell></TableRow> : filteredUsers.map(member => (
                <TableRow key={member.id} className="hover:bg-slate-50/50">
                  <TableCell className="pl-6 py-4"><div className="flex flex-col"><span className="font-bold text-sm text-primary">{member.displayName}</span><span className="text-[10px] text-slate-400">{member.email}</span></div></TableCell>
                  <TableCell><Badge variant="secondary" className="text-[9px] font-bold uppercase">{member.role}</Badge></TableCell>
                  <TableCell className="text-right pr-6"><Button variant="ghost" size="icon" onClick={() => { setEditingUser(member); setEditFormData({ displayName: member.displayName || "", studentId: member.studentId || "", role: member.role || "student" }); setIsEditOpen(true); }} className="h-8 w-8 text-slate-300 hover:text-primary"><Pencil className="h-3.5 w-3.5" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
