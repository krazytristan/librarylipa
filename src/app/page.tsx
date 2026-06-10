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
              <span className="font-black text-2xl text-secondary tracking-tighter leading-none">AMALipaLibrary</span>
              <span className="text-academic-label text-primary">AMA Computer College</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-10 text-sm font-black text-secondary tracking-tight">
            <Link href="#features" className="hover:text-primary transition-colors uppercase tracking-widest text-[11px]">System Framework</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors uppercase tracking-widest text-[11px]">Catalog Explorer</Link>
            <Link href="/login" className="px-6 py-2.5 rounded-xl border-2 border-primary text-primary font-black hover:bg-primary hover:text-white transition-all text-[11px] uppercase tracking-widest">Sign In</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Academic Hero Section */}
        <section className="relative pt-16 pb-24 md:pt-24 md:pb-36 px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10 text-center lg:text-left animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-accent/15 border-2 border-accent/30 text-secondary text-[10px] font-black uppercase tracking-[0.2em]">
                Advanced Academic Portal
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-secondary leading-[1.05] tracking-tighter">
                Scholarship, <br />
                <span className="text-primary italic font-serif">digitized.</span>
              </h1>
              <p className="text-lg md:text-2xl text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Direct access to the comprehensive repository of AMA Lipa Campus. A professional ecosystem for the modern researcher.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-5 justify-center lg:justify-start pt-4">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-16 px-10 text-lg font-black gap-3 shadow-2xl shadow-primary/30 rounded-2xl bg-primary hover:bg-primary/90 hover:scale-[1.02] transition-all">
                    Get Started <ArrowRight className="h-6 w-6 text-accent" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-16 px-10 text-lg font-black border-2 border-secondary/10 hover:bg-secondary/5 text-secondary rounded-2xl">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
              
              <div className="pt-12 flex flex-wrap items-center justify-center lg:justify-start gap-12 border-t border-slate-100">
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-secondary tracking-tighter">4,200+</span>
                  <span className="text-academic-label">Total Volumes</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-secondary tracking-tighter">100%</span>
                  <span className="text-academic-label">Digital Index</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-secondary tracking-tighter">24/7</span>
                  <span className="text-academic-label">Campus Access</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-square w-full max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-1000 delay-200">
              <div className="absolute inset-0 bg-secondary rounded-[3rem] -rotate-3 opacity-5" />
              <div className="absolute inset-0 bg-primary rounded-[3rem] rotate-2 opacity-5" />
              <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border-[10px] border-white group">
                <Image 
                  src="https://picsum.photos/seed/library-ama/800/800" 
                  alt="Modern Library Hub" 
                  fill 
                  className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  data-ai-hint="modern library"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/40 to-transparent" />
              </div>
            </div>
          </div>
        </section>

        {/* System Framework Section */}
        <section id="features" className="py-24 bg-slate-50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center space-y-5 mb-20">
              <h2 className="text-primary font-black text-xs tracking-[0.4em] uppercase">System Framework</h2>
              <h3 className="text-4xl md:text-5xl font-black text-secondary tracking-tighter">Designed for Academic Mastery</h3>
              <p className="text-slate-500 text-lg md:text-xl font-medium leading-relaxed">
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

        {/* Campus Integrity Values */}
        <section className="py-28 bg-white">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative rounded-[4rem] overflow-hidden aspect-[4/5] shadow-2xl border-[12px] border-slate-50">
               <Image 
                src="https://picsum.photos/seed/scholar/800/1000" 
                alt="AMA Scholar" 
                fill 
                className="object-cover"
                data-ai-hint="student studying"
              />
              <div className="absolute bottom-10 left-10 right-10 bg-white/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl">
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-12 w-12 rounded-full bg-accent flex items-center justify-center font-black text-secondary">AMA</div>
                  <div className="flex flex-col">
                    <span className="font-black text-secondary text-sm">Campus Standard</span>
                    <span className="text-[10px] text-primary font-bold uppercase tracking-widest">Archival Verified</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 font-bold leading-relaxed italic">"The library system provides a focused environment prioritizing verified institutional assets in an era of information expansion."</p>
              </div>
            </div>
            <div className="space-y-12">
              <div className="space-y-6">
                <h3 className="text-4xl md:text-6xl font-black text-secondary tracking-tighter leading-tight">Campus Integrity</h3>
                <p className="text-xl md:text-2xl text-slate-500 leading-relaxed font-medium">
                  We maintain a standard of technological excellence and archival precision for every student at Lipa Campus.
                </p>
              </div>
              <ul className="space-y-6">
                {[
                  "Verified Institutional Repositories",
                  "AI-Assisted MLA/APA Citation Engine",
                  "Cross-Campus Circulation System",
                  "Simplified Academic Transactions"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-5 text-secondary font-black text-lg group">
                    <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center group-hover:bg-accent transition-colors">
                      <CheckCircle2 className="h-5 w-5 text-secondary" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="pt-8">
                <Link href="/login">
                  <Button className="h-16 px-10 font-black text-lg rounded-2xl bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all">
                    Register Profile
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="bg-secondary rounded-[4rem] p-16 md:p-28 text-center text-white relative overflow-hidden shadow-2xl">
              <div className="relative z-10 space-y-10">
                <h3 className="text-4xl md:text-7xl font-black tracking-tighter leading-none">Master Your <br />Research Today.</h3>
                <p className="text-white/60 text-xl md:text-2xl max-w-2xl mx-auto font-medium">
                  Login to your institutional dashboard and explore the digital archive.
                </p>
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-4">
                   <Link href="/login">
                    <Button size="lg" className="bg-accent text-secondary hover:bg-accent/90 h-18 px-12 text-xl font-black rounded-2xl shadow-2xl shadow-black/40 hover:scale-[1.05] transition-all">
                      Open Portal
                    </Button>
                  </Link>
                   <Link href="/dashboard/catalog">
                    <Button size="lg" variant="outline" className="border-2 border-white/20 text-white hover:bg-white/10 h-18 px-12 text-xl font-black rounded-2xl">
                      Catalog View
                    </Button>
                  </Link>
                </div>
              </div>
              {/* Abstract decorative elements */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -mr-48 -mt-48" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-[120px] -ml-48 -mb-48" />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-50 py-20 border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="bg-primary rounded-xl p-2.5 shadow-lg shadow-primary/20">
                <Library className="h-6 w-6 text-white" />
              </div>
              <span className="font-black text-2xl text-secondary tracking-tighter">AMALipaLibrary</span>
            </div>
            <p className="text-slate-500 max-w-sm leading-relaxed text-base font-medium">
              Official digital gateway for AMA Computer College Lipa Campus. Dedicated to technological excellence and archival integrity.
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-center space-y-6">
            <p className="text-academic-label text-primary">Institutional Management System</p>
            <p className="text-sm text-slate-400 font-black tracking-widest uppercase">
              &copy; {new Date().getFullYear()} AMA Lipa Campus. All Rights Reserved.
            </p>
            <div className="flex gap-10 text-[10px] font-black text-secondary uppercase tracking-[0.3em]">
              <Link href="#" className="hover:text-primary transition-colors">Ethics</Link>
              <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-primary transition-colors">Security</Link>
              <Link href="#" className="hover:text-primary transition-colors">Support</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-12 bg-white rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all flex flex-col gap-8 group text-left relative overflow-hidden">
      <div className="p-5 bg-slate-50 rounded-2xl self-start group-hover:bg-primary transition-all duration-500 shadow-inner">
        <div className="text-primary group-hover:text-white transition-colors group-hover:scale-110 transition-transform duration-500">
          {icon}
        </div>
      </div>
      <div className="space-y-4">
        <h4 className="font-black text-2xl text-secondary tracking-tight group-hover:text-primary transition-colors">{title}</h4>
        <p className="text-slate-500 font-medium leading-relaxed">{description}</p>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-accent transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
    </div>
  );
}
