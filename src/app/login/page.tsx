"use client"

import { useState } from "react"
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
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Library, Loader2, Sparkles, CheckCircle2, Mail, Lock, ShieldCheck } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()

  const checkFirebase = () => {
    if (!auth || !db) {
      toast({ 
        variant: "destructive", 
        title: "Connection Pending", 
        description: "Please add your Firebase API keys to Project Settings in the sidebar to enable login." 
      })
      return false
    }
    return true
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!checkFirebase()) return
    setIsLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      router.push("/dashboard")
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!checkFirebase()) return
    setIsLoading(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      await updateProfile(user, { displayName: name })
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: name,
        role: "student",
        createdAt: serverTimestamp()
      })

      router.push("/dashboard")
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
    if (!checkFirebase()) return
    const provider = new GoogleAuthProvider()
    try {
      const result = await signInWithPopup(auth, provider)
      const user = result.user
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: "student",
        lastLogin: serverTimestamp()
      }, { merge: true })

      router.push("/dashboard")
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
        description: "Please enter your institutional email to receive a reset link."
      })
      return
    }
    if (!auth) return
    try {
      await sendPasswordResetEmail(auth, email)
      toast({
        title: "Recovery Link Sent",
        description: "Verification instructions have been sent to your email."
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message
      })
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-sans overflow-hidden">
      {/* Institutional Visual Pane */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-secondary overflow-hidden">
        <Image 
          src="https://picsum.photos/seed/ama-library/800/1200"
          alt="Institutional Background"
          fill
          className="object-cover opacity-25"
          priority
          data-ai-hint="academic library"
        />
        <div className="relative z-10 w-full flex flex-col justify-between p-16 text-white">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-primary rounded-xl p-2.5 shadow-2xl shadow-black/40">
              <Library className="h-8 w-8 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-2xl tracking-tighter leading-none">AMALipaLibrary</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent opacity-80">AMA Computer College</span>
            </div>
          </Link>
          
          <div className="space-y-10 max-w-lg">
            <div className="space-y-6">
              <h2 className="text-6xl font-black leading-[1.1] tracking-tight text-white">
                Scholarly <br />
                <span className="text-accent italic font-serif">access.</span>
              </h2>
              <p className="text-xl text-white/70 leading-relaxed font-medium">
                Secure gateway for AMA Lipa Campus digital repositories and global research discovery.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-6 pt-10 border-t border-white/10">
              <AuthFeature icon={<ShieldCheck className="h-6 w-6 text-accent" />} text="Institutional Repository Explorer" />
              <AuthFeature icon={<Sparkles className="h-6 w-6 text-accent" />} text="Semantic Search Intelligence" />
              <AuthFeature icon={<Mail className="h-6 w-6 text-accent" />} text="Automated Circulation Alerts" />
            </div>
          </div>
          
          <div className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30">
            Advanced Library Management System v2.0
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-secondary via-secondary to-primary/30" />
      </div>

      {/* Access Control Pane */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-[440px] space-y-10">
          <div className="lg:hidden flex flex-col items-center">
             <div className="inline-flex items-center gap-3 mb-4">
              <div className="bg-primary rounded-lg p-2">
                <Library className="h-6 w-6 text-white" />
              </div>
              <span className="font-black text-xl text-secondary tracking-tighter uppercase">AMALipaLibrary</span>
            </div>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h1 className="text-4xl font-black text-secondary tracking-tighter">System Access</h1>
            <p className="text-slate-500 font-medium">Enter your credentials to enter the digital archives.</p>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-10 h-14 p-1.5 bg-slate-200 rounded-2xl">
              <TabsTrigger value="login" className="font-bold text-base rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all">Sign In</TabsTrigger>
              <TabsTrigger value="register" className="font-bold text-base rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2.5">
                  <Label htmlFor="email" className="font-black text-xs text-secondary/50 uppercase tracking-widest">Institutional Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="student@ama.edu.ph" 
                      className="h-14 pl-12 bg-white rounded-xl border-slate-200 focus:ring-primary/20 text-base font-medium shadow-sm"
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center px-1">
                    <Label htmlFor="password" className="font-black text-xs text-secondary/50 uppercase tracking-widest">Password</Label>
                    <button 
                      type="button" 
                      onClick={handleForgotPassword}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••"
                      className="h-14 pl-12 bg-white rounded-xl border-slate-200 focus:ring-primary/20 text-base font-medium shadow-sm"
                      required 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-16 text-lg font-black rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 mt-4 transition-all hover:scale-[1.01]" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Verify Identity"}
                </Button>
              </form>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em]">
                  <span className="bg-slate-50 px-6 text-slate-400">External Security</span>
                </div>
              </div>

              <Button type="button" variant="outline" className="w-full h-16 font-bold rounded-2xl bg-white border-slate-200 hover:bg-slate-50 gap-4 text-secondary transition-all shadow-sm group" onClick={handleGoogleSignIn}>
                <svg className="h-6 w-6 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign In with Google
              </Button>
            </TabsContent>

            <TabsContent value="register" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <form onSubmit={handleRegister} className="space-y-5">
                <div className="space-y-2.5">
                  <Label htmlFor="name" className="font-black text-xs text-secondary/50 uppercase tracking-widest">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Juan Dela Cruz" 
                    className="h-14 bg-white rounded-xl border-slate-200 text-base font-medium shadow-sm"
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="reg-email" className="font-black text-xs text-secondary/50 uppercase tracking-widest">Institutional Email</Label>
                  <Input 
                    id="reg-email" 
                    type="email" 
                    placeholder="student@ama.edu.ph" 
                    className="h-14 bg-white rounded-xl border-slate-200 text-base font-medium shadow-sm"
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="reg-password" className="font-black text-xs text-secondary/50 uppercase tracking-widest">Create Password</Label>
                  <Input 
                    id="reg-password" 
                    type="password" 
                    placeholder="••••••••"
                    className="h-14 bg-white rounded-xl border-slate-200 text-base font-medium shadow-sm"
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full h-16 text-lg font-black rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 mt-6 transition-all" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Register Profile"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-center space-y-6 pt-6 border-t border-slate-200">
             <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] leading-loose">
              Security Notice: By entering the portal, you agree to the <br />
              <Link href="#" className="text-primary hover:underline">Code of Ethics</Link> and <Link href="#" className="text-primary hover:underline">Institutional Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function AuthFeature({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-5 group">
      <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-inner group-hover:bg-accent group-hover:border-accent transition-all duration-300">
        <div className="group-hover:text-secondary group-hover:scale-110 transition-all">
          {icon}
        </div>
      </div>
      <span className="font-bold text-lg text-white/90 group-hover:text-white transition-colors">{text}</span>
    </div>
  )
}
