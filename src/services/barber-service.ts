import { demoBarbers } from "@/data/demo-barbers";
import type { Barber } from "@/types/barber";
import { localRepository } from "./repository";
export const barberRepo = localRepository<Barber>("barbers", () => demoBarbers);
