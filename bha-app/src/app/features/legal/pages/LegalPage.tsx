import { PageMeta } from "@/app/shared/components/PageMeta";
import {
  contactEmail,
  contactEmailUrl,
  contactWhatsApp,
  contactWhatsAppUrl,
} from "@/app/features/marketing/data/contactChannels";

type LegalSection = readonly [heading: string, ...paragraphs: string[]];

type LegalPageProps = {
  title: string;
  description: string;
  sections: readonly LegalSection[];
  contactPrompt: string;
};

export function LegalPage({ title, description, sections, contactPrompt }: LegalPageProps) {
  return (
    <>
      <PageMeta title={`${title} | BHA Tech`} description={description} />
      <header data-scene="legal" className="legal-header">
        <div className="container-shell">
          <p className="section-kicker">Legal draft</p>
          <h1>{title}</h1>
          <p>{description}</p>
          <p className="legal-notice">Draft pending company and professional legal review.</p>
        </div>
      </header>
      <article className="container-shell legal-copy" aria-label={title}>
        {sections.map(([heading, ...paragraphs], index) => (
          <section key={heading}>
            <h2>{index + 1}. {heading}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <section>
          <h2>{sections.length + 1}. Contact information</h2>
          <p>
            {contactPrompt} Email <a href={contactEmailUrl}>{contactEmail}</a> or
            message <a href={contactWhatsAppUrl}>{contactWhatsApp} on WhatsApp</a>.
          </p>
        </section>
      </article>
    </>
  );
}
