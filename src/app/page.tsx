
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Search, Sparkles, BookOpen, GraduationCap, Globe, ShieldCheck } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-library');

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-primary/10">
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
          <div className="hidden md:flex items-center gap-8 text-sm font-headline font-semibold text-slate-600">
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors">Explore</Link>
            <Link href="/login" className="px-5 py-2 rounded-full border border-primary/20 text-primary hover:bg-primary/5 transition-all">Sign In</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section - Modern Split Layout */}
        <section className="relative overflow-hidden pt-16 pb-24 md:pt-32 md:pb-40">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
                <GraduationCap className="h-3.5 w-3.5" /> Next-Gen Academic Portal
              </div>
              <h1 className="text-5xl md:text-7xl font-headline font-extrabold text-slate-900 leading-[1.05] tracking-tight">
                Academic Excellence, <span className="text-primary italic font-body font-normal">Digitized.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Access the full breadth of AMA Computer College Lipa's collection. Powered by AI to help you find, cite, and master your research.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-16 px-10 text-lg font-headline gap-3 shadow-2xl shadow-primary/30 hover:scale-105 transition-transform rounded-2xl">
                    Get Started Now <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-16 px-10 text-lg font-headline gap-3 border-slate-200 hover:bg-slate-50 rounded-2xl">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
              <div className="pt-8 flex items-center justify-center lg:justify-start gap-8 opacity-50 grayscale hover:grayscale-0 transition-all">
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-2xl font-bold text-slate-900">4k+</span>
                  <span className="text-xs font-bold uppercase tracking-wider">Resources</span>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-2xl font-bold text-slate-900">100%</span>
                  <span className="text-xs font-bold uppercase tracking-wider">Digital Support</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[600px] w-full animate-in fade-in slide-in-from-right-4 duration-700 delay-200">
              <div className="absolute inset-0 bg-primary/10 rounded-[3rem] -rotate-3 scale-95" />
              <div className="absolute inset-0 bg-slate-100 rounded-[3rem] rotate-3 scale-95" />
              <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
                <Image 
                  src={heroImage?.imageUrl || "https://picsum.photos/seed/library1/1200/800"} 
                  alt="Modern Library" 
                  fill 
                  className="object-cover"
                  data-ai-hint="modern library"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent" />
                <div className="absolute bottom-10 left-10 right-10 p-6 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-primary">Smart Discovery</p>
                      <p className="text-sm text-slate-600 font-medium">AI identifies 98% relevant research papers instantly.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center space-y-4 mb-20">
              <h2 className="text-primary font-headline font-bold uppercase tracking-[0.3em] text-sm">System Capabilities</h2>
              <h3 className="text-4xl md:text-5xl font-headline font-extrabold text-slate-900 tracking-tight">The Future of Campus Learning</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Globe className="h-8 w-8 text-primary" />}
                title="Global Catalog"
                description="Instant access to AMA's wide collection of textbooks, research, and regional periodicals."
              />
              <FeatureCard 
                icon={<Sparkles className="h-8 w-8 text-primary" />}
                title="AI Researcher"
                description="Our GenAI engine analyzes your topic and suggests the perfect reading list tailored to your level."
              />
              <FeatureCard 
                icon={<ShieldCheck className="h-8 w-8 text-primary" />}
                title="Smart Circulation"
                description="Manage your borrows, due dates, and reservations with professional-grade security."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-16 border-t">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="bg-primary rounded-lg p-1.5">
                <Library className="h-5 w-5 text-white" />
              </div>
              <span className="font-headline font-bold text-xl text-primary">AMALipaLibrary</span>
            </div>
            <p className="text-slate-500 max-w-sm leading-relaxed">
              Empowering the students of AMA Computer College Lipa Campus with cutting-edge academic resources.
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-center">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Official Institution Portal</p>
            <p className="text-sm text-slate-500 font-medium italic">
              &copy; {new Date().getFullYear()} AMA Computer College Lipa Campus. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-10 bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col gap-6">
      <div className="p-4 bg-primary/5 rounded-2xl self-start">
        {icon}
      </div>
      <div className="space-y-3">
        <h4 className="font-headline font-extrabold text-2xl text-slate-900">{title}</h4>
        <p className="text-slate-500 leading-relaxed font-medium">{description}</p>
      </div>
    </div>
  );
}
