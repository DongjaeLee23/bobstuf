
'use client';

import { useMemo, useState, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import type { InventoryEntry } from '@/lib/definitions';
import { useStore } from '@/lib/store';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Search } from 'lucide-react';
import { produce } from 'immer';
import { MultiSelect } from '../ui/multi-select';

type SessionViewProps = {
    onFinishSession: () => void;
};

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

export function SessionView({ onFinishSession }: SessionViewProps) {
  const { inventory: initialInventory, onInventoryChange, items, locations, categories, addLog } = useStore();
  const [sessionInventory, setSessionInventory] = useState<InventoryEntry[]>(() => JSON.parse(JSON.stringify(initialInventory)));
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);

  const handleQuantityChange = (itemId: string, locationId: string, newQuantity: string) => {
    const quantity = parseInt(newQuantity, 10);
    if (isNaN(quantity) || quantity < 0) return;

    setSessionInventory(
      produce(draft => {
        const entry = draft.find(e => e.itemId === itemId && e.locationId === locationId);
        if (entry) {
          entry.quantity = quantity;
        } else {
            draft.push({ itemId, locationId, quantity });
        }
      })
    );
  };

  const handleSaveSession = () => {
    let changes = 0;
    const initialInventoryMap = new Map(initialInventory.map(e => [`${e.itemId}-${e.locationId}`, e.quantity]));
    
    sessionInventory.forEach(currentEntry => {
        const key = `${currentEntry.itemId}-${currentEntry.locationId}`;
        const initialQuantity = initialInventoryMap.get(key) || 0;
        if (currentEntry.quantity !== initialQuantity) {
            changes++;
        }
    });
    
    onInventoryChange(sessionInventory);

    addLog({
        action: 'SESSION',
        details: `Inventory session completed with ${changes} modification(s).`,
        previousState: 'N/A',
        currentState: 'N/A'
    });

    toast({
        title: "Session Saved!",
        description: `Your inventory has been updated with ${changes} modification(s).`
    });
    onFinishSession();
  }

  const allPossibleEntries = useMemo(() => {
    return items.flatMap(item => {
        const locationEntries = locations.map(location => {
          const sessionEntry = sessionInventory.find(e => e.itemId === item.id && e.locationId === location.id);
          const initialEntry = initialInventory.find(e => e.itemId === item.id && e.locationId === location.id);
  
          const category = categories.find(c => c.id === item.categoryId);
          
          return {
            itemId: item.id,
            locationId: location.id,
            quantity: sessionEntry?.quantity ?? initialEntry?.quantity ?? 0,
            initialQuantity: initialEntry?.quantity ?? 0,
            item,
            location,
            category: category ?? {id: 'cat-none', name: 'N/A'}
          };
        });
        return locationEntries;
      }).filter(entry => entry.quantity > 0 || entry.initialQuantity > 0);
  }, [items, locations, categories, sessionInventory, initialInventory]);


  const inventoryByLocation = useMemo(() => {
    const filtered = allPossibleEntries
        .filter(entry => searchTerm === '' || entry.item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter(entry => categoryFilter.length === 0 || categoryFilter.includes(entry.item.categoryId));

    const locationsToDisplay = locationFilter.length === 0
      ? locations 
      : locations.filter(l => locationFilter.includes(l.id));

    return locationsToDisplay.map(location => ({
        ...location,
        items: filtered
            .filter(item => item.locationId === location.id)
            .sort((a, b) => a.item.name.localeCompare(b.item.name)),
    })).filter(location => location.items.length > 0);
  }, [allPossibleEntries, searchTerm, locationFilter, categoryFilter, locations]);
  
  useEffect(() => {
    if (locationFilter.length === 1 && inventoryByLocation.some(loc => loc.id === locationFilter[0])) {
      setOpenAccordions(locationFilter);
    } else {
      setOpenAccordions([]);
    }
  }, [locationFilter, inventoryByLocation]);

  const hasResults = inventoryByLocation.length > 0;

  const suggestedItems = useMemo(() => {
    if (searchTerm.length < 3 || hasResults) {
      return [];
    }
  
    const sortedSearchTerm = getSortedString(searchTerm);
  
    // Suggest items with a small Levenshtein distance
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
      .slice(0, 3); // Show top 3 suggestions
  }, [items, searchTerm, hasResults]);


  return (
    <div className="space-y-4">
       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Active Session</h2>
          <p className="text-muted-foreground hidden md:block">Adjust quantities below. Changes are saved when the session is finished.</p>
        </div>
        <div className="flex gap-2 self-start sm:self-center">
            <Button onClick={handleSaveSession}>Finish & Save Session</Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline">Cancel</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Any unsaved changes in this session will be lost. Are you sure you want to cancel?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Keep Editing</AlertDialogCancel>
                        <AlertDialogAction onClick={onFinishSession}>Cancel Session</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
      </div>
       <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
              <div className="relative flex-1 md:grow-0">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                      type="search"
                      placeholder="Search items..."
                      className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <MultiSelect
                    options={categories.map(cat => ({ value: cat.id, label: cat.name }))}
                    selected={categoryFilter}
                    onChange={setCategoryFilter}
                    placeholder="Filter by category"
                    className="w-full sm:w-[200px]"
                />
                <MultiSelect
                    options={locations.map(loc => ({ value: loc.id, label: loc.name }))}
                    selected={locationFilter}
                    onChange={setLocationFilter}
                    placeholder="Filter by location"
                    className="w-full sm:w-[200px]"
                />
              </div>
          </div>
          {hasResults ? (
            <Accordion 
                type="multiple" 
                value={openAccordions} 
                onValueChange={setOpenAccordions} 
                className="w-full pt-4"
            >
                {inventoryByLocation.map((location) => (
                <AccordionItem value={location.id} key={location.id}>
                    <AccordionTrigger className="px-2 text-lg font-medium">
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
                            <TableHead className="w-[120px] text-right">Current Qty</TableHead>
                            <TableHead className="w-[150px] text-right">New Qty</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {location.items.map((entry) => (
                            <TableRow key={entry.item.id}>
                            <TableCell className="font-medium">{entry.item.name}</TableCell>
                            <TableCell className="hidden md:table-cell">{entry.category?.name}</TableCell>
                            <TableCell className="text-right">{entry.initialQuantity}</TableCell>
                            <TableCell className="text-right">
                                <Input 
                                    type="number" 
                                    className="w-24 ml-auto text-right"
                                    value={entry.quantity}
                                    onChange={(e) => handleQuantityChange(entry.itemId, entry.locationId, e.target.value)}
                                />
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                    </AccordionContent>
                </AccordionItem>
                ))}
            </Accordion>
            ) : (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">No items found matching your search.</p>
                    {suggestedItems.length > 0 && (
                    <div className="mt-4">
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
            )}
        </CardContent>
      </Card>
    </div>
  );

    

    