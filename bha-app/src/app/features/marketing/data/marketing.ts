import type { Service, TeamMember } from "../types/marketing";

export const services: readonly Service[] = [
  {
    id: "web",
    title: "Websites & Customer Portals",
    description:
      "A site your customers can find, understand and use. Take bookings, sell services and give clients an account of their own.",
    inquiry: "Web Application",
  },
  {
    id: "custom-systems",
    title: "Custom Business Software",
    description:
      "Replace the spreadsheets and disconnected tools. One system for customers, inventory, orders and the way your team works.",
    inquiry: "Custom Business System",
  },
  {
    id: "saas",
    title: "SaaS Product Development",
    description:
      "Turn your idea into a product people subscribe to, with sign-up, billing, accounts and permissions built in.",
    inquiry: "SaaS Development",
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    description:
      "Put your service in your customers' pockets, or give your team what they need away from the desk.",
    inquiry: "Mobile Application",
  },
  {
    id: "integrations",
    title: "APIs & System Integrations",
    description:
      "Connect your payments, accounting and everyday tools so data moves by itself and nobody types it twice.",
    inquiry: "API and System Integration",
  },
  {
    id: "ai",
    title: "AI & Workflow Automation",
    description:
      "Hand off the repetitive work, from reading documents to preparing reports, while your team keeps the final say.",
    inquiry: "AI Integration",
  },
  {
    id: "support",
    title: "Software Maintenance & Support",
    description:
      "Fixes, updates and improvements after launch, so your software stays secure and keeps up with your business.",
    inquiry: "Maintenance and Support",
  },
];

export const processSteps = [
  {
    title: "Discover",
    description:
      "We learn how your business runs, what is slowing it down and what a good result looks like.",
  },
  {
    title: "Plan",
    description:
      "You get a clear scope, priorities and milestones before we write any code.",
  },
  {
    title: "Build",
    description:
      "We build in stages and share working versions, so your feedback shapes the product early.",
  },
  {
    title: "Deliver",
    description:
      "We launch it, help your team settle in and keep improving it as your needs change.",
  },
] as const;

export const team: readonly TeamMember[] = [
  {
    name: "Bourhan",
    role: "Co-founder & developer",
    initialImage: "/studio/b.webp",
    portrait: "/photos/bourhan.png",
    framing: { transform: "scale(1.75)", transformOrigin: "53% 14%" },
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
    framing: { transform: "scale(1.12)", transformOrigin: "60% 20%" },
  },
];
