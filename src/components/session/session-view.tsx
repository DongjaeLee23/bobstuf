
'use client';

import { useMemo, useState } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import type { InventoryEntry } from '@/lib/definitions';
import { useStore } from '@/lib/store';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Search } from 'lucide-react';
import { produce } from 'immer';

type SessionViewProps = {
    onFinishSession: () => void;
};

export function SessionView({ onFinishSession }: SessionViewProps) {
  const { inventory: initialInventory, onInventoryChange, items, locations, categories, addLog } = useStore();
  const [sessionInventory, setSessionInventory] = useState<InventoryEntry[]>(() => JSON.parse(JSON.stringify(initialInventory)));
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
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

  const inventoryByLocation = useMemo(() => {
    const enriched = items.flatMap(item => {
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

    const filtered = enriched
        .filter(entry => entry.item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter(entry => categoryFilter === 'all' || entry.item.categoryId === categoryFilter);

    const locationsToDisplay = locationFilter === 'all' 
      ? locations 
      : locations.filter(l => l.id === locationFilter);

    return locationsToDisplay.map(location => ({
        ...location,
        items: filtered
            .filter(item => item.locationId === location.id)
            .sort((a, b) => a.item.name.localeCompare(b.item.name)),
    })).filter(location => location.items.length > 0);
  }, [sessionInventory, searchTerm, locationFilter, categoryFilter, items, locations, initialInventory, categories]);
  
  // This effect will automatically open a location if it's the only one selected in the filter
  useMemo(() => {
    if (locationFilter !== 'all') {
      setOpenAccordions([locationFilter]);
    }
  }, [locationFilter]);


  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Active Session</h2>
          <p className="text-muted-foreground">Adjust quantities below. Changes are saved when the session is finished.</p>
        </div>
        <div className="flex gap-2">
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
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row gap-4 justify-between p-6">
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
              <div className="flex gap-4">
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
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger className="md:w-[200px]">
                        <SelectValue placeholder="Filter by location" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Locations</SelectItem>
                        {locations.map((loc) => (
                            <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
          </div>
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
                        <TableHead>Category</TableHead>
                        <TableHead className="w-[120px] text-right">Current Qty</TableHead>
                        <TableHead className="w-[150px] text-right">New Qty</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {location.items.map((entry) => (
                        <TableRow key={entry.item.id}>
                          <TableCell className="font-medium">{entry.item.name}</TableCell>
                          <TableCell>{entry.category?.name}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  );
}
