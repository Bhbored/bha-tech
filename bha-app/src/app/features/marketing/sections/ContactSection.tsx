import { ArrowUpRight, Mail } from "lucide-react";
import { ContactForm } from "../components/ContactForm";
import {
  contactEmail,
  contactEmailUrl,
  contactWhatsApp,
  contactWhatsAppUrl,
} from "../data/contactChannels";

export function ContactSection() {
  return (
    <section
      id="contact"
      data-nav-section="contact"
      aria-labelledby="contact-heading"
      tabIndex={-1}
      className="contact-section section-space"
    >
      <div className="container-shell contact-layout">
        <div className="contact-intro">
          <p className="section-kicker">Contact us</p>
          <h2 id="contact-heading" className="display-heading">
            Let's build <span>together.</span>
          </h2>
          <p className="section-description">
            Have a project in mind, a business challenge to solve, or an idea you want to explore?
            Tell us what you need, and we'll work with you to find the right solution.
          </p>
          <ul className="contact-channels" role="list">
            <li>
              <a href={contactEmailUrl}>
                <Mail size={25} aria-hidden="true" />
                <span>
                  <strong>Email us</strong>
                  <span className="contact-channel-detail">{contactEmail}</span>
                </span>
                <ArrowUpRight className="contact-channel-arrow" size={17} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={contactWhatsAppUrl}>
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 16.8 3.6 21l4.5-1.2a9 9 0 1 0-3.1-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M8.6 7.2c-.8 0-1.5.8-1.5 2 0 2.6 3.8 6.5 6.6 7.1 1.4.3 2.7-.3 3-1.3l.2-.9-2.8-1.4-1 1c-1.3-.5-2.6-1.7-3.2-3l.8-.9-1.2-2.5Z" fill="currentColor" />
                </svg>
                <span>
                  <strong>Chat on WhatsApp</strong>
                  <span className="contact-channel-detail">{contactWhatsApp}</span>
                </span>
                <ArrowUpRight className="contact-channel-arrow" size={17} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
