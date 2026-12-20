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
        title="BHA Tech | Software for growing businesses"
        description="BHA Tech builds custom websites, customer portals, and business software for growing businesses. Based in Lebanon."
      />
      <HeroSection />
      <ProductSection />
      <ServicesSection />
      <ProcessSection />
      <AboutSection />
      <ContactSection />
    </>
  );
}
