
export type Category = {
  id: string;
  name: string;
};

export type Item = {
  id: string;
  name: string;
  categoryId: string;
  isConsumable: boolean;
  minQuantity: number;
  maxQuantity: number;
};

export type Location = {
  id: string;
  name: "Shed" | "Locker" | "Gym" | "Trailer" | "Members";
};

export type InventoryEntry = {
  itemId: string;
  locationId: string;
  quantity: number;
};

export type EnrichedInventoryEntry = InventoryEntry & {
  item: Item;
  location: Location;
  category: Category;
};

export type ActionLog = {
  id: string;
  timestamp: string;
  user: string;
  action: 'MOVE' | 'DISCARD' | 'ADD' | 'EDIT_ITEM' | 'CREATE_ITEM' | 'SESSION';
  details: string;
  previousState: string;
  currentState: string;
};
