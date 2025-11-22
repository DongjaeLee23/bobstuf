
import { create } from 'zustand';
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
};

export const useStore = create<AppState>((set) => ({
  inventory: mockInventory,
  logs: mockActionLogs,
  items: mockItems,
  categories: mockCategories,
  locations: mockLocations,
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
}));
