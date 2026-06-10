
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Search, Sparkles, BookOpen, GraduationCap, Globe, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-library');

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-accent/30 overflow-x-hidden">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-xl p-2 shadow-lg shadow-primary/20">
              <Library className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline font-extrabold text-xl text-primary leading-none tracking-tight">AMALipaLibrary</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-[0.2em] mt-0.5">AMA Computer College</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-headline font-semibold text-secondary">
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors">Explore</Link>
            <Link href="/login" className="px-5 py-2 rounded-full border border-primary/20 text-primary hover:bg-primary/5 transition-all">Sign In</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-24 md:pt-32 md:pb-40">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-secondary text-xs font-bold uppercase tracking-widest">
                <GraduationCap className="h-3.5 w-3.5 text-primary" /> Advanced Academic Portal
              </div>
              <h1 className="text-5xl md:text-7xl font-headline font-extrabold text-secondary leading-[1.05] tracking-tight">
                Academic Excellence, <span className="text-primary italic font-body font-normal underline decoration-accent decoration-4 underline-offset-8">Digitized.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Access the full breadth of AMA Computer College Lipa's collection. Powered by AI to help you find, cite, and master your research with unparalleled precision.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-16 px-10 text-lg font-headline gap-3 shadow-2xl shadow-primary/30 hover:scale-105 transition-transform rounded-2xl bg-primary hover:bg-primary/90">
                    Get Started Now <ArrowRight className="h-5 w-5 text-accent" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-16 px-10 text-lg font-headline gap-3 border-secondary/20 hover:bg-secondary/5 text-secondary rounded-2xl">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
              
              <div className="pt-8 flex flex-wrap items-center justify-center lg:justify-start gap-8 opacity-80">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary">4,000+</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Volumes</span>
                </div>
                <div className="w-px h-8 bg-slate-200 hidden sm:block" />
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary">100%</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Digital Support</span>
                </div>
                <div className="w-px h-8 bg-slate-200 hidden sm:block" />
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary">24/7</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Portal Access</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[600px] w-full animate-in fade-in slide-in-from-right-4 duration-700 delay-200">
              <div className="absolute inset-0 bg-secondary rounded-[3rem] -rotate-3 scale-95 transition-transform hover:rotate-0 duration-700 opacity-10" />
              <div className="absolute inset-0 bg-accent rounded-[3rem] rotate-3 scale-95 transition-transform hover:rotate-0 duration-700 opacity-20" />
              <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white group">
                <Image 
                  src={heroImage?.imageUrl || "https://picsum.photos/seed/library1/1200/800"} 
                  alt="Modern Library" 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  data-ai-hint="modern library"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-transparent to-transparent opacity-70" />
                <div className="absolute bottom-10 left-10 right-10 p-6 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 transform transition-transform duration-500 hover:-translate-y-2">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-secondary text-sm uppercase tracking-wider">Smart Discovery Engine</p>
                      <p className="text-xs text-slate-600 font-medium">AI identifies relevant research papers in milliseconds.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-32 bg-secondary/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-secondary/10 to-transparent" />
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center space-y-6 mb-24">
              <h2 className="text-primary font-headline font-bold uppercase tracking-[0.3em] text-sm">Our Ecosystem</h2>
              <h3 className="text-4xl md:text-6xl font-headline font-extrabold text-secondary tracking-tight leading-tight">
                Empowering the Scholar's Workflow
              </h3>
              <p className="text-slate-500 font-medium text-lg leading-relaxed">
                We've combined traditional library values with cutting-edge technology to create a seamless experience for AMA scholars.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <FeatureCard 
                icon={<Globe className="h-8 w-8" />}
                title="Global Catalog"
                description="Instant access to AMA's wide collection of textbooks, international research papers, and regional periodicals."
              />
              <FeatureCard 
                icon={<Sparkles className="h-8 w-8" />}
                title="AI Researcher"
                description="Our GenAI engine analyzes your research topic and suggests a curated reading list tailored to your level."
              />
              <FeatureCard 
                icon={<ShieldCheck className="h-8 w-8" />}
                title="Secure Circulation"
                description="Manage your borrows, due dates, and reservations with professional-grade security and transparency."
              />
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-32 bg-white">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative rounded-[2.5rem] overflow-hidden aspect-video shadow-2xl">
               <Image 
                src="https://picsum.photos/seed/student-studying/800/600" 
                alt="Student studying" 
                fill 
                className="object-cover"
                data-ai-hint="student studying"
              />
              <div className="absolute inset-0 bg-secondary/20" />
            </div>
            <div className="space-y-8">
              <h3 className="text-4xl font-headline font-extrabold text-secondary">Why AMALipaLibrary?</h3>
              <p className="text-lg text-slate-500 font-medium leading-relaxed">
                In an era of information overload, we provide a focused, academic-first environment that prioritizes verified resources and ethical research practices.
              </p>
              <ul className="space-y-4">
                {[
                  "Verified Institutional Resources",
                  "AI-Assisted Citation and Summarization",
                  "Cross-Campus Resource Interconnectivity",
                  "Simplified Academic Transactions"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-secondary font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-accent fill-accent/20" /> {item}
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <Link href="/login">
                  <Button className="h-14 px-8 font-headline text-lg rounded-xl bg-primary hover:bg-primary/90">Join the Community</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="bg-secondary rounded-[3rem] p-12 md:p-24 text-center text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
              <div className="relative z-10 space-y-8">
                <h3 className="text-4xl md:text-6xl font-headline font-extrabold tracking-tight">Ready to Master Your Research?</h3>
                <p className="text-white/80 text-xl max-w-2xl mx-auto font-medium">
                  Log in now to access your personalized dashboard and start exploring the digital collection.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                   <Link href="/login">
                    <Button size="lg" className="bg-accent text-secondary hover:bg-accent/90 h-16 px-12 text-xl font-headline rounded-2xl border-none">
                      Access Portal
                    </Button>
                  </Link>
                   <Link href="/dashboard/catalog">
                    <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 h-16 px-12 text-xl font-headline rounded-2xl">
                      Browse Collection
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-20 border-t">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="space-y-8">
            <div className="flex items-center gap-2">
              <div className="bg-primary rounded-lg p-1.5">
                <Library className="h-5 w-5 text-white" />
              </div>
              <span className="font-headline font-bold text-xl text-primary">AMALipaLibrary</span>
            </div>
            <p className="text-slate-500 max-sm leading-relaxed font-medium">
              The official digital gateway for the students of AMA Computer College Lipa Campus. Dedicated to academic integrity and technological excellence.
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-center space-y-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">Official Institutional Portal</p>
            <p className="text-sm text-slate-500 font-medium italic">
              &copy; {new Date().getFullYear()} AMA Computer College Lipa Campus.
            </p>
            <div className="flex gap-6 text-xs font-bold text-primary uppercase tracking-widest">
              <Link href="#" className="hover:text-accent transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-accent transition-colors">Terms</Link>
              <Link href="#" className="hover:text-accent transition-colors">Support</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-12 bg-white rounded-[3rem] border border-slate-200/60 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col gap-8 group">
      <div className="p-5 bg-accent/5 rounded-2xl self-start group-hover:bg-accent group-hover:text-secondary transition-colors duration-500">
        <div className="text-primary group-hover:text-secondary transition-colors duration-500">
          {icon}
        </div>
      </div>
      <div className="space-y-4">
        <h4 className="font-headline font-extrabold text-2xl text-secondary">{title}</h4>
        <p className="text-slate-500 leading-relaxed font-medium text-base">{description}</p>
      </div>
    </div>
  );
}
