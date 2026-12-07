import type { GalleryCategory, GalleryImage } from "@/types/content";
import { IMAGES } from "./images";
const g = (id: number, title: string, category: GalleryCategory, image: string): GalleryImage => ({ id: `g${id}`, title, category, image, published: true });
export const demoGallery: GalleryImage[] = [
  g(1, "Scissor work", "Haircuts", IMAGES.scissors), g(2, "Skin fade session", "Fades", IMAGES.fade),
  g(3, "Beard trim", "Beard Grooming", IMAGES.beard), g(4, "The Smart B look", "Shop Interior", IMAGES.hero),
  g(5, "Colour statement", "Hair Colouring", IMAGES.colour), g(6, "Young client", "Children's Cuts", IMAGES.kids),
  g(7, "Straight razor detail", "Beard Grooming", IMAGES.razor), g(8, "Blow-dry finish", "Haircuts", IMAGES.haircut),
  g(9, "In the chair", "Fades", IMAGES.fade2), g(10, "The stations", "Shop Interior", IMAGES.interior),
  g(11, "The chairs", "Shop Interior", IMAGES.chairs),
  g(14, "Lounge", "Shop Interior", IMAGES.lounge), g(15, "Wash stations", "Shop Interior", IMAGES.wash), g(16, "Portrait wall", "Shop Interior", IMAGES.portraits), g(17, "The shop floor", "Shop Interior", IMAGES.floor),
  g(13, "Wall art", "Shop Interior", IMAGES.interiorDim), g(12, "Texturing trim", "Haircuts", IMAGES.thinning),
];
