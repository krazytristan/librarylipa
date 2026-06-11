"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Sparkles, 
  Loader2, 
  Send, 
  Info, 
  ExternalLink, 
  Zap, 
  BookOpen, 
  Cpu, 
  TrendingUp,
  Search,
  ArrowRight
} from "lucide-react"
import { aiResearchAssistant, AIResearchAssistantOutput } from "@/ai/flows/ai-research-assistant-flow"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export default function AiDiscoveryPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [topic, setTopic] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<AIResearchAssistantOutput | null>(null)

  const handleDiscovery = async () => {
    if (!topic) return
    setIsLoading(true)
    try {
      const output = await aiResearchAssistant({ researchTopic: topic })
      setResult(output)
      toast({ title: "Analysis Complete", description: "Semantic discovery successful." })
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: "AI service synchronization failed." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-10 max-w-6xl mx-auto font-sans animate-in fade-in duration-700 pb-12">
      {/* Redesigned Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary tracking-tight">AI Discovery Pulse</h1>
          <p className="text-slate-500 font-medium text-xs">Leveraging semantic intelligence for institutional research discovery.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-100 rounded-[1rem] shadow-sm">
          <Zap className="h-4 w-4 text-accent fill-accent" />
          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Neural Link: Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Discovery Console */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-[1.5rem] overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Search className="h-5 w-5" />
                </div>
                <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-secondary">Discovery Console</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">Research Objective</label>
                <Textarea 
                  placeholder="Describe your research topic or academic thesis..." 
                  className="min-h-[180px] bg-slate-50 border-none rounded-2xl text-sm p-4 focus:ring-primary/20 transition-all placeholder:text-slate-300" 
                  value={topic} 
                  onChange={e => setTopic(e.target.value)} 
                />
              </div>
              <Button 
                className="w-full gap-3 h-14 bg-primary text-white font-bold text-xs uppercase tracking-[0.3em] rounded-2xl shadow-xl shadow-primary/20 hover:shadow-2xl hover:scale-[1.02] transition-all" 
                disabled={isLoading || !topic} 
                onClick={handleDiscovery}
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-4 w-4" /> Initiate Discovery</>}
              </Button>
            </CardContent>
            <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex items-start gap-4">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <Info className="h-4 w-4 text-primary" />
              </div>
              <p className="text-[10px] text-slate-500 font-medium italic leading-relaxed">
                The AI analyzes the Lipa Node catalog to provide high-relevance academic cross-references.
              </p>
            </div>
          </Card>
          
          <Card className="border-none shadow-sm bg-secondary text-white rounded-[1.5rem] p-8 space-y-6">
            <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <Cpu className="h-6 w-6 text-accent" />
            </div>
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">Neural Analysis</h4>
              <p className="text-xs text-white/50 leading-relaxed font-medium">
                Our model utilizes semantic embedding to understand the context of your research, bypassing keyword limitations for deeper institutional discovery.
              </p>
            </div>
          </Card>
        </div>

        {/* Discovery Stream */}
        <div className="lg:col-span-8">
          {result ? (
            <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
              <Card className="bg-primary text-white border-none rounded-[1.5rem] p-8 relative overflow-hidden shadow-2xl">
                <div className="relative z-10 space-y-4">
                   <div className="flex items-center gap-3">
                     <TrendingUp className="h-5 w-5 text-accent" />
                     <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">Strategic Synthesis</span>
                   </div>
                   <p className="text-base italic font-medium leading-relaxed">"{result.summary}"</p>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Sparkles className="h-32 w-32" />
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-6">
                {result.recommendations.map((rec, idx) => (
                  <Card key={idx} className="border-none shadow-sm p-8 bg-white hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-[1.5rem] group">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-8">
                      <div className="space-y-4 flex-1">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest py-1 px-3 bg-slate-50 border-slate-100">{rec.type}</Badge>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-green-600 uppercase tracking-widest bg-green-50 px-2 py-0.5 rounded-full">
                            <TrendingUp className="h-3 w-3" /> {rec.relevance_score}% Match
                          </div>
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-bold text-xl text-secondary group-hover:text-primary transition-colors">{rec.title}</h4>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Authored by {rec.author_publisher}</p>
                        </div>
                        <p className="text-sm text-slate-500 leading-relaxed font-medium">{rec.description}</p>
                        <div className="flex items-center gap-4 pt-4 border-t border-slate-50">
                           <div className="flex flex-col">
                             <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Call Number</span>
                             <span className="text-xs font-mono font-bold text-secondary">{rec.call_number_isbn}</span>
                           </div>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="lg" 
                        onClick={() => router.push(`/dashboard/catalog?q=${encodeURIComponent(rec.title)}`)} 
                        className="h-14 px-8 font-bold text-[10px] uppercase tracking-[0.2em] shrink-0 rounded-2xl border-slate-200 group-hover:bg-primary group-hover:text-white transition-all group-hover:border-primary group-hover:shadow-lg group-hover:shadow-primary/20"
                      >
                        Catalog Node <ArrowRight className="h-4 w-4 ml-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] text-slate-300 space-y-6">
              <div className="h-20 w-20 bg-slate-50 rounded-[2rem] flex items-center justify-center">
                <Sparkles className="h-10 w-10 opacity-20" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-slate-400">Awaiting Research Parameters</p>
                <p className="text-xs text-slate-300 font-medium">Initiate discovery to map institutional intelligence.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
