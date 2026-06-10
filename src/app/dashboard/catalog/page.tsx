
'use client';

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, BookOpen, ExternalLink, Loader2 } from "lucide-react";
import Image from "next/image";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, orderBy, doc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function CatalogExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState<string | null>(null);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const catalogQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "catalog"), orderBy("title", "asc"));
  }, [db]);

  const { data: catalog, loading } = useCollection<any>(catalogQuery);

  const filteredCatalog = catalog?.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.isbn?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeType ? item.type === activeType : true;
    return matchesSearch && matchesType;
  }) || [];

  const resourceTypes = ["book", "periodical", "academic paper"];

  const handleReserve = async (book: any) => {
    if (!db || !user) return;

    const reservationId = `${user.uid}_${book.id}`;
    const reservationData = {
      bookId: book.id,
      title: book.title,
      userId: user.uid,
      userName: user.displayName || "Student",
      userEmail: user.email,
      reservationDate: new Date().toISOString().split('T')[0],
      queuePosition: 1,
      createdAt: serverTimestamp(),
      imageUrl: book.imageUrl || ""
    };

    const userResRef = doc(db, "users", user.uid, "reservations", reservationId);
    const centralHoldRef = doc(db, "holds", reservationId);
    const bookRef = doc(db, "catalog", book.id);

    try {
      await setDoc(userResRef, reservationData);
      await setDoc(centralHoldRef, reservationData);
      await updateDoc(bookRef, { status: 'reserved' });

      toast({
        title: "Resource Reserved",
        description: `Your request for ${book.title} has been logged in the institutional queue.`
      });
    } catch (err) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ 
        path: `catalog/${book.id}`, 
        operation: 'update',
        requestResourceData: { status: 'reserved' }
      }));
    }
  };

  return (
    <div className="space-y-8 font-sans animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Global Catalog Explorer</h1>
          <p className="text-muted-foreground font-medium text-sm">Search and discover institutional resources across the network.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by title, author, or ISBN..." 
            className="pl-10 h-12 bg-white border-none shadow-sm rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-12 gap-2 border-none shadow-sm bg-white rounded-xl">
            <Filter className="h-4 w-4" /> Filters
          </Button>
          <Button className="h-12 px-8 font-bold rounded-xl shadow-lg shadow-primary/10">Find</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge 
          variant={activeType === null ? "default" : "outline"} 
          className="cursor-pointer px-5 py-2 border-none shadow-sm font-bold uppercase tracking-widest text-[9px] rounded-lg"
          onClick={() => setActiveType(null)}
        >
          All Volumes
        </Badge>
        {resourceTypes.map(type => (
          <Badge 
            key={type}
            variant={activeType === type ? "default" : "outline"}
            className="capitalize cursor-pointer px-5 py-2 border-none shadow-sm font-bold uppercase tracking-widest text-[9px] rounded-lg"
            onClick={() => setActiveType(type)}
          >
            {type}s
          </Badge>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCatalog.map(item => (
            <ResourceCard key={item.id} book={item} onReserve={() => handleReserve(item)} />
          ))}
          {filteredCatalog.length === 0 && (
            <div className="col-span-full py-24 text-center">
              <BookOpen className="h-12 w-12 text-slate-200 mx-auto mb-4" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No matching institutional records.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResourceCard({ book, onReserve }: { book: any, onReserve: () => void }) {
  const isAvailable = book.status === 'available';
  const defaultBookCover = PlaceHolderImages.find(img => img.id === 'default-book')?.imageUrl || "https://picsum.photos/seed/book/400/600";

  return (
    <Card className="flex flex-col h-full hover:shadow-xl transition-all duration-300 overflow-hidden group border-none shadow-lg rounded-2xl bg-white">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <Image 
          src={book.imageUrl || defaultBookCover} 
          alt={book.title} 
          fill 
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          data-ai-hint="book cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        <div className="absolute top-4 left-4">
          <Badge variant="secondary" className="capitalize text-[8px] font-bold tracking-[0.2em] bg-white/90 backdrop-blur-md text-slate-700 uppercase">
            {book.type}
          </Badge>
        </div>
      </div>
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge variant={isAvailable ? "default" : "destructive"} className={`text-[8px] font-bold tracking-widest uppercase ${isAvailable ? 'bg-green-600' : ''}`}>
            {book.status}
          </Badge>
        </div>
        <CardTitle className="font-bold text-lg leading-tight text-primary line-clamp-2">
          {book.title}
        </CardTitle>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">By {book.author}</p>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <p className="text-xs leading-relaxed line-clamp-3 text-slate-500 font-medium">
          {book.summary || 'No summary available for this institutional volume.'}
        </p>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
          <div className="flex flex-col">
             <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Reference</span>
             <span className="text-[10px] font-bold text-primary font-mono">{book.callNumber || 'N/A'}</span>
          </div>
          <div className="flex flex-col">
             <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Location</span>
             <span className="text-[10px] font-bold text-slate-600">{book.location || 'General Stacks'}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-slate-50/50 p-4 border-t border-slate-50 flex gap-2">
        <Button 
          className="flex-1 font-bold text-[10px] h-10 shadow-md shadow-primary/10 rounded-xl" 
          disabled={!isAvailable}
          onClick={onReserve}
        >
          {isAvailable ? "RESERVE RESOURCE" : "NOT AVAILABLE"}
        </Button>
        <Button variant="outline" size="icon" className="h-10 w-10 border-none bg-white shadow-sm rounded-xl">
          <ExternalLink className="h-4 w-4 text-slate-400" />
        </Button>
      </CardFooter>
    </Card>
  );
}
