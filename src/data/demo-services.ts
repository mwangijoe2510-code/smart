import type { Service } from "@/types/service";
import { IMAGES } from "./images";
/** Prices from the shop's price list. Durations are estimates: confirm with the shop and edit in Admin > Services. */
const s = (id: string, name: string, category: string, price: number, durationMinutes: number, image: string, description: string): Service => ({ id, name, category, price, startingPrice: false, durationMinutes, image, description, published: true });
export const demoServices: Service[] = [
  s("gents-clean-shave", "Gentlemen Clean Shave Haircut", "Barbers", 300, 30, IMAGES.haircut, "Classic, neat cut for a clean and fresh look."),
  s("gents-faded", "Gentlemen Stylish Faded Haircut", "Barbers", 500, 45, IMAGES.fade, "Modern fades tailored to your style."),
  s("ladies-haircut", "Ladies Haircut", "Ladies", 500, 45, IMAGES.haircut, "Clean, stylish cut to enhance your look."),
  s("kids-clean-shave", "Kids Clean Shave Haircut (1–10 years)", "Kids", 300, 20, IMAGES.kids, "Simple, neat haircut for kids."),
  s("kids-faded", "Kids Stylish Faded Haircut (1–10 years)", "Kids", 500, 30, IMAGES.kids, "Trendy fades designed for kids."),
  s("gents-dye-1st", "Gentlemen Black Hair Dye – 1st Class (plus haircut)", "Colour", 1500, 75, IMAGES.colour, "Premium black dye with a fresh haircut."),
  s("gents-dye-2nd", "Gentlemen Black Hair Dye – 2nd Class (plus haircut)", "Colour", 1000, 60, IMAGES.colour, "Standard black dye with haircut."),
  s("ladies-transformation", "Ladies Stylish Haircut + Texturiser + Black Dye + Shave", "Ladies", 1500, 120, IMAGES.colour, "Complete hair transformation package."),
  s("ladies-colour", "Ladies Hair Colour (plus haircut)", "Colour", 2000, 90, IMAGES.colour, "Professional colouring with a stylish cut."),
  s("kids-styles", "Kids Hairstyles & Smart Detailed Lines", "Kids", 1000, 45, IMAGES.kids, "Creative styling with sharp, clean details."),
  s("beard-grooming", "Beard Grooming", "Barbers", 300, 20, IMAGES.beard, "Neat shaping and clean finish."),
  s("hair-highlight", "Hair Highlight", "Colour", 1000, 90, IMAGES.colour, "Highlights to lift and add dimension."),
  s("pedicure", "Full Pedicure", "Beauty", 700, 45, IMAGES.products, "Full pedicure care for clean, neat feet."),
  s("manicure", "Manicure", "Beauty", 500, 30, IMAGES.products, "Neat, clean hands and nails."),
  s("facial", "Facial", "Beauty", 1500, 45, IMAGES.products, "Deep-cleansing facial treatment."),
  s("face-scrub", "Face Scrub", "Beauty", 500, 20, IMAGES.products, "Exfoliating scrub for fresher skin."),
  s("face-wash", "Face Wash", "Beauty", 200, 10, IMAGES.products, "Quick, refreshing face wash."),
  s("waxing", "Waxing", "Beauty", 300, 20, IMAGES.products, "Smooth, tidy waxing."),
  s("dreadlocks-install", "Dreadlocks Installation", "Locs", 4500, 240, IMAGES.scissors, "Full dreadlocks installation."),
  s("dreadlocks-retouch", "Dreadlocks Retouch", "Locs", 800, 60, IMAGES.scissors, "Retouch to keep your locs neat."),
  s("shampooing", "Shampooing", "Hair care", 200, 15, IMAGES.wash, "A proper wash and rinse."),
  s("caucasian-kids", "Caucasian Haircut for Kids", "Kids", 1000, 30, IMAGES.kids, "Haircut for fine, straight kids’ hair."),
  s("caucasian-adult", "Caucasian Haircut for Adults", "Barbers", 500, 40, IMAGES.haircut, "Haircut for fine, straight adult hair."),
];
