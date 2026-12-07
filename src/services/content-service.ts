import type { ContactMessage, GalleryImage, SiteSettings } from "@/types/content";
import type { Review } from "@/types/review";
import { remoteRepository } from "./repository";
export const galleryRepo = remoteRepository<GalleryImage>("/api/data/gallery", { resource: "gallery" });
export const reviewRepo = remoteRepository<Review>("/api/data/reviews", { resource: "reviews" });
export const messageRepo = remoteRepository<ContactMessage>("/api/data/messages", { resource: "messages" });
export const settingsRepo = remoteRepository<SiteSettings>("/api/data/settings", { resource: "settings" });
