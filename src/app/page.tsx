import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Sparkles, Globe, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Institutional Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="flex items-center justify-between px-6 md:px-12 py-5 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <div className="bg-primary rounded-xl p-2.5 shadow-lg shadow-primary/20">
              <Library className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl text-secondary tracking-tighter leading-none">AMALipaLibrary</span>
              <span className="text-academic-label text-primary font-semibold">AMA Computer College</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-secondary">
            <Link href="#features" className="hover:text-primary transition-colors uppercase tracking-widest text-[11px]">System Framework</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors uppercase tracking-widest text-[11px]">Catalog Explorer</Link>
            <Link href="/login" className="px-6 py-2.5 rounded-xl border-2 border-primary text-primary font-bold hover:bg-primary hover:text-white transition-all text-[11px] uppercase tracking-widest">Sign In</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Academic Hero Section */}
        <section className="relative pt-16 pb-24 md:pt-24 md:pb-36 px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-accent/15 border border-accent/30 text-secondary text-[10px] font-bold uppercase tracking-[0.2em]">
                Advanced Academic Portal
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-secondary leading-[1.1] tracking-tighter">
                Scholarship, <br />
                <span className="text-primary italic font-serif">digitized.</span>
              </h1>
              <p className="text-lg text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Direct access to the comprehensive repository of AMA Lipa Campus. A professional ecosystem for the modern researcher.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-5 justify-center lg:justify-start pt-4">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-16 px-10 text-lg font-bold gap-3 shadow-xl shadow-primary/20 rounded-2xl bg-primary hover:bg-primary/90 hover:scale-[1.01] transition-all">
                    Get Started <ArrowRight className="h-5 w-5 text-accent" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-16 px-10 text-lg font-bold border-2 border-secondary/10 hover:bg-secondary/5 text-secondary rounded-2xl">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
              
              <div className="pt-10 flex flex-wrap items-center justify-center lg:justify-start gap-12 border-t border-slate-100">
                <div className="flex flex-col">
                  <span className="text-3xl font-bold text-secondary tracking-tighter">4,200+</span>
                  <span className="text-academic-label">Total Volumes</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-bold text-secondary tracking-tighter">100%</span>
                  <span className="text-academic-label">Digital Index</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-bold text-secondary tracking-tighter">24/7</span>
                  <span className="text-academic-label">Campus Access</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-square w-full max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-1000 delay-200">
              <div className="absolute inset-0 bg-secondary rounded-[3rem] -rotate-2 opacity-5" />
              <div className="absolute inset-0 bg-primary rounded-[3rem] rotate-1 opacity-5" />
              <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border-[8px] border-white group">
                <Image 
                  src="https://picsum.photos/seed/library-ama/800/800" 
                  alt="Modern Library Hub" 
                  fill 
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  data-ai-hint="modern library"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/30 to-transparent" />
              </div>
            </div>
          </div>
        </section>

        {/* System Framework Section */}
        <section id="features" className="py-24 bg-slate-50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-20">
              <h2 className="text-primary font-bold text-xs tracking-[0.4em] uppercase">System Framework</h2>
              <h3 className="text-3xl md:text-4xl font-bold text-secondary tracking-tighter">Designed for Academic Mastery</h3>
              <p className="text-slate-500 text-lg font-medium leading-relaxed">
                A seamless synthesis of traditional archival values and digital intelligence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Globe className="h-10 w-10" />}
                title="Global Catalog"
                description="Instant synchronization with institutional textbooks and research papers across the campus network."
              />
              <FeatureCard 
                icon={<Sparkles className="h-10 w-10" />}
                title="AI Researcher"
                description="Our semantic engine delivers curated bibliographies tailored to AMA Computer College standards."
              />
              <FeatureCard 
                icon={<ShieldCheck className="h-10 w-10" />}
                title="Archival Security"
                description="Enterprise-grade resource tracking ensuring collection integrity and simplified circulation."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-50 py-16 border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary rounded-xl p-2.5 shadow-lg shadow-primary/20">
                <Library className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-2xl text-secondary tracking-tighter">AMALipaLibrary</span>
            </div>
            <p className="text-slate-500 max-w-sm leading-relaxed text-sm font-medium">
              Official digital gateway for AMA Computer College Lipa Campus. Dedicated to technological excellence and archival integrity.
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-center space-y-4">
            <p className="text-academic-label text-primary font-bold">Institutional Management System</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
              &copy; {new Date().getFullYear()} AMA Lipa Campus. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col gap-6 group text-left relative overflow-hidden">
      <div className="p-4 bg-slate-50 rounded-2xl self-start group-hover:bg-primary transition-all duration-300 shadow-inner">
        <div className="text-primary group-hover:text-white transition-colors group-hover:scale-105 transition-transform duration-300">
          {icon}
        </div>
      </div>
      <div className="space-y-3">
        <h4 className="font-bold text-xl text-secondary tracking-tight group-hover:text-primary transition-colors">{title}</h4>
        <p className="text-slate-500 text-sm font-medium leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
