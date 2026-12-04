import type { Service } from "@/types/service";
import { remoteRepository } from "./repository";
export const serviceRepo = remoteRepository<Service>("/api/data/services", { resource: "services" });
