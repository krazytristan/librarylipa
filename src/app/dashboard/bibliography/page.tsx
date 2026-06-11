"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Copy, Loader2, Sparkles, Quote, FileText } from "lucide-react"
import { generateSmartCitation, SmartCitationGeneratorOutput } from "@/ai/flows/smart-citation-generator"
import { aiResourceSummarizer, AiResourceSummarizerOutput } from "@/ai/flows/ai-resource-summarizer"
import { useToast } from "@/hooks/use-toast"

export default function BibliographyPage() {
  const { toast } = useToast()
  
  const [citationForm, setCitationForm] = useState({ title: "", authors: "", year: "", type: "book", style: "APA" })
  const [isGeneratingCitation, setIsGeneratingCitation] = useState(false)
  const [citationResult, setCitationResult] = useState<SmartCitationGeneratorOutput | null>(null)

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
      toast({ title: "Citation Formatted" })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error" })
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
      toast({ title: "Summary Ready" })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error" })
    } finally {
      setIsSummarizing(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({ title: "Copied to clipboard" })
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Bibliography Hub</h1>
        <p className="text-muted-foreground font-medium text-xs">Distill research materials and manage citations.</p>
      </div>

      <Tabs defaultValue="citation" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12 bg-slate-100 p-1 rounded-lg">
          <TabsTrigger value="citation" className="font-bold text-[10px] uppercase tracking-widest rounded-md">Citation Builder</TabsTrigger>
          <TabsTrigger value="summary" className="font-bold text-[10px] uppercase tracking-widest rounded-md">Summarizer</TabsTrigger>
        </TabsList>

        <TabsContent value="citation" className="mt-8 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-lg">
            <CardHeader><CardTitle className="text-lg font-bold">Metadata</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input placeholder="Resource Title" className="h-11 bg-slate-50 border-none rounded-lg" value={citationForm.title} onChange={e => setCitationForm({ ...citationForm, title: e.target.value })} />
              <Input placeholder="Authors (e.g. John Doe, Jane Smith)" className="h-11 bg-slate-50 border-none rounded-lg" value={citationForm.authors} onChange={e => setCitationForm({ ...citationForm, authors: e.target.value })} />
              <Input placeholder="Year" type="number" className="h-11 bg-slate-50 border-none rounded-lg" value={citationForm.year} onChange={e => setCitationForm({ ...citationForm, year: e.target.value })} />
              <Select value={citationForm.style} onValueChange={v => setCitationForm({ ...citationForm, style: v })}>
                <SelectTrigger className="h-11 bg-slate-50 border-none rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="APA">APA</SelectItem><SelectItem value="MLA">MLA</SelectItem><SelectItem value="Chicago">Chicago</SelectItem></SelectContent>
              </Select>
            </CardContent>
            <CardFooter className="justify-end bg-slate-50/20 border-t border-slate-50 p-6">
              <Button onClick={handleGenerateCitation} disabled={isGeneratingCitation || !citationForm.title} className="gap-2 h-11 bg-primary font-bold text-[10px] uppercase tracking-widest">
                {isGeneratingCitation ? <Loader2 className="h-4 w-4 animate-spin" /> : <Quote className="h-4 w-4" />} Generate
              </Button>
            </CardFooter>
          </Card>

          {citationResult && (
            <Card className="bg-slate-50 border-none rounded-lg p-6 animate-in fade-in">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold uppercase text-primary">Formatted Citation</span>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(citationResult.citation)}><Copy className="h-4 w-4" /></Button>
              </div>
              <p className="text-sm font-medium italic border-l-4 border-primary pl-4 py-2">{citationResult.citation}</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="mt-8 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-lg">
            <CardContent className="pt-6">
              <Textarea placeholder="Paste content to summarize..." className="min-h-[250px] bg-slate-50 border-none rounded-lg" value={content} onChange={e => setContent(e.target.value)} />
            </CardContent>
            <CardFooter className="justify-end bg-slate-50/20 border-t border-slate-50 p-6">
              <Button onClick={handleSummarize} disabled={isSummarizing || !content} className="gap-2 h-11 bg-primary font-bold text-[10px] uppercase tracking-widest">
                {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Summarize
              </Button>
            </CardFooter>
          </Card>

          {summaryResult && (
            <Card className="bg-primary text-white border-none rounded-lg p-6 animate-in fade-in">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold uppercase text-white/60">AI Synthesis</span>
                <Button variant="ghost" size="icon" className="text-white" onClick={() => copyToClipboard(summaryResult.summary)}><Copy className="h-4 w-4" /></Button>
              </div>
              <p className="text-sm italic font-medium text-white/90">{summaryResult.summary}</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
