export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: 'almoço' | 'entradas' | 'bebidas' | 'sobremesas';
  price: number;
  isPopular?: boolean;
  isGlutenFree?: boolean;
  isVegan?: boolean;
  isVegetarian?: boolean;
  image: string;
  badgeText?: string;
  extraText?: string;
  isFeatured?: boolean;
  isAvailable?: boolean;
  isDailySpecial?: boolean;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface OpeningHour {
  day: string;
  hours: string;
  notes?: string;
  closed?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  comment: string;
  rating: number;
  image: string;
}

export interface LocationData {
  address: string;
  neighborhood: string;
  cityState: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingNotes: string;
}
