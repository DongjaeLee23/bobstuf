
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, ArrowRightLeft, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from '@/components/ui/responsive-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Combobox } from '../ui/combobox';
import { useStore } from '@/lib/store';
import { useIsMobile } from '@/hooks/use-mobile';
import { FormDescription } from '../ui/form';
import { NestedDrawerRoot } from '../ui/nested-drawer';
import { MobileCombobox } from '../ui/mobile-combobox';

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

const ActionDialogWrapper = ({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) => {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return <NestedDrawerRoot open={open} onOpenChange={onOpenChange}>{children}</NestedDrawerRoot>
  }
  return <>{children}</>;
};

export function ActionDialogs() {
  const { items, locations, inventory, onInventoryChange, addLog } = useStore();
  const [isMoveOpen, setMoveOpen] = useState(false);
  const [isAddOpen, setAddOpen] = useState(false);
  const [isDiscardOpen, setDiscardOpen] = useState(false);
  const isMobile = useIsMobile();
  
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
  
  const selectedItemId = moveForm.watch('itemId');

  const originLocations = useMemo(() => {
    if (!selectedItemId) {
      return locations;
    }
    const itemInventory = inventory.filter(e => e.itemId === selectedItemId && e.quantity > 0);
    const locationIdsWithStock = itemInventory.map(e => e.locationId);
    return locations.filter(l => locationIdsWithStock.includes(l.id));
  }, [selectedItemId, inventory, locations]);

  useEffect(() => {
    const { fromLocationId } = moveForm.getValues();
    if (fromLocationId && !originLocations.some(loc => loc.id === fromLocationId)) {
        moveForm.setValue('fromLocationId', '');
    }
  }, [selectedItemId, originLocations, moveForm]);

  function onAddSubmit(values: z.infer<typeof addSchema>) {
    const { itemId, quantity, destinationId } = values;
    let updated = false;
    
    const currentEntry = inventory.find(e => e.itemId === itemId && e.locationId === destinationId);
    const previousState = `Quantity: ${currentEntry?.quantity || 0}`;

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

    const item = items.find(i => i.id === itemId);
    const location = locations.find(l => l.id === destinationId);
    addLog({
      action: 'ADD',
      details: `Added ${quantity}x ${item?.name} to ${location?.name}`,
      previousState: previousState,
      currentState: `Quantity: ${(currentEntry?.quantity || 0) + quantity}`,
    });

    toast({
      title: 'Success!',
      description: 'New equipment has been added.',
    });
    addForm.reset({itemId: '', quantity: 1, destinationId: ''});
    setAddOpen(false);
  }

  function onMoveSubmit(values: z.infer<typeof moveSchema>) {
    const { itemId, quantity, fromLocationId, toLocationId } = values;
    
    const fromEntry = inventory.find(e => e.itemId === itemId && e.locationId === fromLocationId);

    if (!fromEntry || fromEntry.quantity < quantity) {
        moveForm.setError('quantity', { message: 'Not enough stock at origin.'});
        return;
    }

    const toEntry = inventory.find(e => e.itemId === itemId && e.locationId === toLocationId);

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

    const item = items.find(i => i.id === itemId);
    const fromLocation = locations.find(l => l.id === fromLocationId);
    const toLocation = locations.find(l => l.id === toLocationId);
    addLog({
      action: 'MOVE',
      details: `Moved ${quantity}x ${item?.name} from ${fromLocation?.name} to ${toLocation?.name}`,
      previousState: `${fromLocation?.name}: ${fromEntry.quantity}, ${toLocation?.name}: ${toEntry?.quantity || 0}`,
      currentState: `${fromLocation?.name}: ${fromEntry.quantity - quantity}, ${toLocation?.name}: ${(toEntry?.quantity || 0) + quantity}`,
    });


    toast({
      title: 'Success!',
      description: 'Equipment has been moved.',
    });
    moveForm.reset({itemId: '', quantity: 1, fromLocationId: '', toLocationId: ''});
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

    const item = items.find(i => i.id === itemId);
    const location = locations.find(l => l.id === locationId);
    addLog({
      action: 'DISCARD',
      details: `Discarded ${quantity}x ${item?.name} from ${location?.name}`,
      previousState: `Quantity: ${fromEntry.quantity}`,
      currentState: `Quantity: ${fromEntry.quantity - quantity}`,
    });

    toast({
      title: 'Success!',
      description: 'Equipment has been discarded.',
      variant: 'destructive',
    });
    discardForm.reset({itemId: '', quantity: 1, locationId: ''});
    setDiscardOpen(false);
  }

  const itemOptions = [...items]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(item => ({ value: item.id, label: item.name }));
  const locationOptions = locations.map(loc => ({ value: loc.id, label: loc.name }));
  const originLocationOptions = originLocations.map(loc => ({ value: loc.id, label: loc.name }));

  const ItemCombobox = isMobile ? MobileCombobox : Combobox;

  return (
    <div className="flex items-center gap-2">
      <ActionDialogWrapper open={isAddOpen} onOpenChange={setAddOpen}>
        <ResponsiveDialog open={isAddOpen} onOpenChange={setAddOpen}>
          <ResponsiveDialogTrigger asChild>
            <Button size="sm" className="h-8 gap-1">
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Equipment</span>
            </Button>
          </ResponsiveDialogTrigger>
          <ResponsiveDialogContent>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>Add New Equipment</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>Add new stock of an existing item to a location.</ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <Form {...addForm}>
              <form onSubmit={addForm.handleSubmit(onAddSubmit)} className="space-y-4">
                <FormField
                  control={addForm.control}
                  name="itemId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item</FormLabel>
                      <FormControl>
                        <ItemCombobox
                          options={itemOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select an item to add"
                          searchPlaceholder="Search items..."
                          emptyText="No items found."
                        />
                      </FormControl>
                      {isMobile ? (
                        <FormDescription>
                          Type to search and press Go on your keyboard to select an item.
                        </FormDescription>
                      ) : (
                        <FormDescription>
                          Use ↑ and ↓ to navigate, and ↩ to select.
                        </FormDescription>
                      )}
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
                      <Select onValueChange={field.onChange} value={field.value}>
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
                <ResponsiveDialogFooter>
                  <Button type="submit">Add Equipment</Button>
                </ResponsiveDialogFooter>
              </form>
            </Form>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </ActionDialogWrapper>
      
      <ActionDialogWrapper open={isMoveOpen} onOpenChange={setMoveOpen}>
        <ResponsiveDialog open={isMoveOpen} onOpenChange={setMoveOpen}>
          <ResponsiveDialogTrigger asChild>
            <Button size="sm" variant="outline" className="h-8 gap-1">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Move</span>
            </Button>
          </ResponsiveDialogTrigger>
          <ResponsiveDialogContent>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>Move Equipment</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>Move items between two locations. Multi-item movement is supported in one action.</ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <Form {...moveForm}>
              <form onSubmit={moveForm.handleSubmit(onMoveSubmit)} className="space-y-4">
                <FormField
                  control={moveForm.control}
                  name="itemId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item</FormLabel>
                      <FormControl>
                        <ItemCombobox
                          options={itemOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select an item to move"
                          searchPlaceholder="Search items..."
                          emptyText="No items found."
                        />
                      </FormControl>
                      {isMobile ? (
                        <FormDescription>
                          Type to search and press Go on your keyboard to select an item.
                        </FormDescription>
                      ) : (
                        <FormDescription>
                          Use ↑ and ↓ to navigate, and ↩ to select.
                        </FormDescription>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={moveForm.control}
                    name="fromLocationId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Origin</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="From" /></SelectTrigger></FormControl>
                          <SelectContent>{originLocationOptions.map(loc => <SelectItem key={loc.value} value={loc.value}>{loc.label}</SelectItem>)}</SelectContent>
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
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="To" /></SelectTrigger></FormControl>
                          <SelectContent>{locationOptions.map(loc => <SelectItem key={loc.value} value={loc.value}>{loc.label}</SelectItem>)}</SelectContent>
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
                <ResponsiveDialogFooter>
                  <Button type="submit">Move Items</Button>
                </ResponsiveDialogFooter>
              </form>
            </Form>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </ActionDialogWrapper>

      <ActionDialogWrapper open={isDiscardOpen} onOpenChange={setDiscardOpen}>
        <ResponsiveDialog open={isDiscardOpen} onOpenChange={setDiscardOpen}>
          <ResponsiveDialogTrigger asChild>
            <Button size="sm" variant="destructive" className="h-8 gap-1">
              <Trash2 className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Discard</span>
            </Button>
          </ResponsiveDialogTrigger>
          <ResponsiveDialogContent>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>Discard Equipment</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>Permanently remove items from inventory (e.g., broken or lost).</ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <Form {...discardForm}>
              <form onSubmit={discardForm.handleSubmit(onDiscardSubmit)} className="space-y-4">
                <FormField
                  control={discardForm.control}
                  name="itemId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item</FormLabel>
                      <FormControl>
                        <ItemCombobox
                          options={itemOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select an item to discard"
                          searchPlaceholder="Search items..."
                          emptyText="No items found."
                        />
                      </FormControl>
                       {isMobile ? (
                        <FormDescription>
                          Type to search and press Go on your keyboard to select an item.
                        </FormDescription>
                      ) : (
                        <FormDescription>
                          Use ↑ and ↓ to navigate, and ↩ to select.
                        </FormDescription>
                      )}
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
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="From" /></SelectTrigger></FormControl>
                          <SelectContent>{locationOptions.map(loc => <SelectItem key={loc.value} value={loc.value}>{loc.label}</SelectItem>)}</SelectContent>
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
                <ResponsiveDialogFooter>
                  <Button type="submit" variant="destructive">Discard Items</Button>
                </ResponsiveDialogFooter>
              </form>
            </Form>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </ActionDialogWrapper>
    </div>
  );
}
