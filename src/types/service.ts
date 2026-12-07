export interface Service {
  id: string;
  name: string;
  description: string;
  price: number; // KES
  startingPrice: boolean; // true => shown as "From KSh X"
  durationMinutes: number;
  category?: string;
  image: string;
  published: boolean;
}
