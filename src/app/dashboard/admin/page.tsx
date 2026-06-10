
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Package, Plus, Search, MoreHorizontal, ArrowUpRight, ShieldCheck } from "lucide-react"
import { MOCK_CATALOG } from "@/app/lib/mock-data"

export default function AdminPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Inventory Control</h1>
          <p className="text-muted-foreground">Librarian dashboard for collection management.</p>
        </div>
        <Button className="gap-2 h-11 px-6 font-headline">
          <Plus className="h-5 w-5" /> Digitise New Acquisition
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InventoryStat label="Total Volume" value="4,281" change="+12 this month" />
        <InventoryStat label="Under Repair" value="18" change="Critical" isWarning />
        <InventoryStat label="Digitized Ratio" value="64%" change="+5% vs LY" />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline">Collection Master List</CardTitle>
            <CardDescription>Manage stock levels, location, and item conditions.</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search catalog..." className="pl-10 h-10" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Resource & Call Number</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_CATALOG.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-primary">{item.title}</span>
                      <span className="text-[10px] font-mono text-muted-foreground">{item.callNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                      <span className="text-sm font-medium">{item.location}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100">Pristine</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${item.available ? 'bg-green-500' : 'bg-destructive'}`} />
                      <span className="text-xs">{item.available ? 'In Stock' : 'Out'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function InventoryStat({ label, value, change, isWarning = false }: { label: string, value: string, change: string, isWarning?: boolean }) {
  return (
    <Card className="bg-white">
      <CardContent className="pt-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
            <h3 className="text-3xl font-headline font-bold mt-1 text-primary">{value}</h3>
          </div>
          <div className={`p-2 rounded-lg ${isWarning ? 'bg-destructive/10' : 'bg-accent/10'}`}>
            <Package className={`h-5 w-5 ${isWarning ? 'text-destructive' : 'text-accent'}`} />
          </div>
        </div>
        <div className="flex items-center gap-1 mt-4">
          <ArrowUpRight className={`h-3 w-3 ${isWarning ? 'text-destructive' : 'text-green-500'}`} />
          <span className={`text-xs font-bold ${isWarning ? 'text-destructive' : 'text-green-500'}`}>{change}</span>
        </div>
      </CardContent>
    </Card>
  )
}
