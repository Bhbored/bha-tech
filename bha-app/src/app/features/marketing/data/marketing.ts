import type { Founder, Product, Service } from "../types/marketing";

export const products: readonly Product[] = [
  {
    id: "shabakat",
    name: "Shabakat",
    illustration: "/studio/links.webp",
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
];

export const services: readonly Service[] = [
  {
    id: "custom-systems",
    title: "Business systems",
    description:
      "Replace scattered spreadsheets with one system for approvals, operations, and reports. We map how the work moves between people before we design a screen.",
    inquiry: "Custom Business System",
  },
  {
    id: "saas",
    title: "SaaS products",
    description:
      "We build subscription products from the first working prototype to launch, including onboarding, account management, billing, and permissions.",
    inquiry: "SaaS Development",
  },
  {
    id: "web",
    title: "Web applications",
    description:
      "Give customers a self-service portal or put the numbers your team checks every morning in one responsive dashboard.",
    inquiry: "Web Application",
  },
  {
    id: "mobile",
    title: "Mobile apps",
    description:
      "Let customers book from their phones or give field teams a way to record a visit, capture details, and update the office on the spot.",
    inquiry: "Mobile Application",
  },
  {
    id: "integrations",
    title: "APIs and integrations",
    description:
      "Connect existing software to payment providers, accounting tools, and partner APIs so your team only has to enter each detail once.",
    inquiry: "API and System Integration",
  },
  {
    id: "ai",
    title: "AI and automation",
    description:
      "Extract details from documents, draft reports, and route requests to the right person. We build in review steps where your team needs control.",
    inquiry: "AI Integration",
  },
  {
    id: "support",
    title: "Ongoing support",
    description:
      "We monitor the software, fix problems, and use feedback from the people who rely on it to plan the next release.",
    inquiry: "Maintenance and Support",
  },
];

export const processSteps = [
  {
    title: "Discover",
    description:
      "Show us a day in the life of your team. We’ll map the work and find what slows it down.",
  },
  {
    title: "Plan",
    description:
      "Together we choose the first features, sketch the screens, and agree on a release plan.",
  },
  {
    title: "Build",
    description: "Try working versions as we build. Your feedback shapes each release.",
  },
  {
    title: "Improve",
    description: "After launch, we watch how the product performs and refine it with your team.",
  },
] as const;

export const founders: readonly Founder[] = [
  { name: "Bourhan", role: "Co-founder & developer", image: "/studio/b.webp" },
  { name: "Hamed", role: "Co-founder & developer", image: "/studio/h.webp" },
  { name: "Anwar", role: "Co-founder & developer", image: "/studio/a.webp" },
];
