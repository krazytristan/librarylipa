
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
  GoogleAuthProvider
} from "firebase/auth"
import { doc, setDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Library, Loader2, Sparkles, CheckCircle2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { PlaceHolderImages } from "@/lib/placeholder-images"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()

  const loginImage = PlaceHolderImages.find(img => img.id === 'book-abstract');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth) return
    setIsLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      router.push("/dashboard")
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth || !db) return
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
        createdAt: new Date().toISOString()
      })

      router.push("/dashboard")
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!auth || !db) return
    const provider = new GoogleAuthProvider()
    try {
      const result = await signInWithPopup(auth, provider)
      const user = result.user
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: "student",
        lastLogin: new Date().toISOString()
      }, { merge: true })

      router.push("/dashboard")
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Google Sign-In Failed",
        description: error.message
      })
    }
  }

  return (
    <div className="min-h-screen flex bg-white overflow-hidden">
      {/* Left Pane: Visuals & Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-secondary">
        <Image 
          src={loginImage?.imageUrl || "https://picsum.photos/seed/books/800/1200"}
          alt="Academic Background"
          fill
          className="object-cover opacity-10"
          data-ai-hint="academic books"
        />
        <div className="relative z-10 w-full flex flex-col justify-between p-16 text-white">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-white rounded-xl p-2 shadow-xl shadow-black/20">
              <Library className="h-8 w-8 text-primary" />
            </div>
            <span className="font-headline font-extrabold text-2xl tracking-tighter">AMALipaLibrary</span>
          </Link>
          
          <div className="space-y-8 max-w-lg">
            <div className="space-y-4">
              <h2 className="text-5xl font-headline font-extrabold leading-[1.1] tracking-tight">
                Your Academic <br />Journey Starts Here.
              </h2>
              <p className="text-xl text-white/80 font-medium leading-relaxed italic font-body">
                "The beautiful thing about learning is that no one can take it away from you."
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-4 pt-8 border-t border-white/20">
              <AuthFeature icon={<CheckCircle2 className="h-5 w-5 text-accent" />} text="Access 4,000+ Digitized Resources" />
              <AuthFeature icon={<Sparkles className="h-5 w-5 text-accent" />} text="AI-Powered Research Discovery" />
              <AuthFeature icon={<Library className="h-5 w-5 text-accent" />} text="Seamless Online Reservations" />
            </div>
          </div>
          
          <div className="text-sm font-bold uppercase tracking-[0.2em] opacity-60">
            AMA Computer College Lipa Campus
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-primary/80 mix-blend-multiply" />
      </div>

      {/* Right Pane: Auth Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-16 bg-slate-50">
        <div className="w-full max-w-[440px] space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="lg:hidden text-center mb-12">
             <div className="inline-flex items-center gap-2 mb-4">
              <div className="bg-primary rounded-lg p-1.5">
                <Library className="h-6 w-6 text-white" />
              </div>
              <span className="font-headline font-extrabold text-xl text-primary">AMALipaLibrary</span>
            </div>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h1 className="text-3xl font-headline font-extrabold text-secondary tracking-tight">Welcome to the Portal</h1>
            <p className="text-slate-500 font-medium">Please enter your student credentials to continue.</p>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 bg-slate-200/50 rounded-xl">
              <TabsTrigger value="login" className="font-headline font-bold rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary">Sign In</TabsTrigger>
              <TabsTrigger value="register" className="font-headline font-bold rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold text-secondary">Student Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="student@ama.edu.ph" 
                    className="h-12 bg-white rounded-xl border-slate-200 focus:ring-primary/20"
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password" className="font-bold text-secondary">Password</Label>
                    <button type="button" className="text-xs font-bold text-primary hover:underline">Forgot Password?</button>
                  </div>
                  <Input 
                    id="password" 
                    type="password" 
                    className="h-12 bg-white rounded-xl border-slate-200 focus:ring-primary/20"
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full h-14 text-lg font-headline rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In to Library"}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-slate-50 px-4 text-slate-400 font-bold tracking-widest">Or authenticate with</span>
                </div>
              </div>

              <Button type="button" variant="outline" className="w-full h-14 font-headline rounded-2xl bg-white border-slate-200 hover:bg-slate-50 gap-3 text-secondary" onClick={handleGoogleSignIn}>
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google Student Account
              </Button>
            </TabsContent>

            <TabsContent value="register" className="space-y-6">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="font-bold text-secondary">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Juan Dela Cruz" 
                    className="h-12 bg-white rounded-xl border-slate-200"
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email" className="font-bold text-secondary">Institutional Email</Label>
                  <Input 
                    id="reg-email" 
                    type="email" 
                    placeholder="student@ama.edu.ph" 
                    className="h-12 bg-white rounded-xl border-slate-200"
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password" className="font-bold text-secondary">Create Password</Label>
                  <Input 
                    id="reg-password" 
                    type="password" 
                    className="h-12 bg-white rounded-xl border-slate-200"
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full h-14 text-lg font-headline rounded-2xl shadow-xl shadow-primary/20 mt-4 bg-primary hover:bg-primary/90" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Researcher Profile"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="text-center text-xs text-slate-400 font-medium">
            By signing in, you agree to the AMALipaLibrary <br />
            <Link href="#" className="underline hover:text-primary transition-colors">Terms of Service</Link> and <Link href="#" className="underline hover:text-primary transition-colors">Digital Ethics Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}

function AuthFeature({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
        {icon}
      </div>
      <span className="font-headline font-semibold text-sm">{text}</span>
    </div>
  )
}
