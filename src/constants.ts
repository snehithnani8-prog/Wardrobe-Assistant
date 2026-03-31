import { Category, Occasion, Weather } from './types';

export const CATEGORIES: Category[] = [
  'Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories', 'Dresses', 'Suits',
  'Skirts', 'Blouses', 'Heels', 'Handbags', 'Jewelry'
];

export const OCCASIONS: Occasion[] = [
  'Formal', 'Casual', 'Business', 'Sport', 'Party', 'Wedding', 'Interview', 'Date'
];

export const WEATHERS: Weather[] = [
  'Sunny', 'Rainy', 'Cold', 'Hot', 'Windy', 'Snowy'
];

export const COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Gray', hex: '#808080' },
  { name: 'Navy', hex: '#000080' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Red', hex: '#FF0000' },
  { name: 'Blue', hex: '#0000FF' },
  { name: 'Green', hex: '#008000' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Pink', hex: '#FFC0CB' },
  { name: 'Brown', hex: '#A52A2A' },
  { name: 'Purple', hex: '#800080' }
];
