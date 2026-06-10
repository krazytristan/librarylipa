import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Sparkles, Globe, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-library');

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-lg p-2">
              <Library className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-primary leading-none">AMALipaLibrary</span>
              <span className="text-academic-label">AMA Computer College</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-secondary">
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="/dashboard/catalog" className="hover:text-primary transition-colors">Catalog</Link>
            <Link href="/login" className="px-4 py-2 rounded-md border border-primary/20 text-primary font-bold hover:bg-primary/5 transition-all">Sign In</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-12 pb-16 md:pt-24 md:pb-32 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-secondary text-xs font-bold">
                Advanced Academic Portal
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-secondary leading-tight">
                Scholarship, <span className="text-primary italic">Digitized.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Access the full breadth of AMA Computer College Lipa's repository. A professional ecosystem for the modern researcher.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link href="/login" passHref>
                  <Button size="lg" className="h-14 px-8 text-lg font-bold gap-2 shadow-lg shadow-primary/20 rounded-xl bg-primary hover:bg-primary/90">
                    Get Started <ArrowRight className="h-5 w-5 text-accent" />
                  </Button>
                </Link>
                <Link href="/dashboard/catalog" passHref>
                  <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold border-secondary/20 hover:bg-secondary/5 text-secondary rounded-xl">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
              
              <div className="pt-8 flex flex-wrap items-center justify-center lg:justify-start gap-8">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary">4,000+</span>
                  <span className="text-academic-label">Volumes</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary">100%</span>
                  <span className="text-academic-label">Digital Index</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-secondary">24/7</span>
                  <span className="text-academic-label">Access</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-[4/3] w-full max-w-2xl mx-auto">
              <div className="absolute inset-0 bg-secondary rounded-3xl -rotate-2 opacity-5" />
              <div className="relative h-full w-full rounded-3xl overflow-hidden shadow-xl border-4 border-white group">
                <Image 
                  src={heroImage?.imageUrl || "https://picsum.photos/seed/library1/800/600"} 
                  alt="Modern Library" 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  data-ai-hint="modern library"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-secondary/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center space-y-4 mb-16">
              <h2 className="text-primary font-bold text-sm tracking-wide">System Framework</h2>
              <h3 className="text-3xl md:text-4xl font-bold text-secondary">Designed for Academic Mastery</h3>
              <p className="text-slate-500 text-base leading-relaxed">
                A seamless synthesis of traditional archival values and digital intelligence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FeatureCard 
                icon={<Globe className="h-8 w-8" />}
                title="Global Catalog"
                description="Instant synchronization with institutional textbooks and research papers."
              />
              <FeatureCard 
                icon={<Sparkles className="h-8 w-8" />}
                title="AI Researcher"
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

        {/* Institutional Values */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative rounded-3xl overflow-hidden aspect-square shadow-xl border border-primary/10">
               <Image 
                src="https://picsum.photos/seed/student-studying/600/600" 
                alt="Student studying" 
                fill 
                className="object-cover"
                data-ai-hint="student studying"
              />
            </div>
            <div className="space-y-8">
              <h3 className="text-3xl md:text-4xl font-bold text-secondary leading-tight">Campus Integrity</h3>
              <p className="text-lg text-slate-500 leading-relaxed italic font-medium">
                In an era of rapid information expansion, AMALipaLibrary provides a focused environment prioritizing verified institutional assets.
              </p>
              <ul className="space-y-4">
                {[
                  "Verified Institutional Repositories",
                  "AI-Assisted MLA/APA Citation Engine",
                  "Cross-Campus Circulation System",
                  "Simplified Academic Transactions"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-secondary font-bold text-base">
                    <CheckCircle2 className="h-5 w-5 text-accent" /> {item}
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <Link href="/login">
                  <Button className="h-12 px-8 font-bold text-base rounded-lg bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">Register Profile</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="bg-secondary rounded-3xl p-12 md:p-20 text-center text-white relative overflow-hidden shadow-xl">
              <div className="relative z-10 space-y-8">
                <h3 className="text-3xl md:text-5xl font-bold leading-tight">Master Your Research Today.</h3>
                <p className="text-white/70 text-lg max-w-xl mx-auto">
                  Login to your institutional dashboard and explore the digital archive.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                   <Link href="/login">
                    <Button size="lg" className="bg-accent text-secondary hover:bg-accent/90 h-14 px-10 text-lg font-bold rounded-xl shadow-lg shadow-black/20">
                      Open Portal
                    </Button>
                  </Link>
                   <Link href="/dashboard/catalog">
                    <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-14 px-10 text-lg font-bold rounded-xl">
                      Catalog View
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-12 border-t px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="bg-primary rounded-lg p-2">
                <Library className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-primary">AMALipaLibrary</span>
            </div>
            <p className="text-slate-500 max-w-xs leading-relaxed text-sm font-medium italic">
              Official Digital Gateway for AMA Computer College Lipa Campus. Dedicated to technological excellence and archival integrity.
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-center space-y-4">
            <p className="text-academic-label">Institutional Management System</p>
            <p className="text-xs text-slate-400 font-bold">
              &copy; {new Date().getFullYear()} AMA Lipa Campus.
            </p>
            <div className="flex gap-6 text-[10px] font-bold text-primary uppercase tracking-wider">
              <Link href="#" className="hover:text-accent transition-colors">Ethics</Link>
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
    <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all flex flex-col gap-6 group">
      <div className="p-4 bg-accent/5 rounded-xl self-start group-hover:bg-primary group-hover:text-white transition-all duration-300">
        <div className="text-primary group-hover:text-white transition-colors">
          {icon}
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="font-bold text-xl text-secondary leading-none">{title}</h4>
        <p className="text-slate-500 leading-relaxed text-sm">{description}</p>
      </div>
    </div>
  );
}