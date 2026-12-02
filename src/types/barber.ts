export interface WorkingHours { start: string; end: string } // "HH:mm", Africa/Nairobi
export interface Barber {
  id: string;
  name: string;
  bio: string;
  specialties: string[];
  serviceIds: string[];
  experience: string;
  image: string; // "" => monogram placeholder
  workingDays: number[]; // 0 = Sunday
  hours: WorkingHours;
  available: boolean; // accepting bookings
  timeOff: string[]; // "YYYY-MM-DD"
  active: boolean; // visible on website
  featured?: boolean; // shown in the home page "Featured barbers" (default: yes)
  isSample: boolean;
}
