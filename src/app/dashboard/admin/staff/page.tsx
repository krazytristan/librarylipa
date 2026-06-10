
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
  Pencil,
  ShieldAlert,
  Info,
  KeyRound,
  Mail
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
import { useFirestore, useCollection, useUser, useDoc, useAuth } from "@/firebase";
import { collection, updateDoc, doc, query, orderBy, addDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function UserManagementPage() {
  const { user: currentUser } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isResetting, setIsResetting] = useState<string | null>(null);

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
    allUsers.forEach(u => {
      const email = u.email?.toLowerCase();
      if (email) map.set(email, u);
    });
    return Array.from(map.values());
  }, [allUsers]);

  const handleAddUser = async () => {
    if (!db || !newUser.email || !newUser.displayName) return;
    const exists = allUsers?.some(u => u.email?.toLowerCase() === newUser.email.toLowerCase());
    if (exists) {
      toast({ variant: "destructive", title: "Registration Error", description: "Email already exists in registry." });
      return;
    }
    setIsAdding(true);
    addDoc(collection(db, "users"), { 
      ...newUser, 
      createdAt: serverTimestamp(), 
      email: newUser.email.toLowerCase() 
    })
      .then(() => {
        toast({ title: "Member Registered", description: "Record created. Member must now register to set their password." });
        setNewUser({ displayName: "", email: "", studentId: "", role: "student", course: "" });
        setIsAddOpen(false);
      })
      .catch((err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'users', operation: 'create', requestResourceData: newUser }));
      })
      .finally(() => setIsAdding(false));
  };

  const handleUpdateUser = async () => {
    if (!db || !editingUser) return;
    setIsUpdating(editingUser.id);
    updateDoc(doc(db, "users", editingUser.id), editFormData)
      .then(() => {
        toast({ title: "Updated", description: "User profile synchronized." });
        setIsEditOpen(false);
      })
      .catch(() => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${editingUser.id}`, operation: 'update', requestResourceData: editFormData }));
      })
      .finally(() => setIsUpdating(null));
  };

  const handleDeleteUser = async (targetUserId: string) => {
    if (!db) return;
    deleteDoc(doc(db, "users", targetUserId))
      .then(() => toast({ title: "Deleted", description: "Member record removed." }))
      .catch(() => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${targetUserId}`, operation: 'delete' }));
      });
  };

  const handleSendResetEmail = async (email: string, userId: string) => {
    if (!auth || !email) return;
    setIsResetting(userId);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({ title: "Reset Link Sent", description: `A password setup email has been dispatched to ${email}.` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setIsResetting(null);
    }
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

  const isSuperAdmin = profile?.role === 'admin' || currentUser?.email?.toLowerCase() === 'admin@ama.edu.ph';

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  if (!isSuperAdmin) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-primary">Access Denied</h2>
      <p className="text-slate-400 text-sm">User Management is restricted to root administrators.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Institutional Registry</h1>
          <p className="text-muted-foreground font-medium text-sm">Manage member access, roles, and security protocols.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
              <UserPlus className="h-5 w-5" /> Add New Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Register Member</DialogTitle>
              <DialogDescription>Add a student or staff record to the database.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex gap-3 items-start">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                  <strong>Password Policy:</strong> For security, the system doesn't allow admins to set passwords. Newly added members must click "Register" on the login page to set their credentials.
                </p>
              </div>
              <div className="space-y-4">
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
            </div>
            <DialogFooter>
              <Button onClick={handleAddUser} disabled={isAdding} className="w-full h-12 font-bold uppercase tracking-widest text-[11px]">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete Registry"}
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
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Display Name</label>
              <Input value={editFormData.displayName} onChange={e => setEditFormData({...editFormData, displayName: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Institutional ID</label>
              <Input value={editFormData.studentId} onChange={e => setEditFormData({...editFormData, studentId: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Institutional Role</label>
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
            <Button onClick={handleUpdateUser} className="w-full h-12 font-bold uppercase text-[11px]" disabled={isUpdating === editingUser?.id}>
              {isUpdating === editingUser?.id ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-2xl">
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
                <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Member Identity</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Role</TableHead>
                <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" /></TableCell></TableRow>
              ) : filteredUsers.map((member) => (
                <TableRow key={member.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                  <TableCell className="pl-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-primary">{member.displayName || "Member"}</span>
                      <span className="text-[10px] font-mono text-slate-400">{member.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.role === 'admin' ? 'default' : 'secondary'} className="text-[9px] uppercase font-bold tracking-widest px-3">
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    {member.email?.toLowerCase() !== 'admin@ama.edu.ph' && member.uid !== currentUser?.uid && (
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-300 hover:text-primary h-8 w-8" 
                          onClick={() => handleSendResetEmail(member.email, member.id)}
                          disabled={isResetting === member.id}
                        >
                          {isResetting === member.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary h-8 w-8" onClick={() => openEdit(member)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-slate-300 hover:text-destructive h-8 w-8"><Trash2 className="h-3.5 w-3.5" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-destructive" /> Permanent Deletion</AlertDialogTitle>
                              <AlertDialogDescription>Remove {member.displayName} from the institutional database? This action is irreversible.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Abort</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(member.id)} className="bg-destructive hover:bg-destructive/90">Confirm Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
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
