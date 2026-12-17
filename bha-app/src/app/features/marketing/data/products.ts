import type { Product } from "../types/marketing";

export const products: readonly Product[] = [
  {
    id: "shabakat",
    name: "Shabakat",
    category: "Business management platform",
    description:
      "Run daily operations, manage team access, and see how the business is doing in one cloud platform. Add new modules as your team grows.",
    status: "available",
    features: [
      "Business management",
      "Daily operations",
      "Cloud access",
      "Reports and insights",
      "Modular tools",
      "User roles and access",
    ],
    websiteUrl: "https://shabakatlb.com",
  },
  {
    id: "shiftline",
    name: "Shiftline",
    category: "Team scheduling",
    description:
      "Plan weekly shifts, handle swaps and see which locations need coverage before publishing the schedule.",
    status: "concept",
    features: ["Shift calendar", "Time off requests", "Coverage alerts"],
  },
  {
    id: "parcelway",
    name: "Parcelway",
    category: "Delivery tracking",
    description:
      "Assign deliveries to drivers and give customers a tracking link that updates as each order moves.",
    status: "concept",
    features: ["Driver assignments", "Live order status", "Proof of delivery"],
  },
];
