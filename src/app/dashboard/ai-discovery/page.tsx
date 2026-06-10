
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Loader2, Send, Book, Star, ExternalLink } from "lucide-react"
import { aiResearchAssistant, AIResearchAssistantOutput } from "@/ai/flows/ai-research-assistant-flow"

export default function AiDiscoveryPage() {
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
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-headline font-bold text-primary">AI Research Assistant</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Tell us about your research topic or study needs, and we'll search our global catalog 
          to find the most relevant academic resources for you.
        </p>
      </div>

      <Card className="border-2 border-primary/20 shadow-lg overflow-hidden">
        <div className="bg-primary/5 p-6 border-b">
          <h2 className="font-headline font-bold text-lg text-primary">Discovery Console</h2>
        </div>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-primary">What are you researching?</label>
            <Textarea 
              placeholder="e.g., The impact of machine learning on sustainable agriculture in the Philippines..."
              className="min-h-[120px] bg-white text-base"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-primary">Academic Context (Optional)</label>
            <Input 
              placeholder="e.g., 3rd Year BSCS student, previously studied Java and Data Science"
              className="bg-white h-12"
              value={history}
              onChange={(e) => setHistory(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="bg-glacial-white p-6 flex justify-end">
          <Button 
            size="lg" 
            className="px-10 gap-2 h-14 text-lg font-headline shadow-lg shadow-primary/20"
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
                Search with AI <Send className="h-5 w-5" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-primary text-white">
            <CardHeader>
              <CardTitle className="font-headline">Researcher's Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-lg text-primary-foreground/90 font-medium italic">
                "{result.summary}"
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {result.recommendations.map((rec, idx) => (
              <Card key={idx} className="hover:border-accent transition-all">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="capitalize text-[10px]">
                      {rec.type}
                    </Badge>
                    <div className="flex items-center gap-1 text-accent font-bold">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <span className="text-xs">{rec.relevance_score}% Relevance</span>
                    </div>
                  </div>
                  <CardTitle className="font-headline text-xl text-primary">{rec.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">By {rec.author_publisher}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {rec.description}
                  </p>
                  <div className="p-3 bg-muted rounded-md border flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">Call Number / ISBN</span>
                      <span className="text-xs font-mono font-bold text-primary">{rec.call_number_isbn}</span>
                    </div>
                    <Book className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardContent>
                <CardFooter className="border-t p-4 flex justify-between items-center">
                  <Button variant="ghost" className="text-accent gap-2">
                    View in Catalog <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button className="font-headline h-9">Reserve Item</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
