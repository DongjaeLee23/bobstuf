import type { Category, Item, Location, InventoryEntry, ActionLog } from '@/lib/definitions';

export const categories: Category[] = [
  { id: 'cat-1', name: 'Risers' },
  { id: 'cat-2', name: 'Limbs' },
  { id: 'cat-3', name: 'Arrows' },
  { id: 'cat-4', name: 'Targets' },
  { id: 'cat-5', name: 'Tools' },
  { id: 'cat-6', name: 'Consumables' },
  { id: 'cat-7', name: 'Bows' },
];

export const items: Item[] = [
  { id: 'item-1', name: 'Galaxy Crescent 25" Riser', categoryId: 'cat-1', isConsumable: false, minQuantity: 5, maxQuantity: 10 },
  { id: 'item-2', name: 'WNS Axiom-Alpha 25" Riser', categoryId: 'cat-1', isConsumable: false, minQuantity: 3, maxQuantity: 8 },
  { id: 'item-3', name: 'Galaxy Bronze Star Limbs', categoryId: 'cat-2', isConsumable: false, minQuantity: 10, maxQuantity: 20 },
  { id: 'item-4', name: 'WNS Axiom-Alpha Limbs', categoryId: 'cat-2', isConsumable: false, minQuantity: 8, maxQuantity: 15 },
  { id: 'item-5', name: 'Easton Jazz 1816 Arrows (Dozen)', categoryId: 'cat-3', isConsumable: false, minQuantity: 10, maxQuantity: 25 },
  { id: 'item-6', name: 'Carbon Express Predator Arrows (Dozen)', categoryId: 'cat-3', isConsumable: false, minQuantity: 5, maxQuantity: 15 },
  { id: 'item-7', name: '80cm Target Face', categoryId: 'cat-4', isConsumable: true, minQuantity: 50, maxQuantity: 200 },
  { id: 'item-8', name: 'Target Pins (Pack of 4)', categoryId: 'cat-4', isConsumable: true, minQuantity: 20, maxQuantity: 50 },
  { id: 'item-9', 'name': 'Allen Key Set', categoryId: 'cat-5', isConsumable: false, minQuantity: 2, maxQuantity: 3 },
  { id: 'item-10', name: 'Arrow Puller', categoryId: 'cat-5', isConsumable: false, minQuantity: 5, maxQuantity: 10 },
  { id: 'item-11', name: 'Nocking Points', categoryId: 'cat-6', isConsumable: true, minQuantity: 100, maxQuantity: 500 },
  { id: 'item-12', name: 'Genesis Original Bow', categoryId: 'cat-7', isConsumable: false, minQuantity: 8, maxQuantity: 12 },
];

export const locations: Location[] = [
  { id: 'loc-1', name: 'Shed' },
  { id: 'loc-2', name: 'Locker' },
  { id: 'loc-3', name: 'Gym' },
  { id: 'loc-4', name: 'Trailer' },
  { id: 'loc-5', name: 'Members' },
];

export const inventory: InventoryEntry[] = [
  { itemId: 'item-1', locationId: 'loc-1', quantity: 7 },
  { itemId: 'item-2', locationId: 'loc-1', quantity: 5 },
  { itemId: 'item-3', locationId: 'loc-2', quantity: 15 },
  { itemId: 'item-4', locationId: 'loc-2', quantity: 10 },
  { itemId: 'item-5', locationId: 'loc-1', quantity: 12 },
  { itemId: 'item-6', locationId: 'loc-5', quantity: 8 },
  { itemId: 'item-7', locationId: 'loc-1', quantity: 120 },
  { itemId: 'item-8', locationId: 'loc-2', quantity: 30 },
  { itemId: 'item-9', locationId: 'loc-4', quantity: 2 },
  { itemId: 'item-10', locationId: 'loc-4', quantity: 8 },
  { itemId: 'item-11', locationId: 'loc-2', quantity: 250 },
  { itemId: 'item-12', locationId: 'loc-3', quantity: 10 },
  { itemId: 'item-1', locationId: 'loc-5', quantity: 2 },
];

export const actionLogs: ActionLog[] = [
  { 
    id: 'log-1', 
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), 
    user: 'E. Manager', 
    action: 'ADD', 
    details: 'Added 5x WNS Axiom-Alpha 25" Riser',
    previousState: 'Quantity: 0 in Shed',
    currentState: 'Quantity: 5 in Shed'
  },
  { 
    id: 'log-2', 
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), 
    user: 'E. Manager', 
    action: 'MOVE', 
    details: 'Moved 2x Genesis Original Bow from Gym to Members',
    previousState: 'Gym: 12, Members: 0',
    currentState: 'Gym: 10, Members: 2'
  },
  { 
    id: 'log-3', 
    timestamp: new Date().toISOString(), 
    user: 'E. Manager', 
    action: 'DISCARD', 
    details: 'Discarded 20x 80cm Target Face',
    previousState: 'Shed: 140',
    currentState: 'Shed: 120'
  }
];
