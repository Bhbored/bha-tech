import { LegalPage } from "./LegalPage";

const sections = [
  ["Scope and use of the website", "These draft terms cover the BHA Tech public website. You can use it to learn about the studio, browse services and product examples, and contact BHA Tech. Access to the internal finance portal and use of external products fall outside these website terms."],
  ["Acceptable use", "Use the website lawfully and respect the rights of other people. Do not interfere with site operation, bypass access controls, attempt unauthorized access, transmit malicious material, or use the contact channels for spam, impersonation, or unlawful content."],
  ["Intellectual property", "Website materials, including text, graphics, logos, and product names, may be protected by intellectual property rights. Viewing the site does not grant permission to reproduce, redistribute, modify, or use these materials beyond what applicable law permits. Contact BHA Tech if you need permission to use a specific item. Ownership and licensing details are pending confirmation."],
  ["Product and service information", "The site provides general information about services and examples of product ideas. Availability and features may change. Illustrative product concepts are identified as such. A description or example on the site does not establish a price, delivery date, or obligation to provide a product or service."],
  ["Project inquiries and agreements", "Sending an inquiry starts a conversation. It does not place an order or create a service agreement. If both parties decide to proceed, a separate agreement should set out the scope, fees, timing, deliverables, and any confidentiality or ownership terms."],
  ["External links", "The website links to external products and services, including Shabakat, WhatsApp, and LinkedIn. Those services operate under their own terms and privacy notices. Check the destination’s terms before providing information or registering for a service."],
  ["Website availability", "Pages, features, and links may change or be interrupted for updates, maintenance, or technical reasons. Online inquiry submission is currently unavailable. You can contact BHA Tech directly using the details below."],
  ["Limitations", "Use the site as a starting point for a discussion and confirm project details with BHA Tech before relying on them. Any proposed warranty or liability terms require professional review. This draft sets no additional liability exclusions and does not restrict mandatory rights."],
  ["Changes to these terms", "These terms are under review. Updates will appear on this page after approval. The effective date and any notice process will be confirmed before publication."],
  ["Governing law and jurisdiction", "The law that applies to use of the public website and the courts or other forum that may have jurisdiction are pending professional review. This draft makes no choice of law or forum."],
] as const;

export function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      description="Conditions for browsing the BHA Tech public website and using its contact channels."
      sections={sections}
      contactPrompt="For questions about these website terms, contact BHA Tech."
    />
  );
}
