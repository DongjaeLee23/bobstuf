
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ActionDialogs } from './action-dialogs';
import { MultiSelect } from '../ui/multi-select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Button } from '../ui/button';

// Levenshtein distance function to find similar strings
const levenshteinDistance = (a: string, b: string): number => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
};

const getSortedString = (s: string) => s.toLowerCase().split(/\s+/).sort().join(' ');


export function InventoryView() {
  const { inventory, items, locations, categories } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [locationFilter, setLocationFilter] = useState<string[]>([]);
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);

  const itemTotals = useMemo(() => {
    const totals: { [key: string]: number } = {};
    inventory.forEach(entry => {
      if (totals[entry.itemId]) {
        totals[entry.itemId] += entry.quantity;
      } else {
        totals[entry.itemId] = entry.quantity;
      }
    });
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
    if (!searchTerm && categoryFilter.length === 0 && locationFilter.length === 0) {
      return enrichedInventory;
    }
    return enrichedInventory.filter((entry) => {
      const matchesSearch = searchTerm === '' || entry.item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter.length === 0 || categoryFilter.includes(entry.item.categoryId);
      const matchesLocation = locationFilter.length === 0 || locationFilter.includes(entry.locationId);
      return matchesSearch && matchesCategory && matchesLocation;
    });
  }, [searchTerm, categoryFilter, locationFilter, enrichedInventory]);

  const inventoryByLocation = useMemo(() => {
    const locationsToDisplay = locationFilter.length > 0 
      ? locations.filter(l => locationFilter.includes(l.id))
      : locations;

    return locationsToDisplay.map(location => ({
        ...location,
        items: filteredInventory
            .filter(item => item.locationId === location.id)
            .sort((a, b) => a.item.name.localeCompare(b.item.name)),
    })).filter(location => location.items.length > 0);
  }, [filteredInventory, locations, locationFilter]);

  const overstockedItems = useMemo(() => {
    return items
      .filter(item => (itemTotals[item.id] || 0) > item.maxQuantity && item.maxQuantity > 0)
      .map(item => {
        const category = categories.find(c => c.id === item.categoryId);
        return { ...item, category: category ?? { id: 'cat-none', name: 'N/A' } };
      })
      .filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter.length === 0 || categoryFilter.includes(item.categoryId);
        return matchesSearch && matchesCategory && (locationFilter.length === 0);
      })
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [items, itemTotals, categories, searchTerm, categoryFilter, locationFilter]);

  const outOfStockItems = useMemo(() => {
    return items
      .filter(item => (itemTotals[item.id] || 0) === 0)
      .map(item => {
        const category = categories.find(c => c.id === item.categoryId);
        return { ...item, category: category ?? { id: 'cat-none', name: 'N/A' } };
      })
      .filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter.length === 0 || categoryFilter.includes(item.categoryId);
        return matchesSearch && matchesCategory && (locationFilter.length === 0);
      })
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [items, itemTotals, categories, searchTerm, categoryFilter, locationFilter]);
  
  useEffect(() => {
    if (locationFilter.length === 1 && inventoryByLocation.some(loc => loc.id === locationFilter[0])) {
      setOpenAccordions(locationFilter);
    } else {
      setOpenAccordions([]);
    }
  }, [locationFilter, inventoryByLocation]);

  const hasResults = inventoryByLocation.length > 0 || outOfStockItems.length > 0 || overstockedItems.length > 0;

  const suggestedItems = useMemo(() => {
    if (searchTerm.length < 3 || hasResults) {
      return [];
    }
  
    const sortedSearchTerm = getSortedString(searchTerm);
  
    return items
      .map(item => {
        const sortedItemName = getSortedString(item.name);
        return {
          ...item,
          distance: levenshteinDistance(sortedSearchTerm, sortedItemName),
        };
      })
      .filter(item => item.distance > 0 && item.distance <= 2 + Math.floor(sortedSearchTerm.length / 4))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);
  }, [items, searchTerm, hasResults]);


  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Inventory</h2>
          <p className="text-muted-foreground hidden md:block">An overview of all equipment managed by the club.</p>
        </div>
        <ActionDialogs />
      </div>

      <div className="space-y-4">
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
            <div className="flex gap-4">
              <MultiSelect
                options={categories.map(c => ({ value: c.id, label: c.name }))}
                selected={categoryFilter}
                onChange={setCategoryFilter}
                placeholder="Filter by category"
                className="md:w-[200px]"
              />
              <MultiSelect
                options={locations.map(l => ({ value: l.id, label: l.name }))}
                selected={locationFilter}
                onChange={setLocationFilter}
                placeholder="Filter by location"
                className="md:w-[200px]"
              />
            </div>
        </div>
        
        {!hasResults && suggestedItems.length > 0 && (
          <div className="text-center py-4 md:py-0">
            <p className="font-medium">Did you mean:</p>
            <div className="flex justify-center gap-2 mt-2">
              {suggestedItems.map(item => (
                <Button
                  key={item.id}
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchTerm(item.name)}
                >
                  {item.name}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          {hasResults ? (
            <Accordion 
              type="multiple" 
              value={openAccordions}
              onValueChange={setOpenAccordions}
              className="w-full"
            >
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
                          <TableHead className="hidden md:table-cell">Category</TableHead>
                          <TableHead className="text-right">Quantity</TableHead>
                          <TableHead className="text-right">Required</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {location.items.map((entry) => {
                          const totalQuantity = itemTotals[entry.item.id] || 0;
                          return (
                            <TableRow key={`${entry.item.id}-${entry.locationId}`}>
                              <TableCell className="font-medium">{entry.item.name}</TableCell>
                              <TableCell className="hidden md:table-cell">{entry.category.name}</TableCell>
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
              {overstockedItems.length > 0 && (
                 <AccordionItem value="overstocked">
                    <AccordionTrigger className="px-6 text-lg font-medium">
                        <div className="flex items-center gap-3">
                        Overstocked Items
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">{overstockedItems.length} items</Badge>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Item Name</TableHead>
                            <TableHead className="hidden md:table-cell">Category</TableHead>
                            <TableHead className="text-right">Total Qty</TableHead>
                            <TableHead className="text-right">Required Max</TableHead>
                            <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {overstockedItems.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="hidden md:table-cell">{item.category.name}</TableCell>
                                <TableCell className="text-right">{itemTotals[item.id]}</TableCell>
                                <TableCell className="text-right text-muted-foreground">
                                {item.maxQuantity}
                                </TableCell>
                                <TableCell>
                                <Badge variant="secondary" className="bg-blue-100 text-blue-800">Overstocked</Badge>
                                </TableCell>
                            </TableRow>
                            ))}
                        </TableBody>
                        </Table>
                    </AccordionContent>
                </AccordionItem>
              )}
              {outOfStockItems.length > 0 && (
                <AccordionItem value="out-of-stock">
                  <AccordionTrigger className="px-6 text-lg font-medium">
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
                          <TableHead className="hidden md:table-cell">Category</TableHead>
                          <TableHead className="text-right">Required</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                         {outOfStockItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell className="hidden md:table-cell">{item.category.name}</TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {item.minQuantity} - {item.maxQuantity}
                            </TableCell>
                            <TableCell>
                              <Badge variant="destructive">Out of Stock</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground">No items found matching your search.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    