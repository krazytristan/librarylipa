
"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, BookOpen, ExternalLink, Calendar, MapPin, Loader2 } from "lucide-react"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"

export default function CatalogPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeType, setActiveType] = useState<string | null>(null)
  const db = useFirestore()

  const catalogQuery = useMemo(() => {
    if (!db) return null
    return query(collection(db, "catalog"), orderBy("title", "asc"))
  }, [db])

  const { data: catalog, loading } = useCollection<any>(catalogQuery)

  const filteredCatalog = catalog?.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.isbn?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = activeType ? item.type === activeType : true
    return matchesSearch && matchesType
  }) || []

  const resourceTypes = ["book", "periodical", "academic paper"]

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Global Catalog Explorer</h1>
          <p className="text-muted-foreground font-medium">Discover books, periodicals, and academic papers across campus.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by title, author, or ISBN..." 
            className="pl-10 h-12 bg-white border-none shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-12 gap-2 border-none shadow-sm bg-white">
            <Filter className="h-4 w-4" /> Filters
          </Button>
          <Button className="h-12 px-8 font-bold">Search</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge 
          variant={activeType === null ? "default" : "outline"} 
          className="cursor-pointer px-4 py-1.5 border-none shadow-sm font-bold uppercase tracking-widest text-[10px]"
          onClick={() => setActiveType(null)}
        >
          All Resources
        </Badge>
        {resourceTypes.map(type => (
          <Badge 
            key={type}
            variant={activeType === type ? "default" : "outline"}
            className="capitalize cursor-pointer px-4 py-1.5 border-none shadow-sm font-bold uppercase tracking-widest text-[10px]"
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCatalog.map(item => (
            <BookCard key={item.id} book={item} />
          ))}
          {filteredCatalog.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-lg font-bold text-slate-400">No resources found matching your search.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function BookCard({ book }: { book: any }) {
  const isAvailable = book.status === 'available'

  return (
    <Card className="flex flex-col h-full hover:shadow-xl transition-all duration-300 overflow-hidden group border-none shadow-lg">
      <div className="h-1.5 bg-primary w-full opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge variant="secondary" className="capitalize text-[9px] font-bold tracking-widest bg-slate-100 text-slate-500">
            {book.type}
          </Badge>
          <Badge variant={isAvailable ? "default" : "destructive"} className={`text-[9px] font-bold tracking-widest uppercase ${isAvailable ? 'bg-green-600' : ''}`}>
            {book.status}
          </Badge>
        </div>
        <CardTitle className="font-bold text-xl leading-tight text-primary line-clamp-2">
          {book.title}
        </CardTitle>
        <p className="text-sm text-slate-500 font-bold uppercase tracking-tight">By {book.author}</p>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <p className="text-sm leading-relaxed line-clamp-3 text-slate-500 italic">
          "{book.summary || 'No summary available.'}"
        </p>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
          <div className="flex flex-col">
             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Call Number</span>
             <span className="text-xs font-bold text-primary">{book.callNumber || 'N/A'}</span>
          </div>
          <div className="flex flex-col">
             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Location</span>
             <span className="text-xs font-bold text-slate-600">{book.location || 'General Stacks'}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-slate-50/50 p-4 border-t border-slate-50 flex gap-2">
        <Button className="flex-1 font-bold text-xs h-10 shadow-lg shadow-primary/10" disabled={!isAvailable}>
          {isAvailable ? "Reserve Now" : "Item Unavailable"}
        </Button>
        <Button variant="outline" size="icon" className="h-10 w-10 border-none bg-white shadow-sm">
          <ExternalLink className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}
