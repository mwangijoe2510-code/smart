import { DEFAULT_SHOP_HOURS } from "@/lib/shop-hours";
import type { SiteSettings } from "@/types/content";
export const defaultSettings: SiteSettings = {
  id: "site", businessName: "SMART B HAIR CLINIC",
  description: "Professional grooming, precision cuts, and exceptional style. Experience a better standard of barbering at SMART B HAIR CLINIC.",
  location: "E.T Centre, 2nd Floor, Room S09, Ronald Ngala Street, Eldoret City, Kenya",
  phone: "0791 735 003", email: "", openingHours: "",
  instagram: "", facebook: "", tiktok: "", whatsapp: "", logo: "",
  googleProfile: "", googleReview: "", shopHours: DEFAULT_SHOP_HOURS,
  story: [
    "SMART B HAIR CLINIC is a barbershop built around one simple idea: a haircut should leave you feeling sharper than when you walked in.",
    "Come up to the second floor of E.T Centre on Ronald Ngala Street and you will find leather chairs, bright mirrors and barbers who take their time. Every visit starts with listening: how you wear your hair, what you do, and what you want it to say about you.",
    "From a quick tidy and a clean beard line to a full colour change, and cuts for the youngest in the family, the work is done with the same care and the same clear prices, shown before you book.",
    "Our name is our aim: smart cuts, smart service, and a smarter, simpler way to get your next appointment.",
  ].join("\n\n"),
};
