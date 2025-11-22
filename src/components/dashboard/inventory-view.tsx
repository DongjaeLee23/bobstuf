
'use client';

import React, { useState, useMemo } from 'react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Search, PlusCircle } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ActionDialogs } from './action-dialogs';
import { Button } from '../ui/button';

export function InventoryView() {
  const { inventory, items, locations, categories } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const itemTotals = useMemo(() => {
    const totals: { [key: string]: number } = {};
    inventory.forEach(entry => {
      if (totals[entry.itemId]) {
        totals[entry.itemId] += entry.quantity;
      } else {
        totals[entry.itemId] = entry.quantity;
      }
    });
    // Ensure all items have an entry, even if 0
    items.forEach(item => {
        if (!(item.id in totals)) {
            totals[item.id] = 0;
        }
    });
    return totals;
  }, [inventory, items]);

  const enrichedInventory = useMemo(() => {
    return inventory.map((entry) => {
      const item = items.find((i) => i.id === entry.itemId)!;
      const location = locations.find((l) => l.id === entry.locationId)!;
      const category = categories.find((c) => c.id === item.categoryId)!;
      return { ...entry, item, location, category };
    });
  }, [inventory, items, locations, categories]);

  const filteredInventory = useMemo(() => {
    return enrichedInventory.filter((entry) => {
      const matchesSearch = entry.item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || entry.item.categoryId === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, categoryFilter, enrichedInventory]);

  const inventoryByLocation = useMemo(() => {
    return locations.map(location => ({
        ...location,
        items: filteredInventory
            .filter(item => item.locationId === location.id)
            .sort((a, b) => a.item.name.localeCompare(b.item.name)),
    })).filter(location => location.items.length > 0);
  }, [filteredInventory, locations]);

  const outOfStockItems = useMemo(() => {
    return items
      .filter(item => (itemTotals[item.id] || 0) === 0)
      .map(item => {
        const category = categories.find(c => c.id === item.categoryId);
        return { ...item, category: category ?? { id: 'cat-none', name: 'N/A' } };
      })
      .filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || item.categoryId === categoryFilter;
        return matchesSearch && matchesCategory;
      })
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [items, itemTotals, categories, searchTerm, categoryFilter]);


  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Inventory</h2>
          <p className="text-muted-foreground">An overview of all equipment managed by the club.</p>
        </div>
        <ActionDialogs />
      </div>

      <Card>
        <CardHeader>
            <div className="flex flex-col md:flex-row gap-4 justify-between">
                <div className="relative flex-1 md:grow-0">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by name..."
                        className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="md:w-[200px]">
                        <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </CardHeader>
        <CardContent className="p-0">
          <Accordion type="multiple" className="w-full" defaultValue={[]}>
            {inventoryByLocation.map((location) => (
              <AccordionItem value={location.id} key={location.id}>
                <AccordionTrigger className="px-6 text-lg font-medium">
                  <div className="flex items-center gap-3">
                    {location.name}
                    <Badge variant="secondary">{location.items.length} items</Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Required</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {location.items.map((entry) => {
                        const totalQuantity = itemTotals[entry.item.id] || 0;
                        return (
                        <TableRow key={entry.item.id}>
                          <TableCell className="font-medium">{entry.item.name}</TableCell>
                          <TableCell>{entry.category.name}</TableCell>
                          <TableCell className="text-right">
                            {entry.quantity}
                            <span className="text-muted-foreground ml-1">({totalQuantity} total)</span>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {entry.item.minQuantity} - {entry.item.maxQuantity}
                          </TableCell>
                          <TableCell>
                            {totalQuantity < entry.item.minQuantity ? (
                              <Badge variant="destructive">Low Stock</Badge>
                            ) : totalQuantity > entry.item.maxQuantity ? (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">Overstocked</Badge>
                            ) : (
                              <Badge variant="outline" className="border-green-600 text-green-600">In Stock</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </AccordionContent>
              </AccordionItem>
            ))}
             {outOfStockItems.length > 0 && (
              <AccordionItem value="out-of-stock">
                <AccordionTrigger className="px-6 text-lg font-medium text-muted-foreground">
                  <div className="flex items-center gap-3">
                    Out of Stock Items
                    <Badge variant="outline">{outOfStockItems.length} items</Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Required</TableHead>
                        <TableHead className="text-right sr-only">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {outOfStockItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell>{item.category.name}</TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {item.minQuantity} - {item.maxQuantity}
                          </TableCell>
                           <TableCell className="text-right">
                             {/* The Add button is part of ActionDialogs, which is in the header */}
                             {/* A direct button here could open the 'Add' dialog with this item pre-selected */}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
