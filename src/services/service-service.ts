import { demoServices } from "@/data/demo-services";
import type { Service } from "@/types/service";
import { localRepository } from "./repository";
export const serviceRepo = localRepository<Service>("services", () => demoServices);
