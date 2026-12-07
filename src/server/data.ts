import { demoBarbers } from "@/data/demo-barbers";
import { demoGallery } from "@/data/demo-gallery";
import { demoReviews } from "@/data/demo-reviews";
import { demoServices } from "@/data/demo-services";
import { defaultSettings } from "@/data/demo-settings";
import type { Barber } from "@/types/barber";
import type { Booking } from "@/types/booking";
import type { ContactMessage, GalleryImage, SiteSettings } from "@/types/content";
import type { Review } from "@/types/review";
import type { Service } from "@/types/service";
import { collection } from "./db";

// Starting content only. There are no pretend bookings or customers.
export const servicesCol = collection<Service>("services", () => demoServices);
export const barbersCol = collection<Barber>("barbers", () => demoBarbers);
export const galleryCol = collection<GalleryImage>("gallery", () => demoGallery);
export const reviewsCol = collection<Review>("reviews", () => demoReviews);
export const settingsCol = collection<SiteSettings>("settings", () => [defaultSettings]);
export const messagesCol = collection<ContactMessage>("messages", () => []);
export const bookingsCol = collection<Booking>("bookings", () => []);
export const getSettings = async () => ({ ...defaultSettings, ...(await settingsCol.list())[0] });
