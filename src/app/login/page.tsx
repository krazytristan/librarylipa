
'use client';

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { useAuth, useFirestore } from "@/firebase"
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail
} from "firebase/auth"
import { doc, setDoc, serverTimestamp, getDoc, updateDoc, collection, query, where, getDocs, deleteDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Library, 
  Loader2, 
  Mail, 
  Lock, 
  ShieldCheck, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Globe,
  Cpu,
  History,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Fingerprint
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    setMounted(true)
  }, [])

  const isReady = mounted && !!auth && !!db

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isReady) return
    setIsLoading(true)
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      const userRef = doc(db, "users", user.uid)
      const userSnap = await getDoc(userRef)
      const userData = userSnap.data()

      const isAdminEmail = email.toLowerCase() === 'admin@ama.edu.ph'
      const isStaffRole = userData?.role === 'admin' || userData?.role === 'librarian'

      if (isAdminEmail && userData && userData.role !== 'admin') {
        await updateDoc(userRef, { role: 'admin' })
      }

      if (isAdminEmail || isStaffRole) {
        router.push("/dashboard/admin")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      console.error("Login Error:", error);
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: error.code === 'auth/unauthorized-domain' 
          ? "This domain is not authorized. Please add it in the Firebase Console." 
          : "Invalid credentials or institutional record not found."
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isReady) return
    setIsLoading(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      const q = query(collection(db, "users"), where("email", "==", email.toLowerCase()));
      const querySnapshot = await getDocs(q);
      
      let preAssignedData: any = null;
      let existingDocId: string | null = null;

      querySnapshot.forEach((doc) => {
        if (doc.id !== user.uid) {
          preAssignedData = doc.data();
          existingDocId = doc.id;
        }
      });

      await updateProfile(user, { displayName: name || preAssignedData?.displayName })
      
      const isAdminEmail = email.toLowerCase() === 'admin@ama.edu.ph'
      const finalRole = preAssignedData?.role || (isAdminEmail ? "admin" : "student");
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email?.toLowerCase(),
        displayName: name || preAssignedData?.displayName || "Member",
        role: finalRole,
        studentId: preAssignedData?.studentId || "",
        course: preAssignedData?.course || "",
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      })

      if (existingDocId && existingDocId !== user.uid) {
        try {
          await deleteDoc(doc(db, "users", existingDocId));
        } catch (e) {
          console.warn("Could not delete legacy pre-assignment doc, it might be orphaned.", e);
        }
      }

      if (finalRole === 'admin' || finalRole === 'librarian') {
        router.push("/dashboard/admin")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Error",
        description: error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!isReady) return
    const provider = new GoogleAuthProvider()
    try {
      const result = await signInWithPopup(auth, provider)
      const user = result.user
      
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      
      const isAdminEmail = user.email?.toLowerCase() === 'admin@ama.edu.ph'
      
      if (!userSnap.exists()) {
        const q = query(collection(db, "users"), where("email", "==", user.email?.toLowerCase()));
        const querySnapshot = await getDocs(q);
        let preAssignedData: any = null;
        let existingDocId: string | null = null;

        querySnapshot.forEach((doc) => {
          if (doc.id !== user.uid) {
            preAssignedData = doc.data();
            existingDocId = doc.id;
          }
        });

        const role = preAssignedData?.role || (isAdminEmail ? "admin" : "student");

        await setDoc(userRef, {
          uid: user.uid,
          email: user.email?.toLowerCase(),
          displayName: user.displayName,
          role: role,
          studentId: preAssignedData?.studentId || "",
          course: preAssignedData?.course || "",
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp()
        });

        if (existingDocId && existingDocId !== user.uid) {
          try {
            await deleteDoc(doc(db, "users", existingDocId));
          } catch (e) {
            console.warn("Could not cleanup legacy doc:", e);
          }
        }
      } else {
        await updateDoc(userRef, { lastLogin: serverTimestamp() })
      }

      const finalSnap = await getDoc(userRef);
      const finalRole = finalSnap.data()?.role;

      if (finalRole === 'admin' || finalRole === 'librarian') {
        router.push("/dashboard/admin")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      const message = error.code === 'auth/unauthorized-domain'
        ? "Access Denied: The domain is not authorized in Firebase Console (Settings > Authorized domains)."
        : "Institutional identity verification failed. Please check browser pop-up permissions.";
      
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: message
      })
    }
  }

  const handleForgotPassword = async () => {
    if (!email) {
      toast({
        variant: "destructive",
        title: "Email Required",
        description: "Enter your email to receive a password reset link."
      })
      return
    }
    if (!auth) return
    try {
      await sendPasswordResetEmail(auth, email)
      toast({
        title: "Reset Link Sent",
        description: "Check your inbox for password recovery instructions."
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message
      })
    }
  }

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex bg-white overflow-hidden font-sans">
      <div className="hidden lg:flex lg:w-1/2 relative bg-secondary overflow-hidden">
        <Image 
          src="https://picsum.photos/seed/ama-library-v3/1200/1800"
          alt="AMA Library"
          fill
          className="object-cover opacity-10 grayscale"
          priority
        />
        <div className="relative z-10 w-full flex flex-col justify-between p-16 text-white overflow-y-auto scrollbar-hide">
          <Link href="/" className="flex items-center gap-4 group">
            <div className="bg-primary rounded-2xl p-3 shadow-2xl group-hover:scale-110 transition-transform">
              <Library className="h-7 w-7 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl tracking-tighter leading-none">AMALipaLibrary</span>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent opacity-90">AMA Computer College</span>
            </div>
          </Link>
          
          <div className="space-y-12 max-w-lg">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[9px] font-bold uppercase tracking-widest">
                <Fingerprint className="h-3 w-3" /> Secure Academic Gateway
              </div>
              <h2 className="text-6xl font-bold leading-[0.95] tracking-tighter">
                Institutional <br />
                <span className="text-accent italic font-serif">Sovereignty.</span>
              </h2>
              <p className="text-slate-300 text-sm font-medium leading-relaxed max-w-sm">
                A unified ecosystem for archival precision, smart research discovery, and institutional resource management for the AMA Lipa community.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 pt-8 border-t border-white/10">
              <PillarItem 
                icon={<ShieldCheck className="h-5 w-5 text-accent" />}
                title="Unified Registry"
                desc="Automated role adoption for students, librarians, and administrative staff."
              />
              <PillarItem 
                icon={<Sparkles className="h-5 w-5 text-accent" />}
                title="Semantic Discovery"
                desc="AI-powered catalog search delivering high-relevance academic resources."
              />
              <PillarItem 
                icon={<BookOpen className="h-5 w-5 text-accent" />}
                title="Archival Integrity"
                desc="Real-time monitoring of institutional volumes and circulation health."
              />
            </div>

            <div className="flex items-center gap-12 pt-8">
              <StatItem label="Active Users" value="1.8k+" />
              <StatItem label="Digital Volumes" value="4.2k+" />
              <StatItem label="Sync Status" value="Live" />
            </div>
          </div>
          
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">
            <span>Management System v2.6</span>
            <div className="flex items-center gap-2">
              <Cpu className="h-3 w-3" />
              <span>Lipa Node 01</span>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-secondary via-secondary/98 to-primary/20" />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-[420px] space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex lg:hidden mb-6 items-center gap-3">
               <div className="bg-primary p-2 rounded-lg"><Library className="h-5 w-5 text-white" /></div>
               <span className="font-bold text-primary tracking-tighter">AMALipaLibrary</span>
            </div>
            <h1 className="text-4xl font-bold text-secondary tracking-tight">System Gateway</h1>
            <p className="text-slate-500 text-sm font-medium">Verify your institutional identity to proceed.</p>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1.5 bg-slate-200/50 rounded-2xl">
              <TabsTrigger value="login" className="font-bold text-sm rounded-xl data-[state=active]:shadow-lg">Sign In</TabsTrigger>
              <TabsTrigger value="register" className="font-bold text-sm rounded-xl data-[state=active]:shadow-lg">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type="email" 
                      placeholder="name@ama.edu.ph" 
                      className="h-14 pl-12 bg-white rounded-xl border-slate-200 focus:ring-primary/20 shadow-sm"
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Secure Password</Label>
                    <button type="button" onClick={handleForgotPassword} className="text-[10px] font-bold text-primary hover:underline">Request Recovery</button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••"
                      className="h-14 pl-12 pr-12 bg-white rounded-xl border-slate-200 focus:ring-primary/20 shadow-sm"
                      required 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-14 text-base font-bold rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-[0.98]" 
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Access System"}
                </Button>
              </form>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div>
                <div className="relative flex justify-center text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  <span className="bg-slate-50 px-4 italic">Institutional SSO</span>
                </div>
              </div>

              <Button type="button" variant="outline" className="w-full h-14 font-bold rounded-2xl bg-white border-slate-200 hover:bg-slate-50 gap-3 shadow-sm" onClick={handleGoogleSignIn}>
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </Button>
            </TabsContent>

            <TabsContent value="register" className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-primary/5 p-5 rounded-2xl border border-primary/10 flex gap-4 items-start mb-2">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                </div>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                  <strong>Managed Registration:</strong> If an administrator has pre-assigned your role, using the corresponding email will automatically configure your academic privileges.
                </p>
              </div>
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Full Name</Label>
                  <Input 
                    placeholder="Juan Dela Cruz" 
                    className="h-14 bg-white rounded-xl border-slate-200 shadow-sm"
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Email</Label>
                  <Input 
                    type="email" 
                    placeholder="institutional@ama.edu.ph" 
                    className="h-14 bg-white rounded-xl border-slate-200 shadow-sm"
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Set Secure Password</Label>
                  <div className="relative">
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••"
                      className="h-14 pr-12 bg-white rounded-xl border-slate-200 shadow-sm"
                      required 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 text-base font-bold rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 mt-2 transition-all active:scale-[0.98]" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Finalize Registration"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-center pt-8 border-t border-slate-200">
             <div className="flex items-center justify-center gap-2 mb-3">
                <History className="h-3 w-3 text-slate-300" />
                <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Secure Institutional Socket</span>
             </div>
             <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-loose max-w-[280px] mx-auto">
              Access is monitored for institutional security. By entering, you agree to the <br />
              <Link href="#" className="text-primary hover:underline">Institutional Policy Framework</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function PillarItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex items-start gap-4 group">
      <div className="bg-white/5 p-2 rounded-lg group-hover:bg-accent/20 transition-colors">
        {icon}
      </div>
      <div className="space-y-0.5">
        <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>
        <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

function StatItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xl font-bold text-white tracking-tighter">{value}</span>
      <span className="text-[9px] font-bold uppercase tracking-widest text-accent opacity-70">{label}</span>
    </div>
  );
}
