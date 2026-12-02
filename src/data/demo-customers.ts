import type { CustomerDetails } from "@/types/booking";
const c = (n: number, letter: string): CustomerDetails => ({ name: `Demo Customer ${letter}`, phone: `0700 000 00${n}`, email: n % 2 ? `demo${n}@example.com` : "", notes: "" });
export const demoCustomers = ["A", "B", "C", "D", "E", "F", "G", "H"].map((l, i) => c(i + 1, l));
