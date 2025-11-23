
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { InventoryEntry, ActionLog, Item, Location, Category } from './definitions';
import {
  inventory as mockInventory,
  actionLogs as mockActionLogs,
  items as mockItems,
  locations as mockLocations,
  categories as mockCategories
} from './mock-data';
import { produce } from 'immer';

export type AppState = {
  inventory: InventoryEntry[];
  logs: ActionLog[];
  items: Item[];
  categories: Category[];
  locations: Location[];
  onInventoryChange: (newInventory: InventoryEntry[]) => void;
  addLog: (log: Omit<ActionLog, 'id' | 'timestamp' | 'user'>) => void;
  setItems: (items: Item[]) => void;
  setCategories: (categories: Category[]) => void;
  undoLogAction: (logId: string) => void;
};

const initialState = {
  inventory: mockInventory,
  logs: mockActionLogs,
  items: mockItems,
  categories: mockCategories,
  locations: mockLocations,
};

const updateInventory = (inventory: InventoryEntry[], itemId: string, locationId: string, quantityChange: number): InventoryEntry[] => {
    return produce(inventory, draft => {
        const entryIndex = draft.findIndex(e => e.itemId === itemId && e.locationId === locationId);
        if (entryIndex > -1) {
            draft[entryIndex].quantity += quantityChange;
        } else if (quantityChange > 0) {
            draft.push({ itemId, locationId, quantity: quantityChange });
        }
    }).filter(e => e.quantity > 0);
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,
      onInventoryChange: (newInventory) => set({ inventory: newInventory }),
      addLog: (log) => set(produce((state: AppState) => {
        state.logs.unshift({
          ...log,
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          user: 'E. Manager'
        })
      })),
      setItems: (items) => set({ items }),
      setCategories: (categories) => set({ categories }),
      undoLogAction: (logId: string) => {
        const { logs, inventory, items, locations } = get();
        const logToUndo = logs.find(l => l.id === logId);

        if (!logToUndo) {
          throw new Error("Log entry not found.");
        }

        let newInventory = [...inventory];

        const details = logToUndo.details;

        if (logToUndo.action === 'ADD') {
          // "Added 5x Item Name to Location Name"
          const match = details.match(/Added (\d+)x (.*) to (.*)/);
          if (!match) throw new Error("Could not parse ADD action details.");
          const [, quantity, itemName, locationName] = match;
          
          const item = items.find(i => i.name === itemName);
          const location = locations.find(l => l.name === locationName);
          if (!item || !location) throw new Error("Item or location not found for ADD undo.");

          newInventory = updateInventory(newInventory, item.id, location.id, -parseInt(quantity));
        } else if (logToUndo.action === 'DISCARD') {
           // "Discarded 5x Item Name from Location Name"
           const match = details.match(/Discarded (\d+)x (.*) from (.*)/);
           if (!match) throw new Error("Could not parse DISCARD action details.");
           const [, quantity, itemName, locationName] = match;
           
           const item = items.find(i => i.name === itemName);
           const location = locations.find(l => l.name === locationName);
           if (!item || !location) throw new Error("Item or location not found for DISCARD undo.");
 
           newInventory = updateInventory(newInventory, item.id, location.id, parseInt(quantity));
        } else if (logToUndo.action === 'MOVE') {
            // "Moved 5x Item Name from Origin to Destination"
            const match = details.match(/Moved (\d+)x (.*) from (.*) to (.*)/);
            if (!match) throw new Error("Could not parse MOVE action details.");
            const [, quantityStr, itemName, fromLocationName, toLocationName] = match;
            const quantity = parseInt(quantityStr);

            const item = items.find(i => i.name === itemName);
            const fromLocation = locations.find(l => l.name === fromLocationName);
            const toLocation = locations.find(l => l.name === toLocationName);

            if (!item || !fromLocation || !toLocation) throw new Error("Item or location not found for MOVE undo.");
            
            // Add quantity back to origin
            newInventory = updateInventory(newInventory, item.id, fromLocation.id, quantity);
            // Remove quantity from destination
            newInventory = updateInventory(newInventory, item.id, toLocation.id, -quantity);
        } else {
            throw new Error(`Action type "${logToUndo.action}" cannot be undone.`);
        }

        set({ inventory: newInventory });
      }
    }),
    {
      name: 'inventory-storage', 
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          console.log('Hydration finished.');
        }
      },
    }
  )
);
