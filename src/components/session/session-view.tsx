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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import type { EnrichedInventoryEntry, InventoryEntry } from '@/lib/definitions';
import { inventory as mockInventory, items, locations, categories } from '@/lib/mock-data';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

function getEnrichedInventory(): EnrichedInventoryEntry[] {
  return mockInventory.map((entry) => {
    const item = items.find((i) => i.id === entry.itemId)!;
    const location = locations.find((l) => l.id === entry.locationId)!;
    const category = categories.find((c) => c.id === item.categoryId)!;
    return { ...entry, item, location, category };
  });
}

type SessionViewProps = {
    onFinishSession: () => void;
};

export function SessionView({ onFinishSession }: SessionViewProps) {
  const [inventory, setInventory] = useState<InventoryEntry[]>(mockInventory);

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
        const category = categories.find((c) => c.id === item.categoryId)!;
        return { ...entry, item, location, category };
    });

    return locations.map(location => ({
        ...location,
        items: enriched.filter(item => item.locationId === location.id),
    })).filter(location => location.items.length > 0);
  }, [inventory]);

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
          <Accordion type="multiple" defaultValue={locations.map(l => l.id)} className="w-full">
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
                          <TableCell>{entry.category.name}</TableCell>
                          <TableCell className="text-right">{entry.quantity}</TableCell>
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
