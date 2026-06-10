
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bell, 
  Calendar, 
  Info, 
  Sparkles, 
  Clock, 
  Filter,
  CheckCircle2,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

const NOTIFICATIONS = [
  {
    id: 1,
    category: "Academic",
    title: "Finals Week Schedule Released",
    description: "The final examination schedule for the Second Semester 2024-2025 is now available. Please check the institutional board for specific classroom assignments.",
    time: "2h ago",
    icon: <Calendar className="h-5 w-5" />,
    color: "bg-blue-50 text-blue-600 border-blue-100"
  },
  {
    id: 2,
    category: "Library",
    title: "New Arrivals: Computer Science Collection",
    description: "15 new volumes on Cloud Computing and Artificial Intelligence have been added to the general stacks. Visit the New Arrivals shelf to explore.",
    time: "1d ago",
    icon: <Info className="h-5 w-5" />,
    color: "bg-green-50 text-green-600 border-green-100"
  },
  {
    id: 3,
    category: "System",
    title: "AI Engine v2.5 Deployment",
    description: "Our Smart Bibliography and AI Research Assistant have been updated to v2.5, featuring faster citation generation and improved accuracy for APA 7th Edition.",
    time: "2d ago",
    icon: <Sparkles className="h-5 w-5" />,
    color: "bg-amber-50 text-amber-600 border-amber-100"
  },
  {
    id: 4,
    category: "Administrative",
    title: "Holiday Library Hours",
    description: "Please be advised that the library will be closed on June 12 for Independence Day. Online services and the AI Discovery tool will remain available.",
    time: "4d ago",
    icon: <Clock className="h-5 w-5" />,
    color: "bg-slate-50 text-slate-600 border-slate-100"
  },
  {
    id: 5,
    category: "Academic",
    title: "Thesis Submission Deadline",
    description: "A reminder for graduating seniors: The deadline for final thesis hardbound submission to the library archives is June 20, 2025.",
    time: "1w ago",
    icon: <CheckCircle2 className="h-5 w-5" />,
    color: "bg-primary/5 text-primary border-primary/10"
  }
];

export default function NotificationsPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/dashboard" className="text-slate-400 hover:text-primary transition-colors">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-bold text-primary tracking-tight">Institutional Alert Center</h1>
          </div>
          <p className="text-muted-foreground font-medium text-xs">Stay informed with the latest updates from AMA Lipa Campus Library.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" className="h-9 gap-2 font-bold text-[10px] uppercase tracking-widest rounded-lg">
             <Filter className="h-3 w-3" /> Filter Archives
           </Button>
           <Button variant="outline" size="sm" className="h-9 gap-2 font-bold text-[10px] uppercase tracking-widest rounded-lg">
             Mark All Read
           </Button>
        </div>
      </div>

      <div className="space-y-4">
        {NOTIFICATIONS.map((notif) => (
          <Card key={notif.id} className="border-none shadow-md hover:shadow-lg transition-all rounded-lg overflow-hidden group">
            <CardContent className="p-0">
              <div className="flex items-start gap-4 p-6">
                <div className={`p-3 rounded-lg border shrink-0 ${notif.color}`}>
                  {notif.icon}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="text-[8px] font-bold uppercase tracking-widest bg-slate-100 rounded-sm">
                      {notif.category}
                    </Badge>
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">{notif.time}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{notif.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    {notif.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center py-8">
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">End of Recent Archives</p>
      </div>
    </div>
  );
}
