export type Product = {
  id: string;
  name: string;
  illustration: string;
  category: string;
  description: string;
  status: "available" | "in-development";
  features: readonly string[];
  websiteUrl?: string;
};

export type Service = {
  id: string;
  title: string;
  description: string;
  inquiry: string;
};

export type Founder = {
  name: string;
  role: string;
  image: string;
};
