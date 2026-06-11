"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Loader2, Send, Book, Star, ExternalLink, AlertCircle, Info } from "lucide-react"
import { aiResearchAssistant, AIResearchAssistantOutput } from "@/ai/flows/ai-research-assistant-flow"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export default function AiDiscoveryPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [topic, setTopic] = useState("")
  const [history, setHistory] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<AIResearchAssistantOutput | null>(null)

  const handleDiscovery = async () => {
    if (!topic) return
    setIsLoading(true)
    try {
      const output = await aiResearchAssistant({
        researchTopic: topic,
        studyHistory: history
      })
      setResult(output)
      toast({
        title: "Analysis Complete",
        description: "AI has successfully mapped the catalog to your research needs."
      })
    } catch (error: any) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Research Assistant Unavailable",
        description: error.message?.includes("503") 
          ? "The AI engine is currently experiencing high demand. Please try your search again in a few moments."
          : "An unexpected error occurred. Please verify your connection."
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReserve = (title: string) => {
    toast({
      title: "Redirecting to Catalog",
      description: `Locating institutional records for "${title}"...`
    })
    router.push(`/dashboard/catalog?q=${encodeURIComponent(title)}`)
  }

  return (
    <div className="space-y-10 max-w-6xl mx-auto font-sans animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full mb-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Research Engine</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Semantic Discovery</h1>
          <p className="text-slate-500 font-medium text-sm max-w-xl leading-relaxed">
            Utilize institutional intelligence to map your research topics to available academic resources.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Discovery Console */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden sticky top-28">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
              <CardTitle className="text-[11px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                <Info className="h-4 w-4" /> Discovery Console
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Research Topic / Abstract</label>
                <Textarea 
                  placeholder="Describe your research focus in detail..."
                  className="min-h-[160px] bg-slate-50 border-none text-sm rounded-lg focus-visible:ring-1 focus-visible:ring-primary/20"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Academic Context (Optional)</label>
                <Input 
                  placeholder="e.g. BSCS Student, focus on ML"
                  className="bg-slate-50 border-none h-12 rounded-lg focus-visible:ring-1 focus-visible:ring-primary/20 text-sm"
                  value={history}
                  onChange={(e) => setHistory(e.target.value)}
                />
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex gap-3">
                <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">
                  The discovery engine analyzes current institutional holdings and archival papers to generate these insights.
                </p>
              </div>
            </CardContent>
            <CardFooter className="p-6 bg-slate-50/20 border-t border-slate-100">
              <Button 
                size="lg" 
                className="w-full gap-2 h-14 text-xs font-bold uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 rounded-lg transition-all active:scale-[0.98]"
                disabled={isLoading || !topic}
                onClick={handleDiscovery}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Catalog...
                  </>
                ) : (
                  <>
                    Analyze Institutional Registry <Send className="h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-7 space-y-8">
          {result ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Researcher Insight Card */}
              <Card className="bg-primary text-white border-none rounded-lg shadow-2xl relative overflow-hidden">
                <CardHeader className="relative z-10 pb-2">
                  <div className="flex items-center gap-2 text-accent">
                    <Sparkles className="h-4 w-4" />
                    <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em]">Institutional Insight</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10 pb-8">
                  <p className="leading-relaxed text-base md:text-lg text-white/90 font-medium italic pr-12">
                    "{result.summary}"
                  </p>
                </CardContent>
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Sparkles className="h-40 w-40" />
                </div>
              </Card>

              {/* Recommendations Grid */}
              <div className="grid grid-cols-1 gap-6">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 pl-2">Highly Relevant Catalog Matches</h3>
                {result.recommendations.map((rec, idx) => (
                  <Card key={idx} className="hover:shadow-xl transition-all duration-300 border-none bg-white rounded-lg shadow-lg group overflow-hidden">
                    <div className="flex flex-col md:flex-row h-full">
                      {/* Left: Metadata & Score */}
                      <div className="w-full md:w-48 bg-slate-50 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-100 shrink-0">
                        <div className="space-y-4">
                          <Badge variant="outline" className="capitalize text-[8px] font-bold tracking-widest bg-white rounded-md border-slate-200">
                            {rec.type}
                          </Badge>
                          <div className="space-y-1">
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Relevance</span>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 bg-slate-200 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-accent rounded-full transition-all duration-1000" 
                                  style={{ width: `${rec.relevance_score}%` }} 
                                />
                              </div>
                              <span className="text-[10px] font-bold text-primary font-mono">{rec.relevance_score}%</span>
                            </div>
                          </div>
                        </div>
                        <div className="pt-4 flex flex-col">
                           <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Reference ID</span>
                           <span className="text-[10px] font-mono font-bold text-slate-500 truncate">{rec.call_number_isbn}</span>
                        </div>
                      </div>

                      {/* Right: Content & Action */}
                      <div className="flex-1 p-6 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-bold text-xl text-slate-900 group-hover:text-primary transition-colors leading-tight">
                              {rec.title}
                            </h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                              By {rec.author_publisher}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed font-medium line-clamp-3">
                            {rec.description}
                          </p>
                        </div>
                        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-50 mt-4">
                          <Button 
                            variant="ghost" 
                            className="text-primary hover:text-primary/80 hover:bg-primary/5 font-bold text-[10px] uppercase tracking-widest gap-2 h-9 p-0 px-4"
                            onClick={() => router.push(`/dashboard/catalog?q=${encodeURIComponent(rec.title)}`)}
                          >
                            Catalog <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                          <Button 
                            className="font-bold text-[10px] uppercase tracking-widest h-10 px-6 bg-primary shadow-md hover:shadow-lg transition-all rounded-lg"
                            onClick={() => handleReserve(rec.title)}
                          >
                            Request Hold
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center space-y-6 border-2 border-dashed border-slate-100 rounded-lg bg-slate-50/30">
              <div className="p-6 bg-white rounded-full shadow-lg">
                 <Sparkles className="h-10 w-10 text-slate-200" />
              </div>
              <div className="space-y-2 max-w-sm px-6">
                <h3 className="text-lg font-bold text-slate-400">Awaiting Search Matrix</h3>
                <p className="text-xs font-medium text-slate-400 leading-relaxed italic">
                  Configure your research topic in the Discovery Console to generate high-relevance catalog mappings.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
