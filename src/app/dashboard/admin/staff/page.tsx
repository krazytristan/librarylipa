'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Loader2,
  Lock,
  UserPlus,
  Pencil,
  ShieldCheck,
  Mail,
  UsersRound,
  IdCard,
  Trash2,
  AlertCircle
} from "lucide-react";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, updateDoc, doc, query, orderBy, addDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function UserManagementPage() {
  const { user: currentUser } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userToDelete, setUserToDelete] = useState<any>(null);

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
    addDoc(collection(db, "users"), { 
      ...newUser, 
      createdAt: serverTimestamp(), 
      email: newUser.email.toLowerCase() 
    })
      .then(() => {
        toast({ title: "Registered", description: "Member record established." });
        setNewUser({ displayName: "", email: "", studentId: "", role: "student" });
        setIsAddOpen(false);
      })
      .finally(() => setIsAdding(false));
  };

  const handleUpdateUser = async () => {
    if (!db || !editingUser) return;
    updateDoc(doc(db, "users", editingUser.id), editFormData)
      .then(() => {
        toast({ title: "Updated", description: "Member profile synchronized." });
        setIsEditOpen(false);
      });
  };

  const handleDeleteUser = async () => {
    if (!db || !userToDelete) return;
    deleteDoc(doc(db, "users", userToDelete.id))
      .then(() => {
        toast({ title: "Removed", description: "Archival record purged." });
        setUserToDelete(null);
      })
      .catch(() => {
        toast({ variant: "destructive", title: "Error", description: "Purge sequence failed." });
      });
  };

  const filteredUsers = uniqueUsers.filter(u => u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()));

  if (profileLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/20" /></div>;

  const isAdmin = profile?.role === 'admin' || currentUser?.email?.toLowerCase() === 'admin@ama.edu.ph';
  if (!isAdmin) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-6">
      <Lock className="h-12 w-12 text-primary opacity-20 mb-4" />
      <h2 className="text-2xl font-bold text-secondary tracking-tight">Access restricted</h2>
      <p className="text-slate-400 text-sm mt-1 font-medium">Administrative credentials required.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-6xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">User management</h1>
          <div className="flex items-center gap-2 text-slate-400 font-bold text-xs tracking-tight">
            <UsersRound className="h-3.5 w-3.5 text-primary" />
            Institutional access control
          </div>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="h-11 px-6 rounded-xl font-bold text-xs gap-2 shadow-lg shadow-primary/10 transition-all hover:scale-[1.01]">
              <UserPlus className="h-4 w-4" /> Add member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
            <div className="bg-primary p-10 text-white">
              <DialogTitle className="text-xl font-bold text-white">Register member</DialogTitle>
              <p className="text-white/60 text-xs font-bold tracking-tight mt-1 uppercase">Institutional profile establishment</p>
            </div>
            <div className="p-10 space-y-6">
              <div className="space-y-2">
                <Input placeholder="Full name" className="h-12 bg-slate-50 border-none rounded-xl text-sm" value={newUser.displayName} onChange={e => setNewUser({...newUser, displayName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Input placeholder="Institutional email" className="h-12 bg-slate-50 border-none rounded-xl text-sm" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Input placeholder="Id number" className="h-12 bg-slate-50 border-none rounded-xl text-sm font-mono" value={newUser.studentId} onChange={e => setNewUser({...newUser, studentId: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Select value={newUser.role} onValueChange={v => setNewUser({...newUser, role: v})}>
                  <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="librarian">Librarian</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="p-10 bg-slate-50 border-t border-slate-100">
              <Button onClick={handleAddUser} disabled={isAdding} className="w-full h-12 rounded-xl font-bold text-xs bg-primary shadow-lg shadow-primary/10">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete registration"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
        <div className="p-8 border-b border-slate-50">
          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search registry..." className="pl-12 h-12 bg-slate-50 border-none rounded-xl text-sm shadow-inner transition-all focus:ring-primary/5" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <div className="p-0">
          {usersLoading ? (
            <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
          ) : filteredUsers.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {filteredUsers.map(member => (
                <div key={member.id} className="flex flex-col md:flex-row md:items-center justify-between p-8 hover:bg-slate-50/50 transition-all gap-8 group">
                  <div className="flex items-center gap-8 min-w-0">
                    <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-50 transition-colors group-hover:bg-primary group-hover:text-white">
                      <ShieldCheck className="h-6 w-6 text-slate-400 group-hover:text-white" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-secondary text-base truncate">{member.displayName || "Member"}</p>
                      <div className="flex flex-wrap items-center gap-6">
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-2 italic"><Mail className="h-3.5 w-3.5 opacity-50" /> {member.email}</span>
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-2"><IdCard className="h-3.5 w-3.5 opacity-50" /> {member.studentId || "No Id"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-10 shrink-0">
                    <Badge variant="secondary" className="bg-slate-50 text-slate-500 border-slate-100 px-5 py-2 rounded-xl text-[10px] font-bold tracking-tight shadow-sm">
                      {member.role}
                    </Badge>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => { setEditingUser(member); setEditFormData({ displayName: member.displayName || "", studentId: member.studentId || "", role: member.role || "student" }); setIsEditOpen(true); }} 
                        className="h-11 w-11 text-slate-200 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                      >
                        <Pencil className="h-5 w-5" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setUserToDelete(member)}
                        className="h-11 w-11 text-slate-200 hover:text-destructive hover:bg-destructive/5 rounded-xl transition-all"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-32 text-center flex flex-col items-center gap-4">
              <UsersRound className="h-12 w-12 text-slate-100" />
              <p className="text-xs font-bold text-slate-300 uppercase tracking-widest italic">Registry clear</p>
            </div>
          )}
        </div>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          <div className="bg-secondary p-10 text-white">
            <DialogTitle className="text-xl font-bold text-white">Edit member</DialogTitle>
            <p className="text-white/60 text-xs font-bold tracking-tight mt-1 uppercase">Institutional profile modification</p>
          </div>
          <div className="p-10 space-y-6">
            <div className="space-y-2">
              <Input placeholder="Full name" className="h-12 bg-slate-50 border-none rounded-xl text-sm" value={editFormData.displayName} onChange={e => setEditFormData({...editFormData, displayName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Input placeholder="Id number" className="h-12 bg-slate-50 border-none rounded-xl text-sm font-mono" value={editFormData.studentId} onChange={e => setEditFormData({...editFormData, studentId: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Select value={editFormData.role} onValueChange={v => setEditFormData({...editFormData, role: v})}>
                <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="librarian">Librarian</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="p-10 bg-slate-50 border-t border-slate-100">
            <Button onClick={handleUpdateUser} className="w-full h-12 rounded-xl font-bold text-xs bg-secondary shadow-lg shadow-secondary/10">
              Sync profile changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
        <AlertDialogContent className="max-w-md p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          <div className="bg-destructive/10 p-10 text-center flex flex-col items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
              <Trash2 className="h-8 w-8" />
            </div>
            <AlertDialogHeader className="text-center">
              <AlertDialogTitle className="text-xl font-bold text-secondary">Purge member record?</AlertDialogTitle>
              <AlertDialogDescription className="text-xs font-medium text-slate-500 leading-relaxed max-w-[280px] mx-auto">
                This will permanently delete the archival record for <span className="font-bold text-secondary">{userToDelete?.displayName || userToDelete?.email}</span>. This action is immutable.
              </AlertDialogDescription>
            </AlertDialogHeader>
          </div>
          <AlertDialogFooter className="p-8 bg-slate-50 flex flex-col sm:flex-row gap-3">
            <AlertDialogCancel className="flex-1 h-12 rounded-xl border-slate-200 text-xs font-bold">Abort purge</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteUser} 
              className="flex-1 h-12 rounded-xl bg-destructive text-white hover:bg-destructive/90 text-xs font-bold border-none shadow-lg shadow-destructive/10"
            >
              Verify removal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
