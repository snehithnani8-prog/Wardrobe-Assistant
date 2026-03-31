export type Category = 
  | 'Tops' 
  | 'Bottoms' 
  | 'Shoes' 
  | 'Outerwear' 
  | 'Accessories' 
  | 'Dresses' 
  | 'Suits'
  | 'Skirts'
  | 'Blouses'
  | 'Heels'
  | 'Handbags'
  | 'Jewelry';
export type Occasion = 'Formal' | 'Casual' | 'Business' | 'Sport' | 'Party' | 'Wedding' | 'Interview' | 'Date';
export type Weather = 'Sunny' | 'Rainy' | 'Cold' | 'Hot' | 'Windy' | 'Snowy';

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: Category;
  color: string;
  material?: string;
  occasions: string[]; // Stored as comma-separated in SQL or JSON
  seasons: string[];
  imageUrl?: string;
  createdAt: number;
}

export interface User {
  id: string;
  email: string;
}

export interface OutfitSuggestion {
  items: WardrobeItem[];
  reasoning: string;
  tips: string[];
}
