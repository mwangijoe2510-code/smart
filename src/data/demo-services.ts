import type { Service } from "@/types/service";
import { IMAGES } from "./images";
export const demoServices: Service[] = [
  { id: "haircut", name: "Haircut", price: 500, startingPrice: false, durationMinutes: 45, image: IMAGES.haircut, published: true,
    description: "A precision cut shaped to your head, hair texture and style, finished with a clean line-up." },
  { id: "hair-dye", name: "Hair Dye", price: 1000, startingPrice: true, durationMinutes: 60, image: IMAGES.products, published: true,
    description: "Even, natural-looking dye to refresh your shade or cover grey. Final price depends on length and product." },
  { id: "beards", name: "Beards", price: 300, startingPrice: false, durationMinutes: 20, image: IMAGES.beard, published: true,
    description: "Beard trim and shaping with crisp edges to frame your face." },
  { id: "hair-colour", name: "Hair Colour", price: 2000, startingPrice: true, durationMinutes: 90, image: IMAGES.colour, published: true,
    description: "Bold or subtle colour work. We agree the look with you first; final price depends on the colour and coverage." },
  { id: "childrens-cut", name: "Children's Cut", price: 300, startingPrice: false, durationMinutes: 30, image: IMAGES.kids, published: true,
    description: "A patient, comfortable cut for young clients, neat and easy to maintain." },
];
