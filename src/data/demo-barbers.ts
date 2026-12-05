import type { Barber } from "@/types/barber";
const base = { image: "", available: true, timeOff: [], active: true, isSample: true, experience: "Experience to be confirmed" };
export const demoBarbers: Barber[] = [
  { ...base, id: "barber-a", name: "Sample Barber A", bio: "Sample profile. The barber's real biography goes here.", specialties: ["Fades", "Line-ups", "Beard shaping"], serviceIds: ["haircut", "beards", "childrens-cut", "hair-dye"], workingDays: [1, 2, 3, 4, 5, 6], hours: { start: "08:00", end: "20:00" } },
  { ...base, id: "barber-b", name: "Sample Barber B", bio: "Sample profile. The barber's real biography goes here.", specialties: ["Hair colour", "Hair dye", "Styling"], serviceIds: ["haircut", "hair-dye", "hair-colour", "beards"], workingDays: [1, 2, 3, 4, 5, 6], hours: { start: "08:00", end: "20:00" } },
  { ...base, id: "barber-c", name: "Sample Barber C", bio: "Sample profile. The barber's real biography goes here.", specialties: ["Children's cuts", "Classic cuts"], serviceIds: ["haircut", "childrens-cut", "beards"], workingDays: [1, 2, 3, 4, 5, 6], hours: { start: "08:00", end: "20:00" } },
];
