import type { Review } from "@/types/review";
export const demoReviews: Review[] = [1, 2, 3].map((n) => ({
  id: `review-${n}`, author: `Placeholder Customer ${n}`, rating: 5, published: true, isDemo: true, createdAt: "2026-01-01",
  text: "Placeholder review. A genuine customer's words will appear here once the shop collects real feedback.",
}));
