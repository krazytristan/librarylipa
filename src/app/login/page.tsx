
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
import { Library, Loader2, Mail, Lock, ShieldCheck, Sparkles, Eye, EyeOff, Info } from "lucide-react"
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
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Invalid credentials or institutional record not found."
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
      // 1. Check if an institutional record already exists for this email
      const q = query(collection(db, "users"), where("email", "==", email.toLowerCase()));
      const querySnapshot = await getDocs(q);
      
      let preAssignedData: any = null;
      let existingDocId: string | null = null;

      querySnapshot.forEach((doc) => {
        // We look for a doc that doesn't have a UID yet (pre-registered by admin)
        // or just take the existing one to merge roles
        preAssignedData = doc.data();
        existingDocId = doc.id;
      });

      // 2. Create the Auth account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      await updateProfile(user, { displayName: name })
      
      const isAdminEmail = email.toLowerCase() === 'admin@ama.edu.ph'
      
      // 3. Set the official profile using the UID as the document ID
      const finalRole = preAssignedData?.role || (isAdminEmail ? "admin" : "student");
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email?.toLowerCase(),
        displayName: name || preAssignedData?.displayName,
        role: finalRole,
        studentId: preAssignedData?.studentId || "",
        course: preAssignedData?.course || "",
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      })

      // 4. Cleanup: If the pre-assigned record had a different ID (auto-generated), remove it
      if (existingDocId && existingDocId !== user.uid) {
        await deleteDoc(doc(db, "users", existingDocId));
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
        // Look for pre-assigned record
        const q = query(collection(db, "users"), where("email", "==", user.email?.toLowerCase()));
        const querySnapshot = await getDocs(q);
        let preAssignedData: any = null;
        let existingDocId: string | null = null;

        querySnapshot.forEach((doc) => {
          preAssignedData = doc.data();
          existingDocId = doc.id;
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
          await deleteDoc(doc(db, "users", existingDocId));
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
      toast({
        variant: "destructive",
        title: "External Auth Error",
        description: error.message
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
          src="https://picsum.photos/seed/ama-library-v2/800/1200"
          alt="Library"
          fill
          className="object-cover opacity-20"
          priority
        />
        <div className="relative z-10 w-full flex flex-col justify-between p-12 text-white">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-primary rounded-xl p-2.5 shadow-xl">
              <Library className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tighter leading-none">AMALipaLibrary</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent opacity-80">AMA Computer College</span>
            </div>
          </Link>
          
          <div className="space-y-10 max-w-md">
            <h2 className="text-5xl font-bold leading-tight tracking-tight">
              Institutional <br />
              <span className="text-accent italic font-serif">access.</span>
            </h2>
            <div className="space-y-6 pt-6 border-t border-white/10">
              <div className="flex items-center gap-4">
                <ShieldCheck className="h-5 w-5 text-accent" />
                <span className="font-medium text-sm">Secure Gateway</span>
              </div>
              <div className="flex items-center gap-4">
                <Sparkles className="h-5 w-5 text-accent" />
                <span className="font-medium text-sm">AI Discovery Intelligence</span>
              </div>
            </div>
          </div>
          
          <div className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-30">
            Official Academic Management System v2.0
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-secondary via-secondary to-primary/20" />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-[400px] space-y-8">
          <div className="space-y-1 text-center lg:text-left">
            <h1 className="text-3xl font-bold text-secondary tracking-tight">System Access</h1>
            <p className="text-slate-500 text-sm font-medium">Verify your identity to enter the archives.</p>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 bg-slate-200 rounded-xl">
              <TabsTrigger value="login" className="font-bold text-sm rounded-lg">Sign In</TabsTrigger>
              <TabsTrigger value="register" className="font-bold text-sm rounded-lg">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-6 animate-in fade-in duration-300">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type="email" 
                      placeholder="institutional@ama.edu.ph" 
                      className="h-12 pl-12 bg-white rounded-lg border-slate-200"
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password</Label>
                    <button type="button" onClick={handleForgotPassword} className="text-[10px] font-bold text-primary hover:underline">Forgot Password?</button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••"
                      className="h-12 pl-12 pr-12 bg-white rounded-lg border-slate-200"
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
                  className="w-full h-14 text-base font-bold rounded-xl shadow-lg shadow-primary/10 bg-primary hover:bg-primary/90 transition-all" 
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In"}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div>
                <div className="relative flex justify-center text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  <span className="bg-slate-50 px-4">Social Verification</span>
                </div>
              </div>

              <Button type="button" variant="outline" className="w-full h-14 font-bold rounded-xl bg-white border-slate-200 hover:bg-slate-50 gap-3" onClick={handleGoogleSignIn}>
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign In with Google
              </Button>
            </TabsContent>

            <TabsContent value="register" className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 flex gap-3 items-start mb-2">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                  <strong>Institutional Check:</strong> If an admin already added you, use that same email to automatically recover your role.
                </p>
              </div>
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Full Name</Label>
                  <Input 
                    placeholder="Juan Dela Cruz" 
                    className="h-12 bg-white rounded-lg border-slate-200 font-sans"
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
                    className="h-12 bg-white rounded-lg border-slate-200"
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password</Label>
                  <div className="relative">
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••"
                      className="h-12 pr-12 bg-white rounded-lg border-slate-200"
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
                <Button type="submit" className="w-full h-14 text-base font-bold rounded-xl shadow-lg shadow-primary/10 bg-primary hover:bg-primary/90 mt-2" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-center pt-8 border-t border-slate-200">
             <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-loose">
              Secure institutional gateway. By entering, you agree to the <br />
              <Link href="#" className="text-primary hover:underline">Institutional Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
