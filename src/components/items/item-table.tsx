
'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, MoreHorizontal, Search } from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from '@/components/ui/responsive-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import type { Item } from '@/lib/definitions';


const itemSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters."),
  categoryId: z.string().min(1, "Please select a category."),
  isConsumable: z.boolean().default(false),
  minQuantity: z.coerce.number().int().min(0).default(0),
  maxQuantity: z.coerce.number().int().min(0).default(0),
});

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


export function ItemTable() {
  const { items, setItems, categories, addLog, inventory, onInventoryChange, locations } = useStore();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const form = useForm<z.infer<typeof itemSchema>>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
        name: "",
        isConsumable: false,
        minQuantity: 0,
        maxQuantity: 10,
    }
  });

  const handleAddNew = () => {
    setEditingItem(null);
    form.reset({
      name: "",
      categoryId: "",
      isConsumable: false,
      minQuantity: 0,
      maxQuantity: 10,
    });
    setDialogOpen(true);
  };

  const handleEdit = (item: Item) => {
    setEditingItem(item);
    form.reset(item);
    setDialogOpen(true);
  };

  const handleDelete = (itemToDelete: Item) => {
    // Filter out the deleted item
    const newItems = items.filter(item => item.id !== itemToDelete.id);
    setItems(newItems);
    
    // Filter out inventory entries for the deleted item
    const newInventory = inventory.filter(entry => entry.itemId !== itemToDelete.id);
    onInventoryChange(newInventory);

    addLog({
      action: 'DISCARD',
      details: `Deleted item: ${itemToDelete.name} and all its stock.`,
      previousState: JSON.stringify(itemToDelete),
      currentState: 'N/A'
    });
    
    toast({
      title: "Item Deleted",
      description: `${itemToDelete.name} and all associated inventory has been removed.`,
      variant: 'destructive'
    });
  }

  function onSubmit(values: z.infer<typeof itemSchema>) {
    if (editingItem) {
      setItems(items.map(item => item.id === editingItem.id ? { ...item, ...values } : item));
      addLog({
        action: 'EDIT_ITEM',
        details: `Edited item: ${values.name}`,
        previousState: JSON.stringify(editingItem),
        currentState: JSON.stringify({ ...editingItem, ...values }),
      });
      toast({
        title: "Item Updated",
        description: `${values.name} has been updated.`,
      });
    } else {
      const newItem: Item = {
          id: `item-${Date.now()}`,
          ...values
      };
      setItems([...items, newItem]);
       addLog({
        action: 'CREATE_ITEM',
        details: `Created new item: ${values.name}`,
        previousState: 'N/A',
        currentState: JSON.stringify(newItem),
      });
      toast({
        title: "Item Created",
        description: `${values.name} has been added to the master list.`,
      });
    }
    form.reset();
    setEditingItem(null);
    setDialogOpen(false);
  }

  const dialogTitle = editingItem ? "Edit Item" : "Add a New Item";
  const dialogDescription = editingItem ? `Editing details for ${editingItem.name}.` : "Define a new type of equipment for your inventory.";
  const buttonText = editingItem ? "Save Changes" : "Create Item";

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    return items.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  const suggestedItems = useMemo(() => {
    if (searchTerm.length < 3 || filteredItems.length > 0) {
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
  }, [items, searchTerm, filteredItems]);

  const sortedItems = [...filteredItems].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex-1">
              <h2 className="text-3xl font-bold tracking-tight">Item Management</h2>
              <p className="text-muted-foreground">All possible items the club can own. Edit items or add new ones.</p>
          </div>
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 md:flex-initial md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search items..."
                    className="w-full rounded-lg bg-background pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button size="sm" className="gap-1" onClick={handleAddNew}>
              <PlusCircle className="h-4 w-4" />
              Add New Item
            </Button>
          </div>
      </div>
      
      {!sortedItems.length && suggestedItems.length > 0 && (
        <div className="text-center py-4">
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

      <Card>
        <CardContent className="p-0">
          {sortedItems.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="hidden md:table-cell">Type</TableHead>
                  <TableHead className="text-right">Min Qty</TableHead>
                  <TableHead className="text-right">Max Qty</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedItems.map((item) => {
                  const category = categories.find(c => c.id === item.categoryId);
                  
                  const itemInventory = inventory.filter(entry => entry.itemId === item.id && entry.quantity > 0);
                  const totalStock = itemInventory.reduce((acc, entry) => acc + entry.quantity, 0);
                  const stockLocations = locations.filter(loc => itemInventory.some(entry => entry.locationId === loc.id));
                  const locationCount = stockLocations.length;
                  const locationNames = stockLocations.map(l => l.name).join(', ');

                  let deleteDescription = `This action cannot be undone. This will permanently delete ${item.name} and remove all of its stock from every location.`;
                  if (totalStock > 0) {
                    deleteDescription = `This will permanently delete ${item.name} and its ${totalStock} unit(s) of stock across ${locationCount} location(s) (${locationNames}). This action cannot be undone.`;
                  }


                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline">{category?.name ?? 'N/A'}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {item.isConsumable ? <Badge variant="secondary">Consumable</Badge> : 'Standard'}
                      </TableCell>
                      <TableCell className="text-right">{item.minQuantity}</TableCell>
                      <TableCell className="text-right">{item.maxQuantity}</TableCell>
                      <TableCell>
                        <AlertDialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button aria-haspopup="true" size="icon" variant="ghost" aria-label={`Actions for ${item.name}`}>
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEdit(item)}>Edit</DropdownMenuItem>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                  Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                {deleteDescription}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive hover:bg-destructive/90"
                                onClick={() => handleDelete(item)}
                              >
                                Delete Item
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground">No items found matching your search.</p>
            </div>
          )}
          <ResponsiveDialog open={isDialogOpen} onOpenChange={(isOpen) => { setDialogOpen(isOpen); if (!isOpen) setEditingItem(null); }}>
            <ResponsiveDialogContent>
              <ResponsiveDialogHeader>
                <ResponsiveDialogTitle>{dialogTitle}</ResponsiveDialogTitle>
                <ResponsiveDialogDescription>{dialogDescription}</ResponsiveDialogDescription>
              </ResponsiveDialogHeader>
              <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem><FormLabel>Item Name</FormLabel><FormControl><Input placeholder="e.g. Genesis Original Bow" {...field} /></FormControl><FormMessage /></FormItem>
                      )}/>
                      <FormField control={form.control} name="categoryId" render={({ field }) => (
                          <FormItem><FormLabel>Category</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                                  <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                              </Select>
                          <FormMessage /></FormItem>
                      )}/>
                      <div className="grid grid-cols-2 gap-4">
                          <FormField control={form.control} name="minQuantity" render={({ field }) => (
                              <FormItem><FormLabel>Min Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                          )}/>
                          <FormField control={form.control} name="maxQuantity" render={({ field }) => (
                              <FormItem><FormLabel>Max Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                          )}/>
                      </div>
                      <FormField control={form.control} name="isConsumable" render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                              <div className="space-y-0.5"><FormLabel>Consumable Item</FormLabel><p className="text-sm text-muted-foreground">Tracked less frequently, like target faces or nocking points.</p></div>
                              <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                          </FormItem>
                      )}/>
                      <ResponsiveDialogFooter><Button type="submit">{buttonText}</Button></ResponsiveDialogFooter>
                  </form>
              </Form>
            </ResponsiveDialogContent>
          </ResponsiveDialog>
        </CardContent>
      </Card>
    </div>
  );
}

    
