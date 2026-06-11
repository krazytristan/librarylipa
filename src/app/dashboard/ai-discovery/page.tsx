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
  TrendingUp,
  Search,
  ArrowRight,
  Zap,
  Cpu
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
      toast({ title: "Analysis complete", description: "Semantic discovery successful." })
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: "AI service synchronization failed." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-sans animate-in fade-in duration-700 pb-16 px-4">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">AI discovery pulse</h1>
          <p className="text-slate-500 font-medium text-xs">Leveraging semantic intelligence for institutional research discovery.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-100 rounded-lg shadow-sm">
          <Zap className="h-3.5 w-3.5 text-accent fill-accent" />
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Neural link active</span>
        </div>
      </div>

      {/* Full-Width Horizontal Console */}
      <Card className="border-none shadow-sm bg-white rounded-lg overflow-hidden">
        <CardHeader className="bg-slate-50/30 border-b border-slate-100 p-6 flex flex-row items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
            <Search className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-secondary">Discovery console</CardTitle>
            <p className="text-[10px] text-slate-400 font-medium">Define your research parameters below</p>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-6 items-end">
            <div className="flex-1 w-full space-y-2">
              <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Research objective</label>
              <Textarea 
                placeholder="Describe your research topic or academic thesis..." 
                className="min-h-[100px] bg-slate-50 border-none rounded-lg text-sm p-4 focus:ring-primary/5 transition-all placeholder:text-slate-300 shadow-inner" 
                value={topic} 
                onChange={e => setTopic(e.target.value)} 
              />
            </div>
            <Button 
              className="w-full lg:w-64 h-12 bg-primary text-white font-bold text-xs tracking-wider rounded-lg shadow-lg shadow-primary/10 transition-all hover:scale-[1.01]" 
              disabled={isLoading || !topic} 
              onClick={handleDiscovery}
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-4 w-4 mr-2" /> Initiate discovery</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Discovery Results Stream */}
      <div className="space-y-6">
        {result ? (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
            {/* Synthesis Highlight */}
            <Card className="bg-secondary text-white border-none rounded-lg p-8 relative overflow-hidden shadow-xl">
              <div className="relative z-10 space-y-4">
                 <div className="flex items-center gap-3">
                   <TrendingUp className="h-4 w-4 text-accent" />
                   <span className="text-[10px] font-bold text-accent tracking-widest uppercase">Strategic synthesis</span>
                 </div>
                 <p className="text-base italic font-medium leading-relaxed opacity-90">"{result.summary}"</p>
              </div>
              <Sparkles className="absolute -bottom-8 -right-8 h-40 w-40 text-white opacity-[0.03] pointer-events-none" />
            </Card>

            {/* Horizontal Result Cards */}
            <div className="grid grid-cols-1 gap-4">
              {result.recommendations.map((rec, idx) => (
                <Card key={idx} className="border-none shadow-sm p-6 bg-white hover:shadow-md transition-all duration-300 rounded-lg group border border-slate-50">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="space-y-4 flex-1 w-full">
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge variant="outline" className="text-[8px] font-bold py-0.5 px-3 bg-slate-50 border-slate-100 text-slate-400 rounded-lg uppercase tracking-widest">
                          {rec.type}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-3 py-0.5 rounded-full tracking-wider">
                          <TrendingUp className="h-3 w-3" /> {rec.relevance_score}% Match
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-lg text-secondary group-hover:text-primary transition-colors leading-tight">{rec.title}</h4>
                        <p className="text-[10px] font-bold text-primary italic">By {rec.author_publisher}</p>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium line-clamp-2">{rec.description}</p>
                    </div>

                    <div className="flex flex-row md:flex-col items-center md:items-end gap-6 shrink-0 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-slate-50">
                      <div className="flex flex-col md:text-right">
                        <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Call number</span>
                        <span className="text-[10px] font-mono font-bold text-secondary">{rec.call_number_isbn}</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => router.push(`/dashboard/catalog?q=${encodeURIComponent(rec.title)}`)} 
                        className="h-10 px-5 font-bold text-[9px] uppercase tracking-widest rounded-lg border-slate-200 hover:bg-primary hover:text-white transition-all group-hover:border-primary group-hover:shadow-md ml-auto"
                      >
                        Catalog node <ArrowRight className="h-3.5 w-3.5 ml-2" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-32 flex flex-col items-center justify-center bg-white border-2 border-dashed border-slate-100 rounded-lg text-slate-300 space-y-4">
            <div className="h-16 w-16 bg-slate-50 rounded-lg flex items-center justify-center">
              <Sparkles className="h-8 w-8 opacity-20" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Awaiting research parameters</p>
              <p className="text-xs text-slate-300 font-medium italic">Initiate discovery to map institutional intelligence.</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Context Card */}
      {!result && (
        <Card className="border-none shadow-sm bg-primary text-white rounded-lg p-8 overflow-hidden relative">
          <div className="relative z-10 flex items-center gap-6">
            <div className="h-12 w-12 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Cpu className="h-6 w-6 text-accent" />
            </div>
            <div className="space-y-1">
              <h4 className="text-[11px] font-bold text-accent tracking-widest uppercase">Neural analysis enabled</h4>
              <p className="text-xs text-white/70 leading-relaxed font-medium">
                Our model utilizes semantic embedding to understand the context of your research, bypassing keyword limitations for deeper institutional discovery across all AMA Lipa archives.
              </p>
            </div>
          </div>
          <Sparkles className="absolute top-0 right-0 h-32 w-32 text-white opacity-[0.02] pointer-events-none" />
        </Card>
      )}
    </div>
  )
}
