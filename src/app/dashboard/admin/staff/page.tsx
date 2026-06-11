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
  IdCard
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
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, updateDoc, doc, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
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

  const filteredUsers = uniqueUsers.filter(u => u.email?.toLowerCase().includes(searchTerm.toLowerCase()));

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
            <Button className="h-11 px-6 rounded-xl font-bold text-xs gap-2 shadow-lg shadow-primary/10">
              <UserPlus className="h-4 w-4" /> Add member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
            <div className="bg-primary p-10 text-white">
              <DialogTitle className="text-xl font-bold text-white">Register member</DialogTitle>
              <p className="text-white/60 text-xs font-bold tracking-tight mt-1">Institutional profile establishment</p>
            </div>
            <div className="p-10 space-y-6">
              <Input placeholder="Full name" className="h-12 bg-slate-50 border-none rounded-xl" value={newUser.displayName} onChange={e => setNewUser({...newUser, displayName: e.target.value})} />
              <Input placeholder="Institutional email" className="h-12 bg-slate-50 border-none rounded-xl" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              <Input placeholder="ID number" className="h-12 bg-slate-50 border-none rounded-xl" value={newUser.studentId} onChange={e => setNewUser({...newUser, studentId: e.target.value})} />
              <Select value={newUser.role} onValueChange={v => setNewUser({...newUser, role: v})}>
                <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="librarian">Librarian</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="p-10 bg-slate-50 border-t border-slate-100">
              <Button onClick={handleAddUser} disabled={isAdding} className="w-full h-12 rounded-xl font-bold text-xs">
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
            <Input placeholder="Search registry..." className="pl-12 h-12 bg-slate-50 border-none rounded-xl text-sm shadow-inner" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <div className="p-0">
          {usersLoading ? (
            <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filteredUsers.map(member => (
                <div key={member.id} className="flex flex-col md:flex-row md:items-center justify-between p-8 hover:bg-slate-50/50 transition-all gap-8 group">
                  <div className="flex items-center gap-8 min-w-0">
                    <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-6 w-6 text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-secondary text-base truncate">{member.displayName}</p>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {member.email}</span>
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-2"><IdCard className="h-3.5 w-3.5" /> {member.studentId || "No Id"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-10 shrink-0">
                    <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-100 px-4 py-1.5 rounded-lg text-xs font-bold tracking-tight">
                      {member.role}
                    </Badge>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => { setEditingUser(member); setEditFormData({ displayName: member.displayName || "", studentId: member.studentId || "", role: member.role || "student" }); setIsEditOpen(true); }} 
                      className="h-11 w-11 text-slate-200 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                    >
                      <Pencil className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          <div className="bg-secondary p-10 text-white">
            <DialogTitle className="text-xl font-bold text-white">Edit member</DialogTitle>
            <p className="text-white/60 text-xs font-bold tracking-tight mt-1">Institutional profile modification</p>
          </div>
          <div className="p-10 space-y-6">
            <Input placeholder="Full name" className="h-12 bg-slate-50 border-none rounded-xl" value={editFormData.displayName} onChange={e => setEditFormData({...editFormData, displayName: e.target.value})} />
            <Input placeholder="ID number" className="h-12 bg-slate-50 border-none rounded-xl" value={editFormData.studentId} onChange={e => setEditFormData({...editFormData, studentId: e.target.value})} />
            <Select value={editFormData.role} onValueChange={v => setEditFormData({...editFormData, role: v})}>
              <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="librarian">Librarian</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="p-10 bg-slate-50 border-t border-slate-100">
            <Button onClick={handleUpdateUser} className="w-full h-12 rounded-xl font-bold text-xs bg-secondary">
              Sync profile changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
