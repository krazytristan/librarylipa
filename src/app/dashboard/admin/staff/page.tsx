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
  UserCheck,
  UserMinus,
  Pencil,
  Mail,
  ShieldAlert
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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

  const [newUser, setNewUser] = useState({
    displayName: "",
    email: "",
    studentId: "",
    role: "student",
    course: ""
  });

  const [editFormData, setEditFormData] = useState({
    displayName: "",
    studentId: "",
    course: "",
    role: "student"
  });

  const userRef = useMemo(() => {
    if (!db || !currentUser) return null;
    return doc(db, "users", currentUser.uid);
  }, [db, currentUser]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const usersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "users"), orderBy("email", "asc"));
  }, [db]);

  const { data: allUsers, loading: usersLoading } = useCollection<any>(usersQuery);

  const uniqueUsers = useMemo(() => {
    if (!allUsers) return [];
    const map = new Map<string, any>();
    const rolePriority: Record<string, number> = { admin: 3, librarian: 2, student: 1 };

    allUsers.forEach(u => {
      const email = u.email?.toLowerCase();
      if (!email) return;
      
      const existing = map.get(email);
      const currentPriority = rolePriority[u.role] || 0;
      const existingPriority = existing ? (rolePriority[existing.role] || 0) : -1;

      if (currentPriority > existingPriority) {
        map.set(email, u);
      }
    });
    
    return Array.from(map.values());
  }, [allUsers]);

  const handleAddUser = async () => {
    if (!db || !newUser.email || !newUser.displayName) return;
    const exists = allUsers?.some(u => u.email?.toLowerCase() === newUser.email.toLowerCase());
    if (exists) {
      toast({ variant: "destructive", title: "Registration Failed", description: "Email already exists in institutional records." });
      return;
    }
    setIsAdding(true);
    addDoc(collection(db, "users"), { ...newUser, createdAt: serverTimestamp(), email: newUser.email.toLowerCase() })
      .then(() => {
        toast({ title: "Registered", description: `${newUser.displayName} added.` });
        setNewUser({ displayName: "", email: "", studentId: "", role: "student", course: "" });
        setIsAddOpen(false);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'users', operation: 'create', requestResourceData: newUser }));
      })
      .finally(() => setIsAdding(false));
  };

  const handleUpdateUser = async () => {
    if (!db || !editingUser) return;
    setIsUpdating(editingUser.id);
    updateDoc(doc(db, "users", editingUser.id), editFormData)
      .then(() => {
        toast({ title: "Updated", description: "Member profile synchronized." });
        setIsEditOpen(false);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${editingUser.id}`, operation: 'update', requestResourceData: editFormData }));
      })
      .finally(() => setIsUpdating(null));
  };

  const handleDeleteUser = async (targetUserId: string) => {
    if (!db) return;
    deleteDoc(doc(db, "users", targetUserId))
      .then(() => toast({ title: "Deleted", description: "Member removed from database." }))
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${targetUserId}`, operation: 'delete' }));
      });
  };

  const openEdit = (user: any) => {
    setEditingUser(user);
    setEditFormData({ 
      displayName: user.displayName || "", 
      studentId: user.studentId || "", 
      course: user.course || "",
      role: user.role || "student"
    });
    setIsEditOpen(true);
  };

  const filteredUsers = uniqueUsers.filter(u => 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.displayName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isSuperAdmin = profile?.role === 'admin' || currentUser?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isSuperAdmin) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-primary">Access Restricted</h2>
      <p className="text-slate-400 text-sm">User Management is reserved for root administrators.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">User Management</h1>
          <p className="text-muted-foreground font-medium text-sm">Create, update, and manage institutional member accounts.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
              <UserPlus className="h-5 w-5" /> Register Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Institutional Registration</DialogTitle>
              <DialogDescription>Add a new member to the campus library database.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Full Name" value={newUser.displayName} onChange={e => setNewUser({...newUser, displayName: e.target.value})} />
              <Input placeholder="Institutional Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              <Input placeholder="Student/Employee ID" value={newUser.studentId} onChange={e => setNewUser({...newUser, studentId: e.target.value})} />
              <Select value={newUser.role} onValueChange={v => setNewUser({...newUser, role: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="librarian">Librarian</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button onClick={handleAddUser} disabled={isAdding} className="w-full h-12">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete Registration"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Member Profile</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Display Name</label>
              <Input value={editFormData.displayName} onChange={e => setEditFormData({...editFormData, displayName: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Institutional ID</label>
              <Input value={editFormData.studentId} onChange={e => setEditFormData({...editFormData, studentId: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Institutional Role</label>
              <Select value={editFormData.role} onValueChange={v => setEditFormData({...editFormData, role: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="librarian">Librarian</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdateUser} className="w-full h-12" disabled={isUpdating === editingUser?.id}>
              {isUpdating === editingUser?.id ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between bg-white border-b border-slate-50 px-6 py-5 gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search member registry..." className="pl-10 h-11 bg-slate-50 border-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Member Identity & Email</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Role</TableHead>
                <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" /></TableCell></TableRow>
              ) : filteredUsers.map((member) => (
                <TableRow key={member.id} className="hover:bg-slate-50/50 border-slate-50">
                  <TableCell className="pl-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-primary">{member.displayName || "Member"}</span>
                      <span className="text-[10px] font-mono text-slate-400">{member.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.role === 'admin' ? 'default' : 'secondary'} className="text-[9px] uppercase font-bold tracking-widest">
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    {member.uid !== currentUser?.uid && member.email?.toLowerCase() !== 'admin@ama.edu.ph' && (
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-primary" onClick={() => openEdit(member)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-destructive" /> Confirm Deletion</AlertDialogTitle>
                              <AlertDialogDescription>Permanently remove {member.displayName} and all associated records from the institution?</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Abort</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(member.id)} className="bg-destructive hover:bg-destructive/90">Permanently Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && !usersLoading && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12 text-slate-400 font-bold uppercase tracking-widest text-[10px]">No matching records found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}