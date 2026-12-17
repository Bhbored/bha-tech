import { PageMeta } from "@/app/shared/components/PageMeta";
import { HeroSection } from "../sections/HeroSection";
import { AboutSection } from "../sections/AboutSection";
import { ProductSection } from "../sections/ProductSection";
import { ServicesSection } from "../sections/ServicesSection";
import { ProcessSection } from "../sections/ProcessSection";
import { ContactSection } from "../sections/ContactSection";

export function HomePage() {
  return (
    <>
      <PageMeta
        title="BHA Tech | Software development studio in Lebanon"
        description="BHA Tech is an independent software studio in Lebanon building custom business systems, SaaS platforms, and mobile apps."
      />
      <HeroSection />
      <AboutSection />
      <ProductSection />
      <ServicesSection />
      <ProcessSection />
      <ContactSection />
    </>
  );
}
