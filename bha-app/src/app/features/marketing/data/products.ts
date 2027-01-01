import type { Product } from "../types/marketing";

export const products: readonly Product[] = [
  {
    id: "shabakat",
    name: "Shabakat",
    category: "Electricity billing & customer management",
    description:
      "Manage subscribers, generate electricity bills, record payments, and track expenses in one platform built for local electricity providers and network operators.",
    status: "available",
    features: [
      "Subscriber management",
      "Electricity billing",
      "Payments & invoices",
      "Expense tracking",
      "Pricing & billing plans",
      "Dashboard & reports",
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
