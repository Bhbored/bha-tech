import { PageMeta } from "@/app/shared/components/PageMeta";
import { HeroSection } from "../sections/HeroSection";
import { AboutSection } from "../sections/AboutSection";
import { TeamSection } from "../sections/TeamSection";
import { ProductSection } from "../sections/ProductSection";
import { ServicesSection } from "../sections/ServicesSection";
import { ProcessSection } from "../sections/ProcessSection";
import { ContactSection } from "../sections/ContactSection";

export function HomePage() {
  return (
    <>
      <PageMeta
        title="BHA Tech — Software Development Company"
        description="BHA Tech is a software development company in Lebanon. We turn business problems and ideas into custom software and digital products."
      />
      <HeroSection />
      <ProductSection />
      <ServicesSection />
      <ProcessSection />
      <AboutSection />
      <TeamSection />
      <ContactSection />
    </>
  );
}
