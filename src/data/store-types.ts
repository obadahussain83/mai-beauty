import type { Category, Product } from "./catalog";
export type StoreSettings = { announcement: string; featuredTitle: string; featuredEyebrow: string; consultationTitle: string; consultationText: string };
export const defaultSettings: StoreSettings = {announcement:"Free worldwide shipping over $50",featuredTitle:"Bestsellers",featuredEyebrow:"Loved worldwide",consultationTitle:"Not sure where to start?",consultationText:"Chat with our beauty consultant for a routine made around your skin, hair and style ? free and personal."};
export type StoreData = { products: Product[]; categories: Category[]; settings: StoreSettings };
