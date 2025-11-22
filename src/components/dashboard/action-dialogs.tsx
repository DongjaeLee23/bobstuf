'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, ArrowRightLeft, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import type { Item, Location, InventoryEntry } from '@/lib/definitions';

const moveSchema = z.object({
  itemId: z.string().min(1, 'Please select an item.'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
  fromLocationId: z.string().min(1, 'Please select an origin.'),
  toLocationId: z.string().min(1, 'Please select a destination.'),
}).refine(data => data.fromLocationId !== data.toLocationId, {
    message: "Origin and destination can't be the same.",
    path: ['toLocationId'],
});

const addSchema = z.object({
  itemId: z.string().min(1, 'Please select an item.'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
  destinationId: z.string().min(1, 'Please select a destination.'),
});

const discardSchema = z.object({
  itemId: z.string().min(1, 'Please select an item.'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
  locationId: z.string().min(1, 'Please select a location.'),
});

type ActionDialogsProps = {
  items: Item[];
  locations: Location[];
  inventory: InventoryEntry[];
  onInventoryChange: (newInventory: InventoryEntry[]) => void;
};

export function ActionDialogs({ items, locations, inventory, onInventoryChange }: ActionDialogsProps) {
  const [isMoveOpen, setMoveOpen] = useState(false);
  const [isAddOpen, setAddOpen] = useState(false);
  const [isDiscardOpen, setDiscardOpen] = useState(false);
  
  const moveForm = useForm<z.infer<typeof moveSchema>>({
    resolver: zodResolver(moveSchema),
    defaultValues: {
      itemId: '',
      quantity: 1,
      fromLocationId: '',
      toLocationId: '',
    },
  });

  const addForm = useForm<z.infer<typeof addSchema>>({
    resolver: zodResolver(addSchema),
    defaultValues: {
      itemId: '',
      quantity: 1,
      destinationId: '',
    },
  });

  const discardForm = useForm<z.infer<typeof discardSchema>>({
    resolver: zodResolver(discardSchema),
    defaultValues: {
      itemId: '',
      quantity: 1,
      locationId: ''
    },
  });

  function onAddSubmit(values: z.infer<typeof addSchema>) {
    const { itemId, quantity, destinationId } = values;
    let updated = false;
    const newInventory = inventory.map(entry => {
        if (entry.itemId === itemId && entry.locationId === destinationId) {
            updated = true;
            return { ...entry, quantity: entry.quantity + quantity };
        }
        return entry;
    });

    if (!updated) {
        newInventory.push({ itemId, locationId: destinationId, quantity });
    }

    onInventoryChange(newInventory);
    toast({
      title: 'Success!',
      description: 'New equipment has been added.',
    });
    addForm.reset();
    setAddOpen(false);
  }

  function onMoveSubmit(values: z.infer<typeof moveSchema>) {
    const { itemId, quantity, fromLocationId, toLocationId } = values;
    
    const fromEntry = inventory.find(e => e.itemId === itemId && e.locationId === fromLocationId);

    if (!fromEntry || fromEntry.quantity < quantity) {
        moveForm.setError('quantity', { message: 'Not enough stock at origin.'});
        return;
    }

    const newInventory = [...inventory];
    
    // Decrease from origin
    const fromIndex = newInventory.findIndex(e => e.itemId === itemId && e.locationId === fromLocationId);
    newInventory[fromIndex] = { ...newInventory[fromIndex], quantity: newInventory[fromIndex].quantity - quantity };

    // Increase at destination
    const toIndex = newInventory.findIndex(e => e.itemId === itemId && e.locationId === toLocationId);
    if (toIndex > -1) {
        newInventory[toIndex] = { ...newInventory[toIndex], quantity: newInventory[toIndex].quantity + quantity };
    } else {
        newInventory.push({ itemId, locationId: toLocationId, quantity });
    }

    onInventoryChange(newInventory.filter(e => e.quantity > 0));

    toast({
      title: 'Success!',
      description: 'Equipment has been moved.',
    });
    moveForm.reset();
    setMoveOpen(false);
  }

  function onDiscardSubmit(values: z.infer<typeof discardSchema>) {
    const { itemId, quantity, locationId } = values;
    const fromEntry = inventory.find(e => e.itemId === itemId && e.locationId === locationId);

    if (!fromEntry || fromEntry.quantity < quantity) {
        discardForm.setError('quantity', { message: 'Not enough stock to discard.'});
        return;
    }
    
    const newInventory = inventory.map(entry => {
        if (entry.itemId === itemId && entry.locationId === locationId) {
            return { ...entry, quantity: entry.quantity - quantity };
        }
        return entry;
    }).filter(e => e.quantity > 0);

    onInventoryChange(newInventory);

    toast({
      title: 'Success!',
      description: 'Equipment has been discarded.',
      variant: 'destructive',
    });
    discardForm.reset();
    setDiscardOpen(false);
  }

  return (
    <div className="flex items-center gap-2">
      <Dialog open={isAddOpen} onOpenChange={setAddOpen}>
        <DialogTrigger asChild>
          <Button size="sm" className="h-8 gap-1">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Equipment</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Equipment</DialogTitle>
            <DialogDescription>Add new stock of an existing item to a location.</DialogDescription>
          </DialogHeader>
          <Form {...addForm}>
            <form onSubmit={addForm.handleSubmit(onAddSubmit)} className="space-y-4">
              <FormField
                control={addForm.control}
                name="itemId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an item to add" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={addForm.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={addForm.control}
                name="destinationId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a destination location" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((loc) => (
                          <SelectItem key={loc.id} value={loc.id}>
                            {loc.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Add Equipment</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isMoveOpen} onOpenChange={setMoveOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline" className="h-8 gap-1">
            <ArrowRightLeft className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Move</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move Equipment</DialogTitle>
            <DialogDescription>Move items between two locations. Multi-item movement is supported in one action.</DialogDescription>
          </DialogHeader>
          <Form {...moveForm}>
            <form onSubmit={moveForm.handleSubmit(onMoveSubmit)} className="space-y-4">
              <FormField
                control={moveForm.control}
                name="itemId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an item" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={moveForm.control}
                  name="fromLocationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Origin</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="From" /></SelectTrigger></FormControl>
                        <SelectContent>{locations.map(loc => <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={moveForm.control}
                  name="toLocationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="To" /></SelectTrigger></FormControl>
                        <SelectContent>{locations.map(loc => <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               <FormField
                control={moveForm.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 2" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Move Items</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDiscardOpen} onOpenChange={setDiscardOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="destructive" className="h-8 gap-1">
            <Trash2 className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Discard</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard Equipment</DialogTitle>
            <DialogDescription>Permanently remove items from inventory (e.g., broken or lost).</DialogDescription>
          </DialogHeader>
           <Form {...discardForm}>
            <form onSubmit={discardForm.handleSubmit(onDiscardSubmit)} className="space-y-4">
              <FormField
                control={discardForm.control}
                name="itemId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select an item" /></SelectTrigger></FormControl>
                      <SelectContent>{items.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={discardForm.control}
                name="locationId"
                render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="From" /></SelectTrigger></FormControl>
                        <SelectContent>{locations.map(loc => <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                )}
              />
               <FormField
                control={discardForm.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity to Discard</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" variant="destructive">Discard Items</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
