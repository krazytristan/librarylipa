
"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, BookOpen, ExternalLink, Calendar, MapPin } from "lucide-react"
import { MOCK_CATALOG, Book } from "@/app/lib/mock-data"

export default function CatalogPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeType, setActiveType] = useState<string | null>(null)

  const filteredCatalog = MOCK_CATALOG.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.isbn.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = activeType ? item.type === activeType : true
    return matchesSearch && matchesType
  })

  const resourceTypes = Array.from(new Set(MOCK_CATALOG.map(item => item.type)))

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Global Catalog Explorer</h1>
          <p className="text-muted-foreground">Discover books, periodicals, and academic papers across campus.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by title, author, or ISBN..." 
            className="pl-10 h-12 bg-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-12 gap-2">
            <Filter className="h-4 w-4" /> Filters
          </Button>
          <Button className="h-12 px-8">Search</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge 
          variant={activeType === null ? "default" : "outline"} 
          className="cursor-pointer px-4 py-1.5"
          onClick={() => setActiveType(null)}
        >
          All Resources
        </Badge>
        {resourceTypes.map(type => (
          <Badge 
            key={type}
            variant={activeType === type ? "default" : "outline"}
            className="capitalize cursor-pointer px-4 py-1.5"
            onClick={() => setActiveType(type)}
          >
            {type}s
          </Badge>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCatalog.map(item => (
          <BookCard key={item.id} book={item} />
        ))}
        {filteredCatalog.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium text-muted-foreground">No resources found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function BookCard({ book }: { book: Book }) {
  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-all duration-300 overflow-hidden group">
      <div className="h-2 bg-primary w-full opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge variant="secondary" className="capitalize text-[10px] font-bold tracking-wider">
            {book.type}
          </Badge>
          <Badge variant={book.available ? "outline" : "destructive"} className="text-[10px]">
            {book.available ? "Available" : "Borrowed"}
          </Badge>
        </div>
        <CardTitle className="font-headline text-xl leading-tight text-primary line-clamp-2">
          {book.title}
        </CardTitle>
        <p className="text-sm text-muted-foreground font-medium">By {book.author}</p>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <p className="text-sm leading-relaxed line-clamp-3 text-muted-foreground italic">
          "{book.summary}"
        </p>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>{book.year}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{book.location}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-muted/30 p-4 border-t flex gap-2">
        <Button className="flex-1 font-headline text-xs h-9" disabled={!book.available}>
          {book.available ? "Reserve Now" : "Join Queue"}
        </Button>
        <Button variant="outline" size="icon" className="h-9 w-9">
          <ExternalLink className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}
