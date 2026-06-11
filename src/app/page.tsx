import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Sparkles, Globe, ShieldCheck, Zap, Cpu } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="flex items-center justify-between px-6 md:px-12 py-5 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <div className="bg-primary rounded-xl p-2.5 shadow-sm">
              <Library className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-secondary tracking-tight leading-none">AMA Lipa Library</span>
              <span className="text-[9px] uppercase tracking-widest text-primary font-bold mt-1">System Node</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/dashboard/catalog" className="text-xs font-bold text-slate-500 hover:text-primary uppercase tracking-widest">Catalog</Link>
            <Link href="/login" passHref>
              <Button variant="outline" className="font-bold text-xs uppercase tracking-widest border-primary text-primary hover:bg-primary hover:text-white rounded-lg px-6">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 md:py-32 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Institutional Portal
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-secondary tracking-tight leading-[1.1]">
                Institutional <br />
                <span className="text-primary">Scholarship Hub.</span>
              </h1>
              <p className="text-base text-slate-500 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                A high-performance library management system engineered for the AMA Lipa community. Access academic resources and research tools with professional precision.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-14 px-8 font-bold gap-3 rounded-lg bg-primary shadow-lg shadow-primary/10">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="ghost" className="h-14 px-8 font-bold text-secondary rounded-lg">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative aspect-video lg:aspect-square rounded-2xl overflow-hidden shadow-2xl border border-slate-100">
              <Image 
                src="https://picsum.photos/seed/ama-simple/1000/1000" 
                alt="Library Interior" 
                fill 
                className="object-cover"
                data-ai-hint="library interior"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-slate-50/50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureItem 
              icon={<Globe className="h-8 w-8 text-primary" />}
              title="Global Catalog"
              description="Real-time access to all physical and digital holdings across the campus node."
            />
            <FeatureItem 
              icon={<Sparkles className="h-8 w-8 text-primary" />}
              title="AI Research"
              description="Leverage semantic intelligence for deep bibliography synthesis and discovery."
            />
            <FeatureItem 
              icon={<Cpu className="h-8 w-8 text-primary" />}
              title="Secure Archiving"
              description="End-to-end possession tracking ensuring total institutional collection integrity."
            />
          </div>
        </section>
      </main>

      <footer className="bg-white py-12 border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Library className="h-5 w-5 text-primary opacity-20" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
              © {new Date().getFullYear()} AMA Lipa Library System
            </span>
          </div>
          <div className="flex items-center gap-6 opacity-30">
            <Zap className="h-4 w-4" />
            <Cpu className="h-4 w-4" />
            <Globe className="h-4 w-4" />
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="space-y-4">
      <div className="bg-white w-14 h-14 rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
        {icon}
      </div>
      <h3 className="font-bold text-lg text-secondary tracking-tight">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed font-medium">{description}</p>
    </div>
  );
}
