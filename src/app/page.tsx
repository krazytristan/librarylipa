
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Search, Sparkles, BookOpen } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-primary rounded-lg p-2">
            <Library className="h-6 w-6 text-white" />
          </div>
          <span className="font-headline font-bold text-xl text-primary tracking-tight">AMALipaLibrary</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" passHref>
            <Button variant="ghost" className="font-headline text-primary">Sign In</Button>
          </Link>
          <Link href="/login" passHref>
            <Button className="font-headline px-6">Join Library</Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-4xl space-y-10">
          <div className="space-y-6">
            <h2 className="text-primary font-headline font-bold uppercase tracking-[0.2em] text-xs">AMA Computer College Lipa Campus</h2>
            <h1 className="text-6xl md:text-8xl font-headline font-extrabold text-slate-900 leading-[1.1] tracking-tighter">
              Precision Research. <span className="text-primary">Digitized.</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
              A premium, AI-powered ecosystem designed for the next generation of AMA Computer College students. 
              Search smarter, cite faster, and manage your academic journey with elegance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard/catalog" passHref>
              <Button size="lg" className="h-16 px-10 text-lg font-headline gap-3 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                Explore Catalog <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard/ai-discovery" passHref>
              <Button size="lg" variant="outline" className="h-16 px-10 text-lg font-headline gap-3 border-primary/20 hover:bg-white text-primary">
                AI Research Assistant <Sparkles className="h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
            <FeatureCard 
              icon={<Search className="h-8 w-8 text-primary" />}
              title="Global Explorer"
              description="High-performance search across books, periodicals, and academic papers."
            />
            <FeatureCard 
              icon={<Sparkles className="h-8 w-8 text-primary" />}
              title="AI Discovery"
              description="Conversational recommendations tailored to your specific research needs."
            />
            <FeatureCard 
              icon={<BookOpen className="h-8 w-8 text-primary" />}
              title="Smart Bibliography"
              description="Automatic citation generation and professional resource summarization."
            />
          </div>
        </div>
      </main>

      <footer className="p-8 border-t bg-white text-center text-sm text-slate-500 font-medium">
        &copy; {new Date().getFullYear()} AMA Computer College Lipa Campus. All rights reserved.
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center gap-5 group">
      <div className="p-4 bg-primary/5 rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors duration-300">
        {icon}
      </div>
      <div className="space-y-2">
        <h3 className="font-headline font-bold text-xl text-slate-900">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
