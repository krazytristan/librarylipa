'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Fingerprint
} from "lucide-react";
import { useUser, useFirestore, useDoc, useAuth } from "@/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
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

  // Firestore Document Reference
  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Form States
  const [formData, setFormData] = useState({
    displayName: "",
    studentId: "",
    course: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: ""
  });

  // Sync profile data to form when loaded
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
        toast({ title: "Profile Updated", description: "Your institutional records have been synchronized." });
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
      toast({ title: "Password Secured", description: "Your login credentials have been updated." });
      setPasswordForm({ newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Security Error", description: err.message });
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
  const fullName = profile?.displayName || user?.displayName || "Institutional Member";

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Institutional Profile</h1>
          <p className="text-muted-foreground font-medium text-sm">Manage your academic identity and security credentials.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200">
          <Fingerprint className="h-4 w-4 text-slate-400" />
          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Biometric Sync Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Snapshot */}
        <div className="space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden rounded-2xl">
            <CardHeader className="bg-primary text-white pb-10">
              <div className="h-20 w-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 mx-auto mb-4">
                <User className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-center text-xl font-bold">{fullName}</CardTitle>
              <div className="flex flex-col items-center gap-2 mt-3">
                <Badge className="bg-accent text-secondary font-bold uppercase tracking-widest text-[10px] px-4 py-1 border-none shadow-sm">
                  {displayRole}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Institutional Email</label>
                <div className="flex items-center gap-3 text-slate-700 font-medium">
                  <Mail className="h-4 w-4 text-slate-300" />
                  <span className="text-sm truncate">{user?.email}</span>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Access Level</label>
                <div className="flex items-center gap-3 text-primary font-bold">
                  <Lock className="h-4 w-4 text-primary/30" />
                  <span className="text-sm uppercase tracking-tighter">{displayRole}</span>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2 text-green-600">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Verified Identity</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Edit & ID Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="metadata" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6 h-14 bg-slate-100 p-1.5 rounded-2xl">
              <TabsTrigger value="metadata" className="font-bold text-[10px] uppercase tracking-widest rounded-xl data-[state=active]:shadow-sm">Metadata</TabsTrigger>
              <TabsTrigger value="identity" className="font-bold text-[10px] uppercase tracking-widest rounded-xl data-[state=active]:shadow-sm">Identity Card</TabsTrigger>
              <TabsTrigger value="security" className="font-bold text-[10px] uppercase tracking-widest rounded-xl data-[state=active]:shadow-sm">Security</TabsTrigger>
            </TabsList>
            
            <TabsContent value="metadata">
              <form onSubmit={handleUpdateProfile}>
                <Card className="border-none shadow-xl shadow-slate-200/50 bg-white rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-lg font-bold">Academic Identity</CardTitle>
                    <CardDescription className="text-xs font-medium">Update your display name and campus details.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          className="pl-10 h-12 bg-slate-50 border-none rounded-xl"
                          value={formData.displayName}
                          onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                          placeholder=" Juan Dela Cruz"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional ID</Label>
                        <div className="relative">
                          <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                          <Input 
                            className="pl-10 h-12 bg-slate-50 border-none rounded-xl"
                            value={formData.studentId}
                            onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Department</Label>
                        <div className="relative">
                          <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                          <Input 
                            className="pl-10 h-12 bg-slate-50 border-none rounded-xl"
                            value={formData.course}
                            onChange={(e) => setFormData({...formData, course: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-50 p-6 flex justify-end">
                    <Button type="submit" disabled={isSaving} className="h-12 px-8 font-bold shadow-lg shadow-primary/20 bg-primary rounded-xl">
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      Sync Profile
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </TabsContent>

            <TabsContent value="identity">
              <Card className="border-none shadow-xl shadow-slate-200/50 bg-white rounded-2xl overflow-hidden">
                <div className="bg-slate-50 p-8 flex flex-col items-center">
                  {/* Digital ID Card Preview */}
                  <div className="w-full max-w-[340px] bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-in zoom-in-95 duration-500">
                    <div className="bg-primary p-6 text-white text-center space-y-2">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Library className="h-4 w-4 text-accent" />
                        <span className="text-[9px] font-bold uppercase tracking-[0.3em]">AMA Lipa Campus</span>
                      </div>
                      <h3 className="font-bold text-base tracking-tight">Institutional Library ID</h3>
                    </div>
                    
                    <div className="p-8 space-y-6 flex flex-col items-center">
                       <div className="h-24 w-24 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 mb-2">
                         <QrCode className="h-16 w-16 text-slate-800" />
                       </div>
                       
                       <div className="text-center space-y-1">
                         <p className="font-bold text-primary text-lg">{fullName}</p>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{displayRole}</p>
                       </div>

                       <div className="w-full grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-slate-100">
                         <div className="text-center">
                           <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Student ID</p>
                           <p className="text-[10px] font-bold text-slate-700">{profile?.studentId || "PENDING"}</p>
                         </div>
                         <div className="text-center">
                           <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Valid Thru</p>
                           <p className="text-[10px] font-bold text-slate-700">2025-2026</p>
                         </div>
                       </div>

                       <div className="bg-slate-50 w-full p-3 rounded-xl flex items-center justify-center gap-2">
                         <ShieldCheck className="h-3 w-3 text-green-600" />
                         <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Verified Institutional Node</span>
                       </div>
                    </div>
                  </div>
                </div>
                <CardFooter className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                  <p className="text-[10px] text-slate-400 font-medium italic max-w-[200px]">
                    "Present this digital ID for verification at any library terminal."
                  </p>
                  <Button variant="outline" className="gap-2 font-bold text-[10px] uppercase tracking-widest rounded-xl border-slate-200">
                    <Printer className="h-3.5 w-3.5" /> Print Physical
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <form onSubmit={handleUpdatePassword}>
                <Card className="border-none shadow-xl shadow-slate-200/50 bg-white rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-lg font-bold">Credential Management</CardTitle>
                    <CardDescription className="text-xs font-medium">Update your institutional login password.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">New Password</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          type={showPass ? "text" : "password"}
                          className="pl-10 pr-10 h-12 bg-slate-50 border-none rounded-xl"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                          required
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300">
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Confirm Password</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                        <Input 
                          type={showPass ? "text" : "password"}
                          className="pl-10 pr-10 h-12 bg-slate-50 border-none rounded-xl"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-50 p-6 flex justify-end">
                    <Button type="submit" disabled={isUpdatingPassword} className="h-12 px-8 font-bold shadow-lg shadow-primary/20 bg-primary rounded-xl">
                      {isUpdatingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : "Secure Account"}
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
