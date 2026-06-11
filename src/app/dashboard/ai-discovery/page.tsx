"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Loader2, Send, Info, ExternalLink } from "lucide-react"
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
      toast({ title: "Analysis Complete", description: "Relevant resources identified." })
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: "AI service unavailable." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans animate-in fade-in duration-700">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">AI Discovery</h1>
        <p className="text-slate-500 font-medium text-xs">Leverage institutional intelligence to find research materials.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <Card className="border-none shadow-sm bg-white rounded-lg">
            <CardHeader><CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2"><Info className="h-4 w-4" /> Discovery Console</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Textarea placeholder="What are you researching?" className="min-h-[150px] bg-slate-50 border-none rounded-lg text-sm" value={topic} onChange={e => setTopic(e.target.value)} />
              <Button className="w-full gap-2 h-12 bg-primary font-bold text-xs uppercase" disabled={isLoading || !topic} onClick={handleDiscovery}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Analyze</>}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {result ? (
            <div className="space-y-4">
              <Card className="bg-primary text-white border-none rounded-lg p-6">
                <p className="text-sm italic font-medium">"{result.summary}"</p>
              </Card>
              {result.recommendations.map((rec, idx) => (
                <Card key={idx} className="border-none shadow-sm p-6 hover:shadow-md transition-all rounded-lg">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-2">
                      <Badge variant="outline" className="text-[9px] font-bold uppercase">{rec.type}</Badge>
                      <h4 className="font-bold text-lg text-primary">{rec.title}</h4>
                      <p className="text-[10px] font-bold text-slate-400">By {rec.author_publisher}</p>
                      <p className="text-xs text-slate-500 leading-relaxed">{rec.description}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/catalog?q=${encodeURIComponent(rec.title)}`)} className="h-9 font-bold text-[10px] uppercase shrink-0">Catalog <ExternalLink className="h-3 w-3 ml-2" /></Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-lg text-slate-300">
              <Sparkles className="h-10 w-10 mb-2 opacity-20" />
              <p className="text-[10px] font-bold uppercase tracking-widest italic">Awaiting Search Matrix</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
