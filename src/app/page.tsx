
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
              <span className="font-headline font-black text-2xl text-primary leading-none tracking-tighter uppercase">AMALipaLibrary</span>
              <span className="text-academic-label mt-0.5">AMA Computer College</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-headline font-bold text-secondary">
            <Link href="#features" className="hover:text-primary transition-colors tracking-wide">SYSTEM FEATURES</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors tracking-wide">EXPLORE COLLECTION</Link>
            <Link href="/login" className="px-6 py-2.5 rounded-full border-2 border-primary/20 text-primary font-black hover:bg-primary/5 transition-all tracking-tighter">PORTAL ACCESS</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-24 md:pt-32 md:pb-40">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border-2 border-accent/20 text-secondary text-xs font-black uppercase tracking-[0.2em]">
                <GraduationCap className="h-3.5 w-3.5 text-primary" /> Advanced Academic Portal
              </div>
              <h1 className="text-6xl md:text-8xl font-headline font-black text-secondary leading-[0.95] tracking-[ -0.05em]">
                Scholarship, <br />
                <span className="text-primary italic font-body font-normal underline decoration-accent decoration-8 underline-offset-8">Digitized.</span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium font-body">
                Access the full breadth of AMA Computer College Lipa's repository. A professional ecosystem for the modern researcher.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-5 justify-center lg:justify-start">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-16 px-12 text-xl font-headline font-black gap-3 shadow-2xl shadow-primary/30 hover:scale-105 transition-transform rounded-2xl bg-primary hover:bg-primary/90 tracking-tighter uppercase">
                    Initialize Session <ArrowRight className="h-6 w-6 text-accent" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-16 px-10 text-xl font-headline font-black gap-3 border-secondary/20 hover:bg-secondary/5 text-secondary rounded-2xl tracking-tighter uppercase">
                    Catalog Search
                  </Button>
                </Link>
              </div>
              
              <div className="pt-12 flex flex-wrap items-center justify-center lg:justify-start gap-12">
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-secondary tracking-tighter">4,000+</span>
                  <span className="text-academic-label">Total Volumes</span>
                </div>
                <div className="w-px h-10 bg-slate-200 hidden sm:block" />
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-secondary tracking-tighter">100%</span>
                  <span className="text-academic-label">Digital Index</span>
                </div>
                <div className="w-px h-10 bg-slate-200 hidden sm:block" />
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-secondary tracking-tighter">24/7</span>
                  <span className="text-academic-label">System Uptime</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[650px] w-full animate-in fade-in slide-in-from-right-4 duration-700 delay-200">
              <div className="absolute inset-0 bg-secondary rounded-[4rem] -rotate-3 scale-95 opacity-5" />
              <div className="absolute inset-0 bg-accent rounded-[4rem] rotate-3 scale-95 opacity-10" />
              <div className="relative h-full w-full rounded-[4rem] overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] border-8 border-white group">
                <Image 
                  src={heroImage?.imageUrl || "https://picsum.photos/seed/library1/1200/800"} 
                  alt="Modern Library" 
                  fill 
                  className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  data-ai-hint="modern library"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/60 via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-12 left-12 right-12 p-8 bg-white/95 backdrop-blur-md rounded-3xl border-2 border-white/20 transform transition-all duration-500 hover:-translate-y-4 shadow-2xl">
                  <div className="flex items-center gap-5">
                    <div className="h-14 w-14 rounded-2xl bg-accent/20 flex items-center justify-center">
                      <Sparkles className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="font-black text-secondary text-sm uppercase tracking-widest leading-none">Smart Discovery v2.0</p>
                      <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tight">Institutional search active</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-32 bg-secondary/5 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center space-y-6 mb-24">
              <h2 className="text-primary font-black uppercase tracking-[0.4em] text-sm">System Framework</h2>
              <h3 className="text-5xl md:text-7xl font-headline font-black text-secondary tracking-tighter leading-tight">
                Designed for <br />Academic Mastery
              </h3>
              <p className="text-slate-500 font-medium text-xl leading-relaxed font-body italic">
                A seamless synthesis of traditional archival values and frontier intelligence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Globe className="h-10 w-10" />}
                title="Global Catalog"
                description="Instant synchronization with institutional textbook databases, international research papers, and regional periodicals."
              />
              <FeatureCard 
                icon={<Sparkles className="h-10 w-10" />}
                title="AI Researcher"
                description="Our GenAI semantic engine analyzes research intent to deliver curated bibliographies tailored to AMA standards."
              />
              <FeatureCard 
                icon={<ShieldCheck className="h-10 w-10" />}
                title="Archival Security"
                description="Enterprise-grade resource tracking ensuring transaction transparency and collection integrity."
              />
            </div>
          </div>
        </section>

        {/* Institutional Values */}
        <section className="py-32 bg-white">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="relative rounded-[4rem] overflow-hidden aspect-square shadow-2xl border-institutional">
               <Image 
                src="https://picsum.photos/seed/student-studying/800/800" 
                alt="Student studying" 
                fill 
                className="object-cover"
                data-ai-hint="student studying"
              />
              <div className="absolute inset-0 bg-primary/5" />
            </div>
            <div className="space-y-10">
              <h3 className="text-5xl font-black text-secondary tracking-tighter">Campus Integrity</h3>
              <p className="text-xl text-slate-500 font-medium leading-relaxed font-body italic">
                In an era of rapid information expansion, AMALipaLibrary provides a focused environment prioritizing verified institutional assets.
              </p>
              <ul className="space-y-6">
                {[
                  "Verified Institutional Repositories",
                  "AI-Assisted MLA/APA Citation Engine",
                  "Cross-Campus Circulation System",
                  "Simplified Academic Transactions"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-secondary font-black tracking-tight text-lg uppercase">
                    <CheckCircle2 className="h-6 w-6 text-accent fill-accent/20" /> {item}
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <Link href="/login">
                  <Button className="h-16 px-12 font-black text-xl rounded-2xl bg-primary hover:bg-primary/90 uppercase tracking-tighter shadow-xl shadow-primary/20">Register Profile</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="bg-secondary rounded-[4rem] p-16 md:p-32 text-center text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-[120px]" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-[120px]" />
              <div className="relative z-10 space-y-10">
                <h3 className="text-5xl md:text-8xl font-black tracking-tighter leading-[0.9]">Master Your Research <br />Today.</h3>
                <p className="text-white/70 text-2xl max-w-2xl mx-auto font-medium font-body italic">
                  Login to your institutional dashboard and explore the digital archive.
                </p>
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                   <Link href="/login">
                    <Button size="lg" className="bg-accent text-secondary hover:bg-accent/90 h-16 px-14 text-xl font-black rounded-2xl border-none uppercase tracking-tighter shadow-2xl shadow-black/20">
                      Open Portal
                    </Button>
                  </Link>
                   <Link href="/dashboard/catalog">
                    <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-16 px-12 text-xl font-black rounded-2xl uppercase tracking-tighter">
                      Catalog View
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-24 border-t">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-20">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="bg-primary rounded-xl p-2">
                <Library className="h-6 w-6 text-white" />
              </div>
              <span className="font-headline font-black text-2xl text-primary uppercase tracking-tighter">AMALipaLibrary</span>
            </div>
            <p className="text-slate-500 max-w-sm leading-relaxed font-bold font-body italic text-lg">
              Official Digital Gateway for AMA Computer College Lipa Campus. Dedicated to technological excellence and archival integrity.
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-center space-y-6">
            <p className="text-academic-label">Institutional Management System</p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">
              &copy; {new Date().getFullYear()} AMA Lipa Campus.
            </p>
            <div className="flex gap-10 text-xs font-black text-primary uppercase tracking-[0.2em]">
              <Link href="#" className="hover:text-accent transition-colors">Digital Ethics</Link>
              <Link href="#" className="hover:text-accent transition-colors">Privacy</Link>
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
    <div className="p-12 bg-white rounded-[3rem] border-2 border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-4 transition-all duration-700 flex flex-col gap-10 group">
      <div className="p-6 bg-accent/5 rounded-2xl self-start group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
        <div className="text-primary group-hover:text-white transition-colors duration-500">
          {icon}
        </div>
      </div>
      <div className="space-y-4">
        <h4 className="font-headline font-black text-3xl text-secondary tracking-tighter uppercase leading-none">{title}</h4>
        <p className="text-slate-500 leading-relaxed font-medium text-lg font-body">{description}</p>
      </div>
    </div>
  );
}
