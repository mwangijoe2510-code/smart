import { barbersCol, bookingsCol, galleryCol, messagesCol, reviewsCol, servicesCol, settingsCol } from "./data";
import type { Collection } from "./db";
import { HttpError } from "./http";

type Any = Collection<{ id: string }>;
export const RESOURCES: Record<string, { col: Any; public: boolean }> = {
  services: { col: servicesCol as unknown as Any, public: true },
  barbers: { col: barbersCol as unknown as Any, public: true },
  gallery: { col: galleryCol as unknown as Any, public: true },
  reviews: { col: reviewsCol as unknown as Any, public: true },
  settings: { col: settingsCol as unknown as Any, public: true },
  messages: { col: messagesCol as unknown as Any, public: false },
  bookings: { col: bookingsCol as unknown as Any, public: false },
};
export function resource(name: string) {
  const r = RESOURCES[name];
  if (!r) throw new HttpError(404, "Unknown resource.");
  return r;
}
