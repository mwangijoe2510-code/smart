import { demoBarbers } from "@/data/demo-barbers";
import { demoGallery } from "@/data/demo-gallery";
import { demoServices } from "@/data/demo-services";
import { defaultSettings } from "@/data/demo-settings";
import type { Barber } from "@/types/barber";
import type { Booking } from "@/types/booking";
import type { ContactMessage, GalleryImage, SiteSettings } from "@/types/content";
import type { Review } from "@/types/review";
import type { Service } from "@/types/service";
import { demoBookings, demoMessages, demoReviews as sampleReviews } from "@/data/demo-records";
import { nairobiToday } from "@/lib/time";
import { collection } from "./db";

// A fresh site starts with demo bookings, reviews and messages so it looks complete. Admin > Dashboard > Demo data removes or reloads them.
export const servicesCol = collection<Service>("services", () => demoServices);
export const barbersCol = collection<Barber>("barbers", () => demoBarbers);
export const galleryCol = collection<GalleryImage>("gallery", () => demoGallery);
export const reviewsCol = collection<Review>("reviews", () => sampleReviews(nairobiToday()));
export const settingsCol = collection<SiteSettings>("settings", () => [defaultSettings]);
export const messagesCol = collection<ContactMessage>("messages", () => demoMessages(nairobiToday()));
export const bookingsCol = collection<Booking>("bookings", () => demoBookings(nairobiToday()));
export const getSettings = async () => ({ ...defaultSettings, ...(await settingsCol.list())[0] });
