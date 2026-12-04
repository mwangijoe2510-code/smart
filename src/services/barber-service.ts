import type { Barber } from "@/types/barber";
import { remoteRepository } from "./repository";
export const barberRepo = remoteRepository<Barber>("/api/data/barbers", { resource: "barbers" });
