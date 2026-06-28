'use client';

import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Copy, 
  Loader2, 
  Sparkles, 
  Quote, 
  FileUp, 
  CheckCircle2 
} from "lucide-react";
import { generateSmartCitation, SmartCitationGeneratorOutput } from "@/ai/flows/smart-citation-generator";
import { aiResourceSummarizer, AiResourceSummarizerOutput } from "@/ai/flows/ai-resource-summarizer";
import { useToast } from "@/hooks/use-toast";

// pdfjs worker configuration
import * as pdfjs from "pdfjs-dist";
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

export default function BibliographyPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [citationForm, setCitationForm] = useState({ title: "", authors: "", year: "", type: "book", style: "APA" });
  const [isGeneratingCitation, setIsGeneratingCitation] = useState(false);
  const [citationResult, setCitationResult] = useState<SmartCitationGeneratorOutput | null>(null);

  const [content, setContent] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryResult, setSummaryResult] = useState<AiResourceSummarizerOutput | null>(null);
  const [isExtractingText, setIsExtractingText] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");

  const handleGenerateCitation = async () => {
    if (!citationForm.title) return;
    setIsGeneratingCitation(true);
    try {
      const res = await generateSmartCitation({
        resourceTitle: citationForm.title,
        authors: citationForm.authors.split(",").map(a => a.trim()),
        publicationYear: citationForm.year ? parseInt(citationForm.year) : undefined,
        resourceType: citationForm.type,
        citationStyle: citationForm.style
      });
      setCitationResult(res);
      toast({ title: "Citation formatted" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Citation error" });
    } finally {
      setIsGeneratingCitation(false);
    }
  };

  const handleSummarize = async () => {
    if (!content) return;
    setIsSummarizing(true);
    try {
      const res = await aiResourceSummarizer({ resourceContent: content });
      setSummaryResult(res);
      toast({ title: "Analysis complete" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Synthesis error" });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handlePdfUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== "application/pdf") {
      toast({ variant: "destructive", title: "Invalid file type", description: "Please upload a standard PDF document." });
      return;
    }

    setIsExtractingText(true);
    setUploadStatus("idle");
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      let fullText = "";

      for (let i = 1; i <= Math.min(pdf.numPages, 15); i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(" ");
        fullText += pageText + "\n";
      }

      setContent(fullText.trim());
      setUploadStatus("success");
      toast({ title: "Text extracted", description: `${file.name} successfully analyzed.` });
    } catch (error) {
      setUploadStatus("error");
      toast({ variant: "destructive", title: "Parsing error", description: "Could not extract text from the PDF node." });
    } finally {
      setIsExtractingText(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans animate-in fade-in duration-700 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-secondary tracking-tight">Bibliography hub</h1>
          <p className="text-slate-500 font-medium text-xs">Distill research materials and establish formal citations.</p>
        </div>
      </div>

      <Tabs defaultValue="citation" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12 bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="citation" className="font-bold text-[11px] tracking-tight rounded-lg">Citation builder</TabsTrigger>
          <TabsTrigger value="summary" className="font-bold text-[11px] tracking-tight rounded-lg">Summarizer</TabsTrigger>
        </TabsList>

        <TabsContent value="citation" className="mt-8 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-50">
              <CardTitle className="text-sm font-bold text-secondary uppercase tracking-tight">Metadata discovery</CardTitle>
            </CardHeader>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Resource title</label>
                <Input placeholder="Enter book or paper title..." className="h-11 bg-slate-50 border-none rounded-xl" value={citationForm.title} onChange={e => setCitationForm({ ...citationForm, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Authors</label>
                <Input placeholder="Comma separated names..." className="h-11 bg-slate-50 border-none rounded-xl" value={citationForm.authors} onChange={e => setCitationForm({ ...citationForm, authors: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Publication year</label>
                <Input placeholder="YYYY" type="number" className="h-11 bg-slate-50 border-none rounded-xl" value={citationForm.year} onChange={e => setCitationForm({ ...citationForm, year: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Format style</label>
                <Select value={citationForm.style} onValueChange={v => setCitationForm({ ...citationForm, style: v })}>
                  <SelectTrigger className="h-11 bg-slate-50 border-none rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="APA">APA Style</SelectItem>
                    <SelectItem value="MLA">MLA Style</SelectItem>
                    <SelectItem value="Chicago">Chicago Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="justify-end bg-slate-50/30 border-t border-slate-50 p-6">
              <Button onClick={handleGenerateCitation} disabled={isGeneratingCitation || !citationForm.title} className="gap-2 h-11 px-8 rounded-xl bg-primary text-white font-bold text-xs shadow-lg shadow-primary/10">
                {isGeneratingCitation ? <Loader2 className="h-4 w-4 animate-spin" /> : <Quote className="h-4 w-4" />} 
                Generate citation
              </Button>
            </CardFooter>
          </Card>

          {citationResult && (
            <Card className="bg-white border-2 border-dashed border-primary/20 rounded-2xl p-8 animate-in fade-in zoom-in-95">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                   <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                     <Quote className="h-3 w-3" />
                   </div>
                   <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Formatted archival citation</span>
                </div>
                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-300 hover:text-primary hover:bg-primary/5 rounded-xl" onClick={() => copyToClipboard(citationResult.citation)}><Copy className="h-4 w-4" /></Button>
              </div>
              <p className="text-sm font-medium italic border-l-4 border-primary pl-6 py-1 leading-relaxed text-secondary">{citationResult.citation}</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="mt-8 space-y-6">
          <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-50">
              <CardTitle className="text-sm font-bold text-secondary uppercase tracking-tight">Source analysis</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div 
                className={`relative border-2 border-dashed rounded-2xl p-10 transition-all text-center group cursor-pointer ${
                  isExtractingText ? 'bg-slate-50 border-primary/20' : 
                  uploadStatus === 'success' ? 'bg-emerald-50 border-emerald-200' :
                  'bg-slate-50 border-slate-200 hover:border-primary/40'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input type="file" ref={fileInputRef} onChange={handlePdfUpload} accept=".pdf" className="hidden" />
                <div className="space-y-4">
                  <div className={`h-14 w-14 rounded-2xl mx-auto flex items-center justify-center transition-all ${
                    uploadStatus === 'success' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-300 group-hover:text-primary shadow-sm'
                  }`}>
                    {isExtractingText ? <Loader2 className="h-6 w-6 animate-spin" /> : uploadStatus === 'success' ? <CheckCircle2 className="h-6 w-6" /> : <FileUp className="h-6 w-6" />}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-secondary">{isExtractingText ? "Extracting institutional text..." : uploadStatus === 'success' ? "PDF node synced" : "Upload PDF for analysis"}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Standard academic PDF supported</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Research content</label>
                <Textarea 
                  placeholder="Extracted content will appear here, or you can paste text directly..." 
                  className="min-h-[200px] bg-slate-50 border-none rounded-2xl text-sm leading-relaxed p-6 shadow-inner" 
                  value={content} 
                  onChange={e => setContent(e.target.value)} 
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end bg-slate-50/30 border-t border-slate-50 p-6">
              <Button onClick={handleSummarize} disabled={isSummarizing || !content} className="gap-2 h-11 px-8 rounded-xl bg-primary text-white font-bold text-xs shadow-lg shadow-primary/10">
                {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} 
                Synthesize summary
              </Button>
            </CardFooter>
          </Card>

          {summaryResult && (
            <Card className="bg-secondary text-white border-none rounded-2xl p-10 animate-in slide-in-from-bottom-4 duration-500 relative overflow-hidden shadow-xl">
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-lg bg-white/10 flex items-center justify-center text-accent">
                      <Sparkles className="h-3 w-3" />
                    </div>
                    <span className="text-[10px] font-bold text-accent uppercase tracking-widest">AI Synthesis node</span>
                  </div>
                  <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/10 rounded-xl" onClick={() => copyToClipboard(summaryResult.summary)}><Copy className="h-4 w-4" /></Button>
                </div>
                <p className="text-sm italic font-medium leading-relaxed text-white/90">"{summaryResult.summary}"</p>
              </div>
              <Sparkles className="absolute -bottom-10 -right-10 h-48 w-48 text-white opacity-[0.03] pointer-events-none" />
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
