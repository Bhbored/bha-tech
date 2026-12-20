import type { Service, TeamMember } from "../types/marketing";

export const services: readonly Service[] = [
  {
    id: "web",
    title: "Websites and customer portals",
    description:
      "Make it easier for customers to send an inquiry, book an appointment, or manage their account online.",
    inquiry: "Web Application",
  },
  {
    id: "custom-systems",
    title: "Business software",
    description:
      "Track orders and stock, manage customer records, or see the numbers your team checks every day. We map how your team works before proposing a custom system.",
    inquiry: "Custom Business System",
  },
  {
    id: "saas",
    title: "SaaS products",
    description:
      "Build a subscription product with customer onboarding, account management, billing, and permissions.",
    inquiry: "SaaS Development",
  },
  {
    id: "mobile",
    title: "Mobile apps",
    description:
      "Let customers book from their phones or give field teams a way to record a visit and update the office on the spot.",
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
      "Extract details from documents, draft reports, and route requests to the right person. Build in review steps where your team needs control.",
    inquiry: "AI Integration",
  },
  {
    id: "support",
    title: "Ongoing software care",
    description:
      "Keep your software working as your business changes. We agree which fixes, updates, and improvements to handle after launch.",
    inquiry: "Maintenance and Support",
  },
];

export const processSteps = [
  {
    title: "Discover",
    description:
      "Walk us through how your team handles the work today. We'll identify the tasks that cost you time.",
  },
  {
    title: "Plan",
    description:
      "We propose what to build first and agree on what the project will cover before development starts.",
  },
  {
    title: "Build",
    description:
      "Try working versions with your team. We test the workflows and fix issues before launch.",
  },
  {
    title: "Launch and support",
    description: "We launch the software and handle the updates and fixes we agreed to cover.",
  },
] as const;

export const team: readonly TeamMember[] = [
  {
    name: "Bourhan",
    role: "Co-founder & developer",
    initialImage: "/studio/b.webp",
    portrait: "/photos/bourhan.png",
  },
  {
    name: "Abdallah",
    role: "Co-founder & developer",
    initialImage: "/studio/a.webp",
    portrait: "/photos/abdallah.png",
  },
  {
    name: "Anwar",
    role: "Co-founder & developer",
    initialImage: "/studio/a.webp",
    portrait: "/photos/anwar.jpeg",
  },
];
