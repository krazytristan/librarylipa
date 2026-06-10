
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Library, ArrowRight, Search, Sparkles, BookOpen } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-primary rounded-lg p-2">
            <Library className="h-6 w-6 text-white" />
          </div>
          <span className="font-headline font-bold text-xl text-primary">LipaStacks</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" passHref>
            <Button variant="ghost" className="font-headline">Sign In</Button>
          </Link>
          <Link href="/dashboard" passHref>
            <Button className="font-headline">Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-3xl space-y-8">
          <div className="space-y-4">
            <h2 className="text-accent font-headline font-bold uppercase tracking-widest text-sm">Empowering AMA Computer College</h2>
            <h1 className="text-5xl md:text-7xl font-headline font-extrabold text-primary leading-tight">
              A New Era of Academic <span className="text-accent">Discovery.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              LipaStacks provides students and faculty at AMA Lipa Campus with a high-performance 
              library ecosystem powered by AI. Discover resources, generate citations, and 
              manage your academic journey in one place.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard/catalog" passHref>
              <Button size="lg" className="h-14 px-8 text-lg font-headline gap-2">
                Explore Catalog <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard/ai-discovery" passHref>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-headline gap-2">
                Ask AI Assistant <Sparkles className="h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
            <FeatureCard 
              icon={<Search className="h-8 w-8 text-accent" />}
              title="Global Explorer"
              description="High-performance search across books, periodicals, and papers."
            />
            <FeatureCard 
              icon={<Sparkles className="h-8 w-8 text-accent" />}
              title="AI Discovery"
              description="Conversational recommendations based on your research needs."
            />
            <FeatureCard 
              icon={<BookOpen className="h-8 w-8 text-accent" />}
              title="Smart Bibliography"
              description="Automatic citation generation and resource summarization."
            />
          </div>
        </div>
      </main>

      <footer className="p-8 border-t text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} AMA Computer College Lipa Campus. All rights reserved.
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 bg-white rounded-2xl border shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center gap-4">
      <div className="p-3 bg-accent/10 rounded-xl">
        {icon}
      </div>
      <h3 className="font-headline font-bold text-lg text-primary">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}
