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
import { inventory as mockInventory, items, locations } from '@/lib/mock-data';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Search } from 'lucide-react';

type SessionViewProps = {
    onFinishSession: () => void;
};

export function SessionView({ onFinishSession }: SessionViewProps) {
  const [inventory, setInventory] = useState<InventoryEntry[]>(mockInventory);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');

  const handleQuantityChange = (itemId: string, locationId: string, newQuantity: string) => {
    const quantity = parseInt(newQuantity, 10);
    if (isNaN(quantity) || quantity < 0) return;

    setInventory(prev => 
        prev.map(entry => 
            entry.itemId === itemId && entry.locationId === locationId 
            ? { ...entry, quantity } 
            : entry
        )
    );
  };

  const handleSaveSession = () => {
    // Here you would typically send the updated inventory to your backend.
    console.log("Saving session...", inventory);
    toast({
        title: "Session Saved!",
        description: "Your inventory has been updated with the new quantities."
    });
    onFinishSession();
  }

  const inventoryByLocation = useMemo(() => {
    const enriched = inventory.map((entry) => {
        const item = items.find((i) => i.id === entry.itemId)!;
        const location = locations.find((l) => l.id === entry.locationId)!;
        const category = items.find(c => c.id === item.categoryId) ? items.find(c => c.id === item.categoryId) : { name: 'N/A' };
        return { ...entry, item, location, category: category! };
    });

    const filteredByName = enriched.filter(entry => entry.item.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const locationsToDisplay = locationFilter === 'all' 
      ? locations 
      : locations.filter(l => l.id === locationFilter);

    return locationsToDisplay.map(location => ({
        ...location,
        items: filteredByName.filter(item => item.locationId === location.id),
    })).filter(location => location.items.length > 0);
  }, [inventory, searchTerm, locationFilter]);

  const activeLocations = useMemo(() => {
    if (locationFilter === 'all') {
      return inventoryByLocation.map(l => l.id);
    }
    return [locationFilter];
  }, [locationFilter, inventoryByLocation]);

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
          <Accordion type="multiple" value={activeLocations} className="w-full">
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
                          <TableCell className="text-right">{mockInventory.find(i => i.itemId === entry.itemId && i.locationId === entry.locationId)?.quantity}</TableCell>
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
