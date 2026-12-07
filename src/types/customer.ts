import type { Booking } from "./booking";
export interface Customer {
  key: string; // normalised phone
  name: string;
  phone: string;
  email: string;
  history: Booking[];
  totalVisits: number; // completed appointments
  totalSpent: number;
  lastDate: string;
}
