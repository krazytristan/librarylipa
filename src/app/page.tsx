import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Sparkles, Globe, ShieldCheck, Zap, Cpu } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* Institutional Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-2xl border-b border-slate-100">
        <div className="flex items-center justify-between px-8 md:px-16 py-6 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-5">
            <div className="bg-primary rounded-2xl p-3 shadow-2xl shadow-primary/30">
              <Library className="h-7 w-7 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl text-secondary tracking-tighter leading-none">AMA Lipa Library System</span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold mt-1.5">Institutional Registry</span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-12 text-sm font-bold text-secondary">
            <Link href="#framework" className="hover:text-primary transition-colors uppercase tracking-[0.2em] text-[10px]">Framework</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors uppercase tracking-[0.2em] text-[10px]">Registry</Link>
            <Link href="/login" className="px-8 py-3 rounded-2xl border-2 border-primary text-primary font-bold hover:bg-primary hover:text-white transition-all text-[10px] uppercase tracking-[0.3em] shadow-lg shadow-primary/5 active:scale-95">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Prestigious Hero Section */}
        <section className="relative pt-20 pb-32 md:pt-32 md:pb-48 px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-center lg:text-left relative z-10">
              <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-accent/10 border border-accent/20 text-secondary text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm">
                <Zap className="h-4 w-4 text-accent" /> Institutional Access Verified
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-secondary leading-[1.1] tracking-tighter">
                Scholarship, <br />
                <span className="text-primary italic font-serif">reimagined.</span>
              </h1>
              <p className="text-lg text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Experience mission-critical research and archival discovery at the AMA Lipa Library System. A professional ecosystem engineered for institutional excellence.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-5 justify-center lg:justify-start pt-4">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-16 px-10 text-base font-bold gap-3 shadow-2xl shadow-primary/30 rounded-[1.25rem] bg-primary hover:bg-primary/90 transition-all active:scale-[0.98]">
                    Launch Portal <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-16 px-10 text-base font-bold border-secondary/10 hover:bg-secondary/5 text-secondary rounded-[1.25rem] active:scale-[0.98]">
                    Explore Catalog
                  </Button>
                </Link>
              </div>
              
              <div className="pt-14 flex flex-wrap items-center justify-center lg:justify-start gap-14 border-t border-slate-100">
                <div className="flex flex-col gap-1">
                  <span className="text-3xl font-bold text-secondary tracking-tight">4.2k+</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Volumes</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-3xl font-bold text-secondary tracking-tight">100%</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Digital Sync</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-3xl font-bold text-secondary tracking-tight">Live</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Node Status</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-square w-full max-w-2xl mx-auto lg:scale-110">
              <div className="absolute inset-0 bg-secondary rounded-[3.5rem] rotate-3 opacity-5 blur-xl" />
              <div className="absolute inset-0 bg-primary rounded-[3.5rem] -rotate-3 opacity-5 blur-xl" />
              <div className="relative h-full w-full rounded-[3.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] border-[8px] border-white group">
                <Image 
                  src="https://picsum.photos/seed/ama-lipa-lib/1000/1000" 
                  alt="AMA Lipa Library System" 
                  fill 
                  className="object-cover transition-transform duration-[2s] group-hover:scale-110"
                  data-ai-hint="modern library"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/40 to-transparent opacity-60" />
              </div>
              {/* Floating Decorative UI */}
              <div className="absolute -bottom-10 -left-10 bg-white p-6 rounded-[2rem] shadow-2xl border border-slate-100 animate-bounce duration-[3000ms] hidden md:block">
                 <div className="flex items-center gap-4">
                   <div className="h-12 w-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                     <ShieldCheck className="h-6 w-6" />
                   </div>
                   <div className="flex flex-col">
                     <span className="text-xs font-bold text-secondary">Secure Socket</span>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Connection</span>
                   </div>
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* Framework Architecture Section */}
        <section id="framework" className="py-24 bg-slate-50/50 border-y border-slate-100 relative">
          <div className="max-w-7xl mx-auto px-8">
            <div className="max-w-3xl mx-auto text-center space-y-5 mb-24">
              <h2 className="text-primary font-bold text-[11px] tracking-[0.4em] uppercase">System Architecture</h2>
              <h3 className="text-3xl md:text-5xl font-bold text-secondary tracking-tighter">Designed for Institutional Mastery</h3>
              <p className="text-slate-500 text-lg font-medium leading-relaxed">
                A mission-critical synthesis of archival precision and neural research intelligence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <ArchitectureCard 
                icon={<Globe className="h-10 w-10" />}
                title="Global Catalog"
                description="Instant real-time synchronization with textbooks and resources across the campus network."
              />
              <ArchitectureCard 
                icon={<Sparkles className="h-10 w-10" />}
                title="Neural Research"
                description="Our semantic engine delivers high-relevance bibliographies tailored to AMA standards."
              />
              <ArchitectureCard 
                icon={<Cpu className="h-10 w-10" />}
                title="Archival Security"
                description="End-to-end resource tracking ensuring absolute collection integrity for the AMA Lipa Library."
              />
            </div>
          </div>
          <div className="absolute top-0 right-0 p-20 opacity-[0.02] pointer-events-none">
            <Cpu className="h-[400px] w-[400px]" />
          </div>
        </section>
      </main>

      <footer className="bg-white py-20 border-t border-slate-100 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-4">
            <div className="bg-primary rounded-xl p-3 shadow-xl">
              <Library className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-secondary tracking-tighter leading-none">AMA Lipa Library System</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Lipa Campus Registry</span>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end gap-2">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
              &copy; {new Date().getFullYear()} AMA Computer College. Institutional Registry Management.
            </p>
            <div className="flex items-center gap-4 text-primary opacity-30">
               <Cpu className="h-4 w-4" />
               <Zap className="h-4 w-4" />
               <Globe className="h-4 w-4" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ArchitectureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group relative overflow-hidden">
      <div className="p-4 bg-slate-50 rounded-2xl self-start group-hover:bg-primary transition-all duration-500 mb-8 inline-block shadow-inner">
        <div className="text-primary group-hover:text-white transition-colors">
          {icon}
        </div>
      </div>
      <div className="space-y-4 relative z-10">
        <h4 className="font-bold text-2xl text-secondary tracking-tight">{title}</h4>
        <p className="text-slate-500 text-sm leading-relaxed font-medium">{description}</p>
      </div>
      <div className="absolute -bottom-6 -right-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500">
        {icon}
      </div>
    </div>
  );
}
