import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Sparkles, Globe, ShieldCheck } from 'lucide-react';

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
              <span className="font-bold text-xl text-secondary tracking-tighter leading-none">AMALipaLibrary</span>
              <span className="text-[10px] uppercase tracking-widest text-primary font-bold">AMA Computer College</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-secondary">
            <Link href="#features" className="hover:text-primary transition-colors uppercase tracking-widest text-[10px]">Framework</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors uppercase tracking-widest text-[10px]">Catalog</Link>
            <Link href="/login" className="px-6 py-2 rounded-lg border border-primary text-primary font-bold hover:bg-primary hover:text-white transition-all text-[10px] uppercase tracking-widest">Sign In</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Institutional Hero Section */}
        <section className="relative pt-16 pb-24 md:pt-24 md:pb-36 px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-secondary text-[9px] font-bold uppercase tracking-wider">
                Advanced Student Portal
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-secondary leading-[1.2] tracking-tight">
                Student Success, <br />
                <span className="text-primary italic font-serif">digitized.</span>
              </h1>
              <p className="text-base text-slate-500 max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
                Direct access to the comprehensive repository of AMA Lipa Campus. A professional ecosystem for the modern student.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start pt-2">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-14 px-8 text-base font-bold gap-2 shadow-lg shadow-primary/10 rounded-xl bg-primary hover:bg-primary/90 transition-all">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold border-secondary/10 hover:bg-secondary/5 text-secondary rounded-xl">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
              
              <div className="pt-10 flex flex-wrap items-center justify-center lg:justify-start gap-10 border-t border-slate-100">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary tracking-tight">4,200+</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Volumes</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary tracking-tight">100%</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Digital</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary tracking-tight">24/7</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Access</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-square w-full max-w-xl mx-auto">
              <div className="absolute inset-0 bg-secondary rounded-[2.5rem] -rotate-2 opacity-5" />
              <div className="relative h-full w-full rounded-[2.5rem] overflow-hidden shadow-xl border-4 border-white group">
                <Image 
                  src="https://picsum.photos/seed/library-ama/800/800" 
                  alt="Modern Library Hub" 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  data-ai-hint="modern library"
                />
              </div>
            </div>
          </div>
        </section>

        {/* System Framework Section */}
        <section id="features" className="py-20 bg-slate-50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center space-y-3 mb-16">
              <h2 className="text-primary font-bold text-[10px] tracking-[0.3em] uppercase">System Framework</h2>
              <h3 className="text-2xl md:text-3xl font-bold text-secondary tracking-tight">Designed for Student Mastery</h3>
              <p className="text-slate-500 text-base font-medium leading-relaxed">
                A synthesis of traditional archival values and digital intelligence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Globe className="h-8 w-8" />}
                title="Global Catalog"
                description="Instant synchronization with institutional textbooks across the campus network."
              />
              <FeatureCard 
                icon={<Sparkles className="h-8 w-8" />}
                title="AI Research"
                description="Our semantic engine delivers curated bibliographies tailored to AMA standards."
              />
              <FeatureCard 
                icon={<ShieldCheck className="h-8 w-8" />}
                title="Archival Security"
                description="Enterprise-grade resource tracking ensuring collection integrity."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-50 py-12 border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-lg p-2 shadow-md">
              <Library className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-secondary tracking-tight">AMALipaLibrary</span>
          </div>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">
            &copy; {new Date().getFullYear()} AMA Lipa Campus. Institutional Management System.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
      <div className="p-3 bg-slate-50 rounded-xl self-start group-hover:bg-primary transition-all duration-300 mb-4 inline-block">
        <div className="text-primary group-hover:text-white transition-colors">
          {icon}
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="font-bold text-lg text-secondary tracking-tight">{title}</h4>
        <p className="text-slate-500 text-sm font-medium leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
