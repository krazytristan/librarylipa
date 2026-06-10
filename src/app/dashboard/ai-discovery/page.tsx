
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Loader2, Send, Book, Star, ExternalLink, AlertCircle } from "lucide-react"
import { aiResearchAssistant, AIResearchAssistantOutput } from "@/ai/flows/ai-research-assistant-flow"
import { useToast } from "@/hooks/use-toast"

export default function AiDiscoveryPage() {
  const { toast } = useToast()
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

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold text-primary tracking-tight">AI Research Assistant</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
          Tell us about your research topic or study needs, and we'll search our global catalog 
          to find the most relevant academic resources for you.
        </p>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-2xl bg-white">
        <div className="bg-slate-50/50 p-6 border-b border-slate-100">
          <h2 className="font-bold text-lg text-primary uppercase tracking-widest text-xs">Discovery Console</h2>
        </div>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">What are you researching?</label>
            <Textarea 
              placeholder="e.g., The impact of machine learning on sustainable agriculture in the Philippines..."
              className="min-h-[120px] bg-slate-50 border-none text-base rounded-xl"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Academic Context (Optional)</label>
            <Input 
              placeholder="e.g., 3rd Year BSCS student, previously studied Java and Data Science"
              className="bg-slate-50 border-none h-12 rounded-xl"
              value={history}
              onChange={(e) => setHistory(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="bg-slate-50/30 p-6 flex justify-end">
          <Button 
            size="lg" 
            className="px-10 gap-2 h-14 text-sm font-bold shadow-lg shadow-primary/20 bg-primary rounded-xl"
            disabled={isLoading || !topic}
            onClick={handleDiscovery}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Analyzing Catalog...
              </>
            ) : (
              <>
                Search with AI <Send className="h-4 w-4" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-primary text-white border-none rounded-2xl shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Researcher's Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-lg text-white/90 font-medium italic">
                "{result.summary}"
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {result.recommendations.map((rec, idx) => (
              <Card key={idx} className="hover:shadow-xl transition-all border-none bg-white rounded-2xl shadow-lg">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="capitalize text-[8px] font-bold tracking-widest border-slate-200">
                      {rec.type}
                    </Badge>
                    <div className="flex items-center gap-1 text-accent font-bold">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <span className="text-[10px] uppercase tracking-widest">{rec.relevance_score}% Match</span>
                    </div>
                  </div>
                  <CardTitle className="font-bold text-xl text-primary">{rec.title}</CardTitle>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">By {rec.author_publisher}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-slate-500 leading-relaxed font-medium line-clamp-3">
                    {rec.description}
                  </p>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[8px] uppercase font-bold text-slate-400 tracking-widest">Call Number / ISBN</span>
                      <span className="text-[10px] font-mono font-bold text-primary">{rec.call_number_isbn}</span>
                    </div>
                    <Book className="h-4 w-4 text-slate-300" />
                  </div>
                </CardContent>
                <CardFooter className="border-t border-slate-50 p-4 flex justify-between items-center bg-slate-50/20">
                  <Button variant="ghost" className="text-primary hover:text-primary/80 font-bold text-[10px] uppercase tracking-widest gap-2">
                    Catalog <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                  <Button className="font-bold text-[10px] uppercase tracking-widest h-9 bg-primary shadow-md rounded-lg">Reserve Item</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
