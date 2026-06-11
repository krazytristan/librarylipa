
"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Copy, Check, Loader2, Sparkles, Quote, FileText, Bookmark, Trash2, Clock } from "lucide-react"
import { generateSmartCitation, SmartCitationGeneratorOutput } from "@/ai/flows/smart-citation-generator"
import { aiResourceSummarizer, AiResourceSummarizerOutput } from "@/ai/flows/ai-resource-summarizer"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useUser, useCollection } from "@/firebase"
import { collection, addDoc, serverTimestamp, deleteDoc, doc, query, orderBy } from "firebase/firestore"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

export default function BibliographyPage() {
  const { toast } = useToast()
  const db = useFirestore()
  const { user } = useUser()
  
  // Citation State
  const [citationForm, setCitationForm] = useState({
    title: "",
    authors: "",
    year: "",
    type: "book",
    style: "APA"
  })
  const [isGeneratingCitation, setIsGeneratingCitation] = useState(false)
  const [isSavingCitation, setIsSavingCitation] = useState(false)
  const [citationResult, setCitationResult] = useState<SmartCitationGeneratorOutput | null>(null)

  // Summary State
  const [content, setContent] = useState("")
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryResult, setSummaryResult] = useState<AiResourceSummarizerOutput | null>(null)

  // Archive State
  const citationsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "users", user.uid, "citations"), orderBy("createdAt", "desc"));
  }, [db, user]);

  const { data: archivedCitations, loading: archivingLoading } = useCollection<any>(citationsQuery);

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
      toast({
        variant: "destructive",
        title: "AI Engine Busy",
        description: err.message?.includes("503") 
          ? "High demand on AI services. Retrying..."
          : "Could not generate citation."
      })
    } finally {
      setIsGeneratingCitation(false)
    }
  }

  const handleSaveCitation = async () => {
    if (!db || !user || !citationResult) return;
    setIsSavingCitation(true);
    const citData = {
      citation: citationResult.citation,
      style: citationResult.citationStyleUsed,
      title: citationForm.title,
      createdAt: serverTimestamp()
    };
    
    addDoc(collection(db, "users", user.uid, "citations"), citData)
      .then(() => {
        toast({ title: "Citation Archived", description: "Resource added to your personal bibliography." });
        setCitationResult(null);
        setCitationForm({ title: "", authors: "", year: "", type: "book", style: "APA" });
      })
      .catch(() => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${user.uid}/citations`, operation: 'create', requestResourceData: citData }));
      })
      .finally(() => setIsSavingCitation(false));
  };

  const handleDeleteCitation = (citId: string) => {
    if (!db || !user) return;
    deleteDoc(doc(db, "users", user.uid, "citations", citId))
      .then(() => toast({ title: "Removed", description: "Citation removed from archive." }))
      .catch(() => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `users/${user.uid}/citations/${citId}`, operation: 'delete' }));
      });
  };

  const handleSummarize = async () => {
    if (!content) return
    setIsSummarizing(true)
    try {
      const res = await aiResourceSummarizer({ resourceContent: content })
      setSummaryResult(res)
      toast({ title: "Summary Ready", description: "AI has condensed the resource content." })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Summarizer Busy",
        description: "The AI service is temporarily busy. Please retry."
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
    <div className="space-y-8 max-w-5xl mx-auto font-sans animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Smart Bibliography Hub</h1>
        <p className="text-muted-foreground font-medium text-sm">Distill research materials and manage your academic citations.</p>
      </div>

      <Tabs defaultValue="citation" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-14 bg-slate-100 p-1.5 rounded-lg">
          <TabsTrigger value="citation" className="font-bold text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary rounded-lg shadow-sm">
            <Quote className="h-4 w-4 mr-2" /> Builder
          </TabsTrigger>
          <TabsTrigger value="summary" className="font-bold text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary rounded-lg shadow-sm">
            <FileText className="h-4 w-4 mr-2" /> Summarizer
          </TabsTrigger>
          <TabsTrigger value="archive" className="font-bold text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary rounded-lg shadow-sm">
            <Bookmark className="h-4 w-4 mr-2" /> Archive ({archivedCitations?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="citation" className="mt-8 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Citation Metadata</CardTitle>
              <CardDescription className="text-xs font-medium">Specify resource details for institutional formatting.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resource Title</label>
                <Input 
                  placeholder="e.g., Clean Architecture" 
                  className="h-12 bg-slate-50 border-none rounded-lg"
                  value={citationForm.title}
                  onChange={(e) => setCitationForm({ ...citationForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Authors (Comma Separated)</label>
                <Input 
                  placeholder="e.g., Robert C. Martin" 
                  className="h-12 bg-slate-50 border-none rounded-lg"
                  value={citationForm.authors}
                  onChange={(e) => setCitationForm({ ...citationForm, authors: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Publication Year</label>
                <Input 
                  placeholder="2024" 
                  type="number"
                  className="h-12 bg-slate-50 border-none rounded-lg"
                  value={citationForm.year}
                  onChange={(e) => setCitationForm({ ...citationForm, year: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Style</label>
                <Select value={citationForm.style} onValueChange={(v) => setCitationForm({ ...citationForm, style: v })}>
                  <SelectTrigger className="h-12 bg-slate-50 border-none rounded-lg">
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
                className="gap-2 h-12 px-8 font-bold text-[10px] uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 rounded-lg"
              >
                {isGeneratingCitation ? <Loader2 className="h-4 w-4 animate-spin" /> : <Quote className="h-4 w-4" />}
                Generate
              </Button>
            </CardFooter>
          </Card>

          {citationResult && (
            <Card className="bg-slate-50 border-none rounded-lg shadow-lg animate-in fade-in zoom-in-95">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-primary">Formatted Result ({citationResult.citationStyleUsed})</CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="hover:bg-primary/5 text-primary" onClick={() => copyToClipboard(citationResult.citation)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleSaveCitation} disabled={isSavingCitation} className="h-9 px-4 font-bold text-[10px] uppercase tracking-widest rounded-lg border-primary text-primary hover:bg-primary hover:text-white">
                    {isSavingCitation ? <Loader2 className="h-3 w-3 animate-spin" /> : <Bookmark className="h-3 w-3 mr-2" />}
                    Archive
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-base font-medium leading-relaxed border-l-4 border-primary pl-4 py-3 italic bg-white rounded-r-lg shadow-sm">
                  {citationResult.citation}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="mt-8 space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Academic Content Input</CardTitle>
              <CardDescription className="text-xs font-medium">Paste text from abstract or papers for AI distillation.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Paste content here..." 
                className="min-h-[300px] text-base bg-slate-50 border-none rounded-lg"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </CardContent>
            <CardFooter className="justify-end border-t border-slate-50 p-6 bg-slate-50/20">
              <Button 
                onClick={handleSummarize} 
                disabled={isSummarizing || !content}
                className="gap-2 h-12 px-8 font-bold text-[10px] uppercase tracking-widest bg-primary shadow-lg shadow-primary/20 rounded-lg"
              >
                {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Summarize
              </Button>
            </CardFooter>
          </Card>

          {summaryResult && (
            <Card className="bg-primary text-white border-none rounded-lg shadow-xl animate-in fade-in slide-in-from-bottom-4">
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

        <TabsContent value="archive" className="mt-8">
           <Card className="border-none shadow-xl bg-white rounded-lg overflow-hidden">
             <CardHeader className="bg-slate-50/50 border-b border-slate-100">
               <CardTitle className="text-sm font-bold text-primary flex items-center gap-2">
                 <Bookmark className="h-4 w-4" /> Personal Bibliography Archive
               </CardTitle>
             </CardHeader>
             <CardContent className="p-0">
               {archivingLoading ? (
                 <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
               ) : archivedCitations && archivedCitations.length > 0 ? (
                 <div className="divide-y divide-slate-50">
                   {archivedCitations.map((cit: any) => (
                     <div key={cit.id} className="p-6 hover:bg-slate-50/50 transition-all group">
                       <div className="flex justify-between items-start mb-3">
                         <div className="space-y-1">
                           <h4 className="font-bold text-sm text-primary">{cit.title}</h4>
                           <div className="flex items-center gap-2">
                             <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 bg-primary/5 text-primary rounded border border-primary/10">
                               Style: {cit.style}
                             </span>
                             <span className="text-[9px] text-slate-300 flex items-center gap-1 font-bold uppercase tracking-widest">
                               <Clock className="h-3 w-3" /> {cit.createdAt?.toDate ? cit.createdAt.toDate().toLocaleDateString() : 'Recent'}
                             </span>
                           </div>
                         </div>
                         <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary h-8 w-8" onClick={() => copyToClipboard(cit.citation)}>
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-slate-300 hover:text-destructive h-8 w-8" onClick={() => handleDeleteCitation(cit.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                         </div>
                       </div>
                       <p className="text-xs font-medium italic text-slate-600 leading-relaxed border-l-2 border-slate-100 pl-4 py-1">
                         {cit.citation}
                       </p>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="py-24 text-center">
                   <Bookmark className="h-10 w-10 text-slate-100 mx-auto mb-4" />
                   <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">No citations archived yet.</p>
                 </div>
               )}
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
