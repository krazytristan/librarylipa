
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Copy, Check, Loader2, Sparkles, Quote, FileText, AlertCircle } from "lucide-react"
import { generateSmartCitation, SmartCitationGeneratorOutput } from "@/ai/flows/smart-citation-generator"
import { aiResourceSummarizer, AiResourceSummarizerOutput } from "@/ai/flows/ai-resource-summarizer"
import { useToast } from "@/hooks/use-toast"

export default function BibliographyPage() {
  const { toast } = useToast()
  
  // Citation State
  const [citationForm, setCitationForm] = useState({
    title: "",
    authors: "",
    year: "",
    type: "book",
    style: "APA"
  })
  const [isGeneratingCitation, setIsGeneratingCitation] = useState(false)
  const [citationResult, setCitationResult] = useState<SmartCitationGeneratorOutput | null>(null)

  // Summary State
  const [content, setContent] = useState("")
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryResult, setSummaryResult] = useState<AiResourceSummarizerOutput | null>(null)

  const handleGenerateCitation = async () => {
    if (!citationForm.title) return
    setIsGeneratingCitation(true)
    try {
      const res = await generateSmartCitation({
        resourceTitle: citationForm.title,
        authors: citationForm.authors.split(",").map(a => a.trim()),
        publicationYear: citationForm.year ? parseInt(citationForm.year) : undefined,
        resourceType: citationForm.type,
        citationStyle: citationForm.style
      })
      setCitationResult(res)
      toast({ title: "Citation Formatted", description: "Successfully generated institutional citation." })
    } catch (err: any) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "AI Engine Busy",
        description: err.message?.includes("503") 
          ? "The citation engine is under high load. Please retry in a moment."
          : "Could not generate citation."
      })
    } finally {
      setIsGeneratingCitation(false)
    }
  }

  const handleSummarize = async () => {
    if (!content) return
    setIsSummarizing(true)
    try {
      const res = await aiResourceSummarizer({ resourceContent: content })
      setSummaryResult(res)
      toast({ title: "Summary Ready", description: "AI has condensed the resource content." })
    } catch (err: any) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "Summarizer Busy",
        description: err.message?.includes("503") 
          ? "The summarization service is temporarily busy. Please wait a few seconds and try again."
          : "Failed to generate summary."
      })
    } finally {
      setIsSummarizing(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied to clipboard",
      description: "Ready to paste into your academic document."
    })
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Smart Bibliography Hub</h1>
        <p className="text-muted-foreground font-medium text-sm">Condense academic materials and generate perfect citations instantly.</p>
      </div>

      <Tabs defaultValue="citation" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14 bg-slate-100 p-1.5 rounded-2xl">
          <TabsTrigger value="citation" className="font-bold text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary rounded-xl shadow-sm">
            <Quote className="h-4 w-4 mr-2" /> Citation Builder
          </TabsTrigger>
          <TabsTrigger value="summary" className="font-bold text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary rounded-xl shadow-sm">
            <FileText className="h-4 w-4 mr-2" /> Content Summarizer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="citation" className="mt-8 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Citation Metadata</CardTitle>
              <CardDescription className="text-xs font-medium">Specify the resource details for accurate formatting.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resource Title</label>
                <Input 
                  placeholder="e.g., Clean Architecture" 
                  className="h-12 bg-slate-50 border-none rounded-xl"
                  value={citationForm.title}
                  onChange={(e) => setCitationForm({ ...citationForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Authors (Comma Separated)</label>
                <Input 
                  placeholder="e.g., Robert C. Martin, John Doe" 
                  className="h-12 bg-slate-50 border-none rounded-xl"
                  value={citationForm.authors}
                  onChange={(e) => setCitationForm({ ...citationForm, authors: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Publication Year</label>
                <Input 
                  placeholder="2024" 
                  type="number"
                  className="h-12 bg-slate-50 border-none rounded-xl"
                  value={citationForm.year}
                  onChange={(e) => setCitationForm({ ...citationForm, year: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Style</label>
                <Select value={citationForm.style} onValueChange={(v) => setCitationForm({ ...citationForm, style: v })}>
                  <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="APA">APA (7th Edition)</SelectItem>
                    <SelectItem value="MLA">MLA (9th Edition)</SelectItem>
                    <SelectItem value="Chicago">Chicago</SelectItem>
                    <SelectItem value="Harvard">Harvard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t border-slate-50 p-6 bg-slate-50/20">
              <Button 
                onClick={handleGenerateCitation} 
                disabled={isGeneratingCitation || !citationForm.title}
                className="gap-2 h-12 px-8 font-bold text-[11px] uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 rounded-xl"
              >
                {isGeneratingCitation ? <Loader2 className="h-4 w-4 animate-spin" /> : <Quote className="h-4 w-4" />}
                Generate Citation
              </Button>
            </CardFooter>
          </Card>

          {citationResult && (
            <Card className="bg-slate-50 border-none rounded-2xl shadow-lg animate-in fade-in zoom-in-95">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-primary">Formatted Result ({citationResult.citationStyleUsed})</CardTitle>
                <Button variant="ghost" size="icon" className="hover:bg-primary/5 text-primary" onClick={() => copyToClipboard(citationResult.citation)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-base font-medium leading-relaxed border-l-4 border-primary pl-4 py-3 italic bg-white rounded-r-xl shadow-sm">
                  {citationResult.citation}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="mt-8 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Academic Content Input</CardTitle>
              <CardDescription className="text-xs font-medium">Paste text from abstract, chapters, or papers for AI distillation.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Paste content here..." 
                className="min-h-[300px] text-base bg-slate-50 border-none rounded-xl"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </CardContent>
            <CardFooter className="justify-end border-t border-slate-50 p-6 bg-slate-50/20">
              <Button 
                onClick={handleSummarize} 
                disabled={isSummarizing || !content}
                className="gap-2 h-12 px-8 font-bold text-[11px] uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 rounded-xl"
              >
                {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Summarize Content
              </Button>
            </CardFooter>
          </Card>

          {summaryResult && (
            <Card className="bg-primary text-white border-none rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-4">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest opacity-80">AI Synthesis</CardTitle>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => copyToClipboard(summaryResult.summary)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-base font-medium leading-relaxed text-white/90 italic">
                  {summaryResult.summary}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
