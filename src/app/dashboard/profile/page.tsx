'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Mail, 
  ShieldCheck, 
  GraduationCap, 
  IdCard, 
  Save, 
  Loader2,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  QrCode,
  Printer,
  Library,
  Fingerprint,
  Award,
  History
} from "lucide-react";
import { useUser, useFirestore, useDoc, useAuth, useCollection } from "@/firebase";
import { doc, updateDoc, serverTimestamp, collection, query } from "firebase/firestore";
import { updatePassword } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  const borrowedQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "borrowed")) : null), [db, user]);
  const historyQuery = useMemo(() => (db && user ? query(collection(db, "users", user.uid, "history")) : null), [db, user]);
  
  const { data: borrowed } = useCollection<any>(borrowedQuery);
  const { data: loansHistory } = useCollection<any>(historyQuery);

  const [formData, setFormData] = useState({
    displayName: "",
    studentId: "",
    course: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || "",
        studentId: profile.studentId || "",
        course: profile.course || "",
      });
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user || !userRef) return;
    setIsSaving(true);
    updateDoc(userRef, {
      ...formData,
      updatedAt: serverTimestamp()
    })
      .then(() => {
        toast({ title: "Profile updated", description: "Your institutional records have been synchronized." });
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${user.uid}`, operation: 'update', requestResourceData: formData }));
      })
      .finally(() => setIsSaving(false));
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth?.currentUser) return;
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ variant: "destructive", title: "Mismatch", description: "Passwords do not match." });
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await updatePassword(auth.currentUser, passwordForm.newPassword);
      toast({ title: "Password secured", description: "Your login credentials have been updated." });
      setPasswordForm({ newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Security error", description: err.message });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  const displayRole = profile?.role || (user?.email === 'admin@ama.edu.ph' ? 'admin' : 'student');
  const fullName = profile?.displayName || user?.displayName || "Member";

  return (
    <div className="max-w-6xl mx-auto space-y-10 font-sans animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">My profile</h1>
          <p className="text-slate-500 font-medium text-xs">My identity and security protocols.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 tracking-tight">Verified session</span>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-secondary uppercase leading-none tracking-tight">{fullName}</p>
            <p className="text-[10px] font-medium text-slate-400 lowercase leading-tight">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8">
          <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
            <div className="bg-primary h-24" />
            <CardContent className="px-6 pb-8">
              <div className="flex flex-col items-center -mt-12 space-y-4">
                <div className="h-24 w-24 rounded-2xl bg-white p-1 shadow-lg border border-slate-50">
                  <div className="h-full w-full rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                    <User className="h-10 w-10 text-slate-300" />
                  </div>
                </div>
                <div className="text-center">
                  <h2 className="text-xl font-bold text-secondary leading-tight uppercase">{fullName}</h2>
                  <p className="text-[10px] font-bold text-primary tracking-tight mt-1 uppercase">{displayRole}</p>
                </div>
              </div>

              <div className="mt-8 space-y-4 pt-8 border-t border-slate-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Library className="h-4 w-4" />
                    <span className="text-[10px] font-bold tracking-tight uppercase">Active loans</span>
                  </div>
                  <span className="text-sm font-bold text-secondary">{borrowed?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-400">
                    <History className="h-4 w-4" />
                    <span className="text-[10px] font-bold tracking-tight uppercase">Total history</span>
                  </div>
                  <span className="text-sm font-bold text-secondary">{loansHistory?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Award className="h-4 w-4" />
                    <span className="text-[10px] font-bold tracking-tight uppercase">Member points</span>
                  </div>
                  <span className="text-sm font-bold text-primary">120</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-secondary text-white rounded-2xl p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-xl">
                  <Fingerprint className="h-5 w-5 text-accent" />
                </div>
                <h3 className="font-bold text-sm tracking-tight">Security status</h3>
              </div>
              <p className="text-[11px] font-medium text-slate-300 leading-relaxed italic">
                Institutional policies require periodic password updates for continued access to the digital archives.
              </p>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Tabs defaultValue="identity" className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-12 bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="identity" className="font-bold text-[10px] tracking-tight rounded-lg">Id card</TabsTrigger>
              <TabsTrigger value="metadata" className="font-bold text-[10px] tracking-tight rounded-lg">Account details</TabsTrigger>
              <TabsTrigger value="security" className="font-bold text-[10px] tracking-tight rounded-lg">Security</TabsTrigger>
            </TabsList>
            
            <TabsContent value="identity" className="mt-6">
              <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
                <div className="p-8 md:p-12 bg-slate-50 flex flex-col items-center">
                  <div className="w-full max-w-[340px] bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
                    <div className="bg-primary px-8 py-6 text-white text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Library className="h-4 w-4 text-accent" />
                        <span className="text-[9px] font-bold tracking-tight">Ama lipa campus</span>
                      </div>
                      <h3 className="font-bold text-lg tracking-tight">Institutional library Id</h3>
                    </div>
                    
                    <div className="p-8 space-y-6 flex flex-col items-center">
                      <div className="h-28 w-28 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shadow-inner">
                        <QrCode className="h-20 w-20 text-slate-800" />
                      </div>
                      
                      <div className="text-center">
                        <p className="font-bold text-primary text-xl tracking-tight leading-tight mb-1 uppercase">{fullName}</p>
                        <p className="text-[10px] font-bold text-slate-400 tracking-tight uppercase">{displayRole}</p>
                      </div>

                      <div className="w-full grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-slate-100">
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-300 tracking-tight uppercase">Id number</p>
                          <p className="text-xs font-bold text-slate-700 mt-1">{profile?.studentId || "Pending"}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-300 tracking-tight uppercase">Validation</p>
                          <p className="text-xs font-bold text-slate-700 mt-1">2025-2026</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-slate-50 px-6 py-4 flex items-center justify-center gap-2 border-t border-slate-100">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-[10px] font-bold text-slate-500 tracking-tight">Verified institutional node</span>
                    </div>
                  </div>
                </div>
                <CardFooter className="p-6 bg-white border-t border-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <p className="text-[11px] text-slate-400 font-medium italic">
                    "Present this digital credential for campus circulation services."
                  </p>
                  <Button variant="outline" size="sm" className="font-bold text-[10px] h-11 px-6 rounded-xl border-slate-200">
                    <Printer className="h-4 w-4 mr-2" /> Print physical
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="metadata" className="mt-6">
              <Card className="border-none shadow-sm bg-white rounded-2xl">
                <CardHeader className="p-8">
                  <CardTitle className="text-sm font-bold text-secondary uppercase tracking-tight">Institutional details</CardTitle>
                  <CardDescription className="text-xs font-medium text-slate-400">Sync your campus identity records with the central node.</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold tracking-tight text-slate-400 uppercase">Full name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm"
                          value={formData.displayName}
                          onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                          placeholder="Institutional name"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold tracking-tight text-slate-400 uppercase">Id number</Label>
                      <div className="relative">
                        <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm font-mono"
                          value={formData.studentId}
                          onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                          placeholder="e.g. 2021-00123"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-[10px] font-bold tracking-tight text-slate-400 uppercase">Department / Course</Label>
                      <div className="relative">
                        <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          className="pl-10 h-11 bg-slate-50 border-none rounded-xl text-sm"
                          value={formData.course}
                          onChange={(e) => setFormData({...formData, course: e.target.value})}
                          placeholder="e.g. Bs computer science"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-[10px] font-bold tracking-tight text-slate-400 uppercase">Institutional email</Label>
                      <div className="flex items-center gap-3 h-11 px-4 bg-slate-50 rounded-xl text-slate-400 text-sm font-medium">
                        <Mail className="h-4 w-4 text-slate-300" />
                        {user?.email}
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-8 bg-slate-50/30 border-t border-slate-50 flex justify-end">
                  <Button onClick={handleUpdateProfile} disabled={isSaving} className="font-bold text-[10px] h-12 px-8 rounded-xl shadow-lg shadow-primary/10">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                    Sync records
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="mt-6">
              <Card className="border-none shadow-sm bg-white rounded-2xl">
                <CardHeader className="p-8">
                  <CardTitle className="text-sm font-bold text-secondary uppercase tracking-tight">Credential management</CardTitle>
                  <CardDescription className="text-xs font-medium text-slate-400">Maintain session security with updated access keys.</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="space-y-4 max-w-md">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold tracking-tight text-slate-400 uppercase">New password</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          type={showPass ? "text" : "password"}
                          className="pl-10 h-11 bg-slate-50 border-none rounded-xl"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors">
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold tracking-tight text-slate-400 uppercase">Confirm password</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          type={showPass ? "text" : "password"}
                          className="pl-10 h-11 bg-slate-50 border-none rounded-xl"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-8 bg-slate-50/30 border-t border-slate-50 flex justify-end">
                  <Button onClick={handleUpdatePassword} disabled={isUpdatingPassword} className="font-bold text-[10px] h-12 px-8 rounded-xl shadow-lg shadow-primary/10">
                    {isUpdatingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />}
                    Update credentials
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
