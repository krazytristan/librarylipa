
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
  ShieldCheck, 
  Loader2,
  Lock,
  UserPlus,
  Trash2,
  Mail,
  UserCheck,
  UserMinus,
  AlertCircle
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
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // New User Form State
  const [newUser, setNewUser] = useState({
    displayName: "",
    email: "",
    studentId: "",
    role: "student",
    course: ""
  });

  // User Role Check (Admin only)
  const userRef = useMemo(() => {
    if (!db || !currentUser) return null;
    return doc(db, "users", currentUser.uid);
  }, [db, currentUser]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Real-time collection of all institutional members
  const usersQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "users"), orderBy("email", "asc"));
  }, [db]);

  const { data: allUsers, loading: usersLoading } = useCollection<any>(usersQuery);

  // CREATE: Add new user with duplication check
  const handleAddUser = async () => {
    if (!db || !newUser.email || !newUser.displayName) return;
    
    // Duplication Check (Strict)
    const exists = allUsers?.some(u => u.email?.toLowerCase() === newUser.email.toLowerCase());
    if (exists) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: "This email is already associated with an institutional record."
      });
      return;
    }

    setIsAdding(true);
    addDoc(collection(db, "users"), {
      ...newUser,
      createdAt: serverTimestamp(),
      email: newUser.email.toLowerCase()
    })
      .then(() => {
        toast({ title: "Member Registered", description: `${newUser.displayName} is now active in the system.` });
        setNewUser({ displayName: "", email: "", studentId: "", role: "student", course: "" });
        setIsDialogOpen(false);
      })
      .catch(async () => {
        const permsError = new FirestorePermissionError({
          path: 'users',
          operation: 'create',
          requestResourceData: newUser
        });
        errorEmitter.emit('permission-error', permsError);
      })
      .finally(() => setIsAdding(false));
  };

  // UPDATE: Change member role
  const handleToggleRole = async (targetUserId: string, currentRole: string) => {
    if (!db) return;
    
    setIsUpdating(targetUserId);
    const newRole = currentRole === 'librarian' ? 'student' : 'librarian';
    const targetRef = doc(db, "users", targetUserId);

    updateDoc(targetRef, { role: newRole })
      .then(() => {
        toast({ 
          title: "Role Synchronized", 
          description: `Member permissions updated to ${newRole}.` 
        });
      })
      .catch(async () => {
        const permsError = new FirestorePermissionError({
          path: `users/${targetUserId}`,
          operation: 'update',
          requestResourceData: { role: newRole }
        });
        errorEmitter.emit('permission-error', permsError);
      })
      .finally(() => setIsUpdating(null));
  };

  // DELETE: Remove member record
  const handleDeleteUser = async (targetUserId: string, name: string) => {
    if (!db) return;
    
    deleteDoc(doc(db, "users", targetUserId))
      .then(() => {
        toast({ 
          title: "Member Purged", 
          description: `${name} has been removed from institutional records.` 
        });
      })
      .catch(async () => {
        const permsError = new FirestorePermissionError({
          path: `users/${targetUserId}`,
          operation: 'delete'
        });
        errorEmitter.emit('permission-error', permsError);
      });
  };

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter(u => 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.studentId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allUsers, searchTerm]);

  if (profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  // Super Admin Security Gate
  const isSuperAdmin = profile?.role === 'admin' || currentUser?.email?.toLowerCase() === 'admin@ama.edu.ph';

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4 font-sans text-center px-6">
        <div className="bg-primary/5 p-6 rounded-3xl mb-4">
          <Lock className="h-12 w-12 text-primary opacity-20" />
        </div>
        <h2 className="text-2xl font-bold text-primary tracking-tight">Access Restricted</h2>
        <p className="text-slate-400 text-sm font-medium max-w-sm">User Management CRUD operations are exclusively reserved for root administrators.</p>
        <div className="pt-4">
          <Badge variant="outline" className="text-[10px] font-bold text-slate-300 uppercase tracking-widest px-4 py-1.5 border-slate-200">
            Auth: {currentUser?.email}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">User Management</h1>
          <p className="text-muted-foreground font-medium">Full CRUD control over institutional accounts and roles.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
              <UserPlus className="h-5 w-5" /> Add Institutional Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px]">
            <DialogHeader>
              <DialogTitle className="text-primary font-bold text-xl">Member Registration</DialogTitle>
              <DialogDescription>Create a new profile with strict duplication prevention.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Full Name</label>
                <Input value={newUser.displayName} onChange={e => setNewUser({...newUser, displayName: e.target.value})} placeholder="e.g. Juan Dela Cruz" className="h-11" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Institutional Email</label>
                <Input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="institutional@ama.edu.ph" className="h-11" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Student ID</label>
                  <Input value={newUser.studentId} onChange={e => setNewUser({...newUser, studentId: e.target.value})} placeholder="2024-XXXXX" className="h-11" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Initial Role</label>
                  <Select value={newUser.role} onValueChange={v => setNewUser({...newUser, role: v})}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="librarian">Librarian</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddUser} disabled={isAdding || !newUser.email || !newUser.displayName} className="w-full h-12 font-bold uppercase tracking-widest text-xs">
                {isAdding ? <Loader2 className="animate-spin h-4 w-4" /> : "Complete Registration"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between bg-white border-b border-slate-50 px-6 py-5 gap-4">
          <div>
            <CardTitle className="text-xl font-bold">Institutional Registry</CardTitle>
            <CardDescription className="font-medium text-xs">Search and manage all active members.</CardDescription>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search registry..." 
              className="pl-10 h-11 bg-slate-50 border-none rounded-xl font-medium" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest pl-6">Member Identity</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Permissions</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest">Contact Info</TableHead>
                <TableHead className="text-right pr-6 font-bold text-[10px] uppercase tracking-widest">Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/20" />
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((member) => (
                  <TableRow key={member.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                    <TableCell className="pl-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-primary leading-tight">{member.displayName || "Member"}</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-tighter">ID: {member.studentId || "NO-ID"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={member.role === 'admin' ? 'default' : member.role === 'librarian' ? 'secondary' : 'outline'} className={`text-[9px] uppercase font-bold tracking-widest ${member.role === 'admin' ? 'bg-secondary' : member.role === 'librarian' ? 'bg-accent text-secondary' : 'text-slate-400'}`}>
                        {member.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-300" />
                        <span className="text-sm font-medium text-slate-600">{member.email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {member.uid !== currentUser?.uid && member.email?.toLowerCase() !== 'admin@ama.edu.ph' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="ghost"
                            size="sm" 
                            className={`font-bold text-[9px] uppercase tracking-widest h-9 px-3 rounded-lg ${member.role === 'librarian' ? 'text-destructive hover:bg-destructive/5' : 'text-primary hover:bg-primary/5'}`}
                            onClick={() => handleToggleRole(member.id, member.role)}
                            disabled={isUpdating === member.id}
                          >
                            {isUpdating === member.id ? <Loader2 className="h-3 w-3 animate-spin" /> : member.role === 'librarian' ? <><UserMinus className="h-3.5 w-3.5 mr-1" /> Revoke</> : <><UserCheck className="h-3.5 w-3.5 mr-1" /> Promote</>}
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-destructive hover:bg-destructive/5 transition-all">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-primary font-bold">Purge Member Record?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove <span className="font-bold text-slate-900">{member.displayName}</span> from the institutional database. This action is irreversible.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="font-bold uppercase tracking-widest text-[10px]">Abort</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteUser(member.id, member.displayName)} className="bg-destructive hover:bg-destructive/90 font-bold uppercase tracking-widest text-[10px]">Confirm Purge</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em] px-3 py-1 bg-slate-50">System Reserved</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-20">
                    <AlertCircle className="h-10 w-10 text-slate-100 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] italic">No institutional members match your query.</p>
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
