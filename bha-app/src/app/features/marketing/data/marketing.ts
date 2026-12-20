import type { Service, TeamMember } from "../types/marketing";

export const services: readonly Service[] = [
  {
    id: "web",
    title: "Websites & Customer Portals",
    description:
      "Build a stronger digital presence with websites and customer portals that make it easier for people to discover your business, access your services, book appointments and manage their accounts online.",
    inquiry: "Web Application",
  },
  {
    id: "custom-systems",
    title: "Custom Business Software",
    description:
      "Replace fragmented tools and manual processes with software built around how your business operates. Manage customers, inventory, orders and daily operations through a system tailored to your workflow.",
    inquiry: "Custom Business System",
  },
  {
    id: "saas",
    title: "SaaS Product Development",
    description:
      "Turn your software idea into a subscription-based product. We develop SaaS platforms with customer onboarding, account management, billing and permissions, designed to evolve alongside your business.",
    inquiry: "SaaS Development",
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    description:
      "Bring your services and operations closer to the people who use them. We build mobile applications that simplify customer interactions, support teams on the move and extend your business beyond the desktop.",
    inquiry: "Mobile Application",
  },
  {
    id: "integrations",
    title: "APIs & System Integrations",
    description:
      "Connect your software, payment providers, accounting tools and external platforms. Reduce duplicate work, keep information synchronized and make your systems work together.",
    inquiry: "API and System Integration",
  },
  {
    id: "ai",
    title: "AI & Workflow Automation",
    description:
      "Reduce repetitive work through intelligent automation. From document processing and report generation to automated workflows, we build solutions that save time while keeping your team in control.",
    inquiry: "AI Integration",
  },
  {
    id: "support",
    title: "Software Maintenance & Support",
    description:
      "Keep your software reliable, secure and relevant beyond launch. We provide ongoing maintenance, bug fixes, updates and agreed improvements as your business and its requirements evolve.",
    inquiry: "Maintenance and Support",
  },
];

export const processSteps = [
  {
    title: "Discover",
    description:
      "We start by understanding your business, goals and challenges. Together, we identify what the software needs to solve and what success looks like.",
  },
  {
    title: "Plan",
    description:
      "We turn your requirements into a clear development plan, defining the solution, project scope, priorities and milestones before development begins.",
  },
  {
    title: "Build",
    description:
      "We design, develop and test your software in stages, sharing working versions and incorporating your feedback throughout development.",
  },
  {
    title: "Deliver",
    description:
      "We prepare your software for launch, support the transition into everyday use and provide agreed maintenance and improvements as your needs evolve.",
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
