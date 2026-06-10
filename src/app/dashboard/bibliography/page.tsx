
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Copy, Check, Loader2, Sparkles, Quote, FileText } from "lucide-react"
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
    } catch (err) {
      console.error(err)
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
    } catch (err) {
      console.error(err)
    } finally {
      setIsSummarizing(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied to clipboard",
      description: "You can now paste the text into your document."
    })
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-headline font-bold text-primary">Smart Bibliography Generator</h1>
        <p className="text-muted-foreground">Summarize academic content and generate perfectly formatted citations.</p>
      </div>

      <Tabs defaultValue="citation" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14 bg-muted/50 p-1">
          <TabsTrigger value="citation" className="font-headline text-lg data-[state=active]:bg-white data-[state=active]:text-primary">
            <Quote className="h-5 w-5 mr-2" /> Citation Builder
          </TabsTrigger>
          <TabsTrigger value="summary" className="font-headline text-lg data-[state=active]:bg-white data-[state=active]:text-primary">
            <FileText className="h-5 w-5 mr-2" /> Content Summarizer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="citation" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Citation Details</CardTitle>
              <CardDescription>Enter the metadata of the resource to format it correctly.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Resource Title</label>
                <Input 
                  placeholder="e.g., Clean Architecture" 
                  value={citationForm.title}
                  onChange={(e) => setCitationForm({ ...citationForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Authors (comma separated)</label>
                <Input 
                  placeholder="e.g., Robert C. Martin, John Doe" 
                  value={citationForm.authors}
                  onChange={(e) => setCitationForm({ ...citationForm, authors: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Year of Publication</label>
                <Input 
                  placeholder="2024" 
                  type="number"
                  value={citationForm.year}
                  onChange={(e) => setCitationForm({ ...citationForm, year: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Citation Style</label>
                <Select value={citationForm.style} onValueChange={(v) => setCitationForm({ ...citationForm, style: v })}>
                  <SelectTrigger>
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
            <CardFooter className="justify-end border-t p-6">
              <Button 
                onClick={handleGenerateCitation} 
                disabled={isGeneratingCitation || !citationForm.title}
                className="gap-2 h-12 px-8"
              >
                {isGeneratingCitation ? <Loader2 className="h-4 w-4 animate-spin" /> : <Quote className="h-4 w-4" />}
                Generate Citation
              </Button>
            </CardFooter>
          </Card>

          {citationResult && (
            <Card className="bg-glacial-white border-2 border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary">Formatted Result ({citationResult.citationStyleUsed})</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(citationResult.citation)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-body leading-relaxed border-l-4 border-primary pl-4 py-2 italic bg-white rounded-r">
                  {citationResult.citation}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Academic Content</CardTitle>
              <CardDescription>Paste the text from a book chapter, paper, or abstract below.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Paste content here..." 
                className="min-h-[300px] text-lg font-body"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </CardContent>
            <CardFooter className="justify-end border-t p-6">
              <Button 
                onClick={handleSummarize} 
                disabled={isSummarizing || !content}
                className="gap-2 h-12 px-8"
              >
                {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Summarize Content
              </Button>
            </CardFooter>
          </Card>

          {summaryResult && (
            <Card className="bg-primary/5 border-2 border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary">AI Summary</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(summaryResult.summary)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-body leading-relaxed text-foreground/80">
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
