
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
  clearLogs: () => void;
};

const initialState = {
  inventory: mockInventory,
  logs: mockActionLogs,
  items: mockItems,
  categories: mockCategories,
  locations: mockLocations,
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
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
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'inventory-storage', 
      storage: createJSONStorage(() => localStorage),
      // A function to run after rehydration
      onRehydrateStorage: () => (state) => {
        if (state) {
          console.log('Hydration finished.');
        }
      },
    }
  )
);
