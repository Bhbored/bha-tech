export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  status: "available" | "concept";
  features: readonly string[];
  websiteUrl?: string;
}

export type Service = {
  id: string;
  title: string;
  description: string;
  inquiry: string;
};

export type TeamMember = {
  name: string;
  role: string;
  initialImage: string;
  portrait: string;
  framing?: { transform: string; transformOrigin: string };
};
