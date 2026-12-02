export interface Service {
  id: string;
  name: string;
  description: string;
  price: number; // KES
  startingPrice: boolean; // true => shown as "From KSh X"
  durationMinutes: number;
  image: string;
  published: boolean;
}
