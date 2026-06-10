'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Mail, 
  ShieldCheck, 
  GraduationCap, 
  IdCard, 
  Save, 
  Loader2,
  Calendar,
  Lock
} from "lucide-react";
import { useUser, useFirestore, useDoc } from "@/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ProfilePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  // Firestore Document Reference
  const userRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc<any>(userRef);

  // Form State
  const [formData, setFormData] = useState({
    displayName: "",
    studentId: "",
    course: "",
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
        toast({ 
          title: "Profile Updated", 
          description: "Your institutional records have been successfully synchronized." 
        });
      })
      .catch(async (err) => {
        const permsError = new FirestorePermissionError({
          path: `users/${user.uid}`,
          operation: 'update',
          requestResourceData: formData
        });
        errorEmitter.emit('permission-error', permsError);
      })
      .finally(() => setIsSaving(false));
  };

  if (profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  const displayRole = profile?.role || (user?.email === 'admin@ama.edu.ph' ? 'admin' : 'student');

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Institutional Profile</h1>
        <p className="text-muted-foreground font-medium text-sm">Manage your campus identity and academic credentials.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Snapshot */}
        <div className="space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden rounded-2xl">
            <CardHeader className="bg-primary text-white pb-10">
              <div className="h-20 w-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 mx-auto mb-4">
                <User className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-center text-xl font-bold">{profile?.displayName || "Member"}</CardTitle>
              <div className="flex flex-col items-center gap-2 mt-3">
                <Badge className="bg-accent text-secondary font-bold uppercase tracking-widest text-[10px] px-4 py-1">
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

        {/* Edit Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleUpdateProfile}>
            <Card className="border-none shadow-xl shadow-slate-200/50 bg-white rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Personal Metadata</CardTitle>
                <CardDescription className="text-xs font-medium">Update your display name and academic details.</CardDescription>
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
                      placeholder="e.g. Juan Dela Cruz"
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
                        placeholder="2024-XXXXX"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Department/Course</Label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <Input 
                        className="pl-10 h-12 bg-slate-50 border-none rounded-xl"
                        value={formData.course}
                        onChange={(e) => setFormData({...formData, course: e.target.value})}
                        placeholder="BS Computer Science"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-slate-50 p-6 flex justify-end">
                <Button 
                  type="submit" 
                  disabled={isSaving}
                  className="h-12 px-8 gap-2 font-bold shadow-lg shadow-primary/20 bg-primary"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Synchronize Profile
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
}