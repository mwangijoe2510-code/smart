export const GALLERY_CATEGORIES = ["Haircuts", "Fades", "Beard Grooming", "Hair Colouring", "Children's Cuts", "Shop Interior"] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];
export interface GalleryImage { id: string; title: string; category: GalleryCategory; image: string; published: boolean }
export interface ContactMessage { id: string; name: string; phone: string; email: string; message: string; createdAt: string }
export interface SiteSettings {
  id: "site";
  businessName: string; description: string; phone: string; email: string; location: string;
  openingHours: string; instagram: string; facebook: string; tiktok: string; whatsapp: string; logo: string;
  story: string; // "Our story" shown on Home and About; blank line = new paragraph
}
