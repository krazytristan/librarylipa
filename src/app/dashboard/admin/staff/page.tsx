'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  UsersRound, 
  Search, 
  ShieldCheck, 
  Loader2,
  Lock,
  UserPlus,
  UserMinus,
  Mail
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, updateDoc, doc, query, orderBy } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function StaffManagementPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  // User Role Check (Admin only)
  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Real-time collection of all institutional members
  const usersQuery = useMemo(() => {
    if (!db) return null;
    // We order by email to ensure a stable, non-duplicated list based on unique document IDs
    return query(collection(db, "users"), orderBy("email", "asc"));
  }, [db]);

  const { data: allUsers, loading: usersLoading } = useCollection<any>(usersQuery);

  const handleToggleRole = async (targetUserId: string, currentRole: string) => {
    if (!db || (profile?.role !== 'admin' && user?.email?.toLowerCase() !== 'admin@ama.edu.ph')) return;
    
    setIsUpdating(targetUserId);
    const newRole = currentRole === 'librarian' ? 'student' : 'librarian';
    const targetRef = doc(db, "users", targetUserId);

    updateDoc(targetRef, { role: newRole })
      .then(() => {
        toast({ 
          title: "Role Synchronized", 
          description: `Member promoted to ${newRole} in real-time.` 
        });
      })
      .catch(async (err) => {
        const permsError = new FirestorePermissionError({
          path: `users/${targetUserId}`,
          operation: 'update',
          requestResourceData: { role: newRole }
        });
        errorEmitter.emit('permission-error', permsError);
      })
      .finally(() => setIsUpdating(null));
  };

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    // Ensure uniqueness via a Map keyed by ID (redundant but safe for 'no duplicates' requirement)
    const uniqueMap = new Map();
    allUsers.forEach(u => uniqueMap.set(u.id, u));
    
    return Array.from(uniqueMap.values()).filter(u => 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase())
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
  const isSuperAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'admin@ama.edu.ph';

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4 font-sans text-center px-6">
        <div className="bg-primary/5 p-6 rounded-3xl mb-4">
          <Lock className="h-12 w-12 text-primary opacity-20" />
        </div>
        <h2 className="text-2xl font-bold text-primary tracking-tight">Access Restricted</h2>
        <p className="text-slate-400 text-sm font-medium max-w-sm">Staff management is exclusively reserved for institutional administrators.</p>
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
          <h1 className="text-3xl font-bold text-primary tracking-tight">Staff Management</h1>
          <p className="text-muted-foreground font-medium">Real-time control over institutional permissions and roles.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Administrator Console</span>
        </div>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between bg-white border-b border-slate-50 px-6 py-5 gap-4">
          <div>
            <CardTitle className="text-xl font-bold">Member Registry</CardTitle>
            <CardDescription className="font-medium">Promote students to Librarian status to manage the archives.</CardDescription>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by email or name..." 
              className="pl-10 h-11 bg-slate-50 border-none rounded-xl" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-xs uppercase tracking-widest pl-6">Member Information</TableHead>
                <TableHead className="font-bold text-xs uppercase tracking-widest">Current Role</TableHead>
                <TableHead className="font-bold text-xs uppercase tracking-widest">Institutional Email</TableHead>
                <TableHead className="text-right pr-6 font-bold text-xs uppercase tracking-widest">Permissions Control</TableHead>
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
                  <TableRow key={member.id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="pl-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-primary">{member.displayName || "Unspecified Name"}</span>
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
                      {member.role !== 'admin' && member.email?.toLowerCase() !== 'admin@ama.edu.ph' ? (
                        <Button 
                          variant={member.role === 'librarian' ? "outline" : "default"}
                          size="sm" 
                          className={`font-bold text-[10px] uppercase tracking-widest h-9 px-4 rounded-lg transition-all ${member.role === 'librarian' ? 'border-destructive text-destructive hover:bg-destructive/5' : 'bg-primary shadow-md shadow-primary/10'}`}
                          onClick={() => handleToggleRole(member.id, member.role)}
                          disabled={isUpdating === member.id}
                        >
                          {isUpdating === member.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : member.role === 'librarian' ? (
                            <><UserMinus className="h-3.5 w-3.5 mr-2" /> Revoke Staff</>
                          ) : (
                            <><UserPlus className="h-3.5 w-3.5 mr-2" /> Appoint Librarian</>
                          )}
                        </Button>
                      ) : (
                        <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest italic pr-4">Root Access</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-20 text-slate-400 font-bold uppercase tracking-widest text-[10px] italic">
                    No matching institutional members found.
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
