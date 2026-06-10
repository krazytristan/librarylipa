
'use client';

import { useMemo } from 'react';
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
  ArrowLeft,
  Loader2,
  BookMarked,
  RotateCcw
} from "lucide-react";
import Link from "next/link";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc, updateDoc } from "firebase/firestore";

export default function NotificationsPage() {
  const { user } = useUser();
  const db = useFirestore();

  const userRef = useMemo(() => (db && user ? doc(db, "users", user.uid) : null), [db, user]);
  const { data: profile } = useDoc<any>(userRef);

  const notificationsQuery = useMemo(() => {
    if (!db || !user || !profile) return null;
    const isStaff = profile.role === 'admin' || profile.role === 'librarian' || user.email === 'admin@ama.edu.ph';
    
    if (isStaff) {
      // Staff see all staff-targeted and general system notifications
      return query(
        collection(db, "notifications"),
        where("recipientId", "in", ["staff", user.uid]),
        orderBy("createdAt", "desc")
      );
    } else {
      // Students see only their targeted notifications
      return query(
        collection(db, "notifications"),
        where("recipientId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
    }
  }, [db, user, profile]);

  const { data: notifications, loading } = useCollection<any>(notificationsQuery);

  const getIcon = (type: string) => {
    switch (type) {
      case 'reservation': return <BookMarked className="h-5 w-5" />;
      case 'approval': return <CheckCircle2 className="h-5 w-5" />;
      case 'return': return <RotateCcw className="h-5 w-5" />;
      case 'system': return <Sparkles className="h-5 w-5" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'reservation': return "bg-blue-50 text-blue-600 border-blue-100";
      case 'approval': return "bg-green-50 text-green-600 border-green-100";
      case 'return': return "bg-primary/5 text-primary border-primary/10";
      case 'system': return "bg-amber-50 text-amber-600 border-amber-100";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return "...";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleMarkAllRead = async () => {
    if (!db || !notifications) return;
    notifications.forEach(notif => {
      if (!notif.read) {
        updateDoc(doc(db, "notifications", notif.id), { read: true });
      }
    });
  };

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
          <p className="text-muted-foreground font-medium text-xs">Stay informed with live updates from AMA Lipa Campus Library.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button 
            variant="outline" 
            size="sm" 
            className="h-9 gap-2 font-bold text-[10px] uppercase tracking-widest rounded-lg"
            onClick={handleMarkAllRead}
            disabled={!notifications?.some(n => !n.read)}
           >
             Mark All Read
           </Button>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/10" /></div>
        ) : notifications && notifications.length > 0 ? (
          notifications.map((notif) => (
            <Card key={notif.id} className={`border-none shadow-md hover:shadow-lg transition-all rounded-lg overflow-hidden group ${!notif.read ? 'bg-white' : 'bg-slate-50/50'}`}>
              <CardContent className="p-0">
                <div className="flex items-start gap-4 p-6">
                  <div className={`p-3 rounded-lg border shrink-0 ${getColor(notif.type)}`}>
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[8px] font-bold uppercase tracking-widest bg-slate-100 rounded-sm">
                          {notif.type}
                        </Badge>
                        {!notif.read && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">{formatTime(notif.createdAt)}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{notif.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      {notif.message}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-32 text-center">
            <Bell className="h-12 w-12 text-slate-100 mx-auto mb-4" />
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] italic">No notifications found.</p>
          </div>
        )}
      </div>

      {notifications && notifications.length > 0 && (
        <div className="text-center py-8">
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">End of Recent Archives</p>
        </div>
      )}
    </div>
  );
}
