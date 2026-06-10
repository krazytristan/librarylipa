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
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-primary tracking-tight">Institutional Profile</h1>
          <p className="text-slate-500 font-medium text-lg mt-1">Manage your academic identity and security credentials.</p>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 bg-slate-100 rounded-[2rem] border border-slate-200 shadow-sm">
          <Fingerprint className="h-5 w-5 text-slate-400" />
          <span className="text-[11px] font-bold uppercase text-slate-500 tracking-widest">Biometric Sync Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Profile Snapshot */}
        <div className="space-y-8">
          <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="bg-primary text-white pb-14 pt-12">
              <div className="h-28 w-28 rounded-[2rem] bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 mx-auto mb-6 shadow-xl">
                <User className="h-14 w-14 text-white" />
              </div>
              <CardTitle className="text-center text-2xl font-bold tracking-tight">{fullName}</CardTitle>
              <div className="flex flex-col items-center gap-2 mt-4">
                <Badge className="bg-accent text-secondary font-bold uppercase tracking-[0.2em] text-[10px] px-6 py-1.5 border-none shadow-xl rounded-full">
                  {displayRole}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-10 space-y-8 px-8 pb-10">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Institutional Email</label>
                <div className="flex items-center gap-4 text-slate-700 font-medium p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                  <Mail className="h-5 w-5 text-slate-300" />
                  <span className="text-sm truncate">{user?.email}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Access Level</label>
                <div className="flex items-center gap-4 text-primary font-bold p-4 bg-primary/5 rounded-[1.5rem] border border-primary/10">
                  <Lock className="h-5 w-5 text-primary/30" />
                  <span className="text-sm uppercase tracking-widest">{displayRole}</span>
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center justify-center gap-3 text-green-600 bg-green-50/50 py-3 rounded-full border border-green-100">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Verified Identity</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Edit & ID Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="metadata" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-10 h-16 bg-slate-100 p-2 rounded-[2rem]">
              <TabsTrigger value="metadata" className="font-bold text-[11px] uppercase tracking-widest rounded-[1.8rem] data-[state=active]:shadow-lg">Metadata</TabsTrigger>
              <TabsTrigger value="identity" className="font-bold text-[11px] uppercase tracking-widest rounded-[1.8rem] data-[state=active]:shadow-lg">Identity</TabsTrigger>
              <TabsTrigger value="security" className="font-bold text-[11px] uppercase tracking-widest rounded-[1.8rem] data-[state=active]:shadow-lg">Security</TabsTrigger>
            </TabsList>
            
            <TabsContent value="metadata">
              <form onSubmit={handleUpdateProfile}>
                <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white rounded-[2.5rem]">
                  <CardHeader className="px-10 pt-10">
                    <CardTitle className="text-2xl font-bold tracking-tight text-primary">Academic Identity</CardTitle>
                    <CardDescription className="text-sm font-medium mt-1">Update your display name and campus details.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8 px-10 py-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                        <Input 
                          className="pl-14 h-16 bg-slate-50 border-none rounded-[1.5rem] text-base focus:ring-primary/20"
                          value={formData.displayName}
                          onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                          placeholder=" Juan Dela Cruz"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Institutional ID</Label>
                        <div className="relative">
                          <IdCard className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                          <Input 
                            className="pl-14 h-16 bg-slate-50 border-none rounded-[1.5rem] text-base focus:ring-primary/20"
                            value={formData.studentId}
                            onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Department</Label>
                        <div className="relative">
                          <GraduationCap className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                          <Input 
                            className="pl-14 h-16 bg-slate-50 border-none rounded-[1.5rem] text-base focus:ring-primary/20"
                            value={formData.course}
                            onChange={(e) => setFormData({...formData, course: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-50 p-10 flex justify-end bg-slate-50/20">
                    <Button type="submit" disabled={isSaving} className="h-16 px-12 font-bold shadow-2xl shadow-primary/20 bg-primary rounded-[2rem] text-[12px] uppercase tracking-widest">
                      {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                      Sync Profile
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </TabsContent>

            <TabsContent value="identity">
              <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white rounded-[2.5rem] overflow-hidden">
                <div className="bg-slate-50 p-12 flex flex-col items-center">
                  {/* Digital ID Card Preview */}
                  <div className="w-full max-w-[360px] bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-in zoom-in-95 duration-700">
                    <div className="bg-primary p-10 text-white text-center space-y-3">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <Library className="h-5 w-5 text-accent" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em]">AMA Lipa Campus</span>
                      </div>
                      <h3 className="font-bold text-xl tracking-tight leading-none">Institutional Library ID</h3>
                    </div>
                    
                    <div className="p-10 space-y-8 flex flex-col items-center">
                       <div className="h-32 w-32 bg-slate-50 rounded-[2rem] flex items-center justify-center border border-slate-100 mb-2 shadow-inner">
                         <QrCode className="h-24 w-24 text-slate-800" />
                       </div>
                       
                       <div className="text-center space-y-2">
                         <p className="font-bold text-primary text-2xl tracking-tight">{fullName}</p>
                         <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.3em]">{displayRole}</p>
                       </div>

                       <div className="w-full grid grid-cols-2 gap-6 pt-6 border-t border-dashed border-slate-100">
                         <div className="text-center">
                           <p className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.2em]">Student ID</p>
                           <p className="text-[12px] font-bold text-slate-700 mt-1">{profile?.studentId || "PENDING"}</p>
                         </div>
                         <div className="text-center">
                           <p className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.2em]">Valid Thru</p>
                           <p className="text-[12px] font-bold text-slate-700 mt-1">2025-2026</p>
                         </div>
                       </div>

                       <div className="bg-slate-50 w-full p-4 rounded-[1.5rem] flex items-center justify-center gap-3 border border-slate-100">
                         <ShieldCheck className="h-4 w-4 text-green-600" />
                         <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Verified Institutional Node</span>
                       </div>
                    </div>
                  </div>
                </div>
                <CardFooter className="p-8 bg-slate-50/50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                  <p className="text-[11px] text-slate-400 font-medium italic max-w-[240px] text-center md:text-left leading-relaxed">
                    "Present this digital ID for verification at any institutional terminal."
                  </p>
                  <Button variant="outline" className="gap-3 font-bold text-[11px] uppercase tracking-widest rounded-[2rem] h-14 px-8 border-slate-200 bg-white">
                    <Printer className="h-5 w-5" /> Print Physical
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <form onSubmit={handleUpdatePassword}>
                <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white rounded-[2.5rem]">
                  <CardHeader className="px-10 pt-10">
                    <CardTitle className="text-2xl font-bold tracking-tight text-primary">Credential Management</CardTitle>
                    <CardDescription className="text-sm font-medium mt-1">Update your institutional login password.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8 px-10 py-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">New Password</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                        <Input 
                          type={showPass ? "text" : "password"}
                          className="pl-14 pr-14 h-16 bg-slate-50 border-none rounded-[1.5rem] text-base focus:ring-primary/20"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                          required
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors">
                          {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Confirm Password</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                        <Input 
                          type={showPass ? "text" : "password"}
                          className="pl-14 pr-14 h-16 bg-slate-50 border-none rounded-[1.5rem] text-base focus:ring-primary/20"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-50 p-10 flex justify-end bg-slate-50/20">
                    <Button type="submit" disabled={isUpdatingPassword} className="h-16 px-12 font-bold shadow-2xl shadow-primary/20 bg-primary rounded-[2rem] text-[12px] uppercase tracking-widest">
                      {isUpdatingPassword ? <Loader2 className="h-5 w-5 animate-spin" /> : "Secure Account"}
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
