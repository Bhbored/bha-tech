import { ArrowUp, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { BrandMark } from "@/app/shared/components/Logo";
import {
  contactEmail,
  contactEmailUrl,
  contactWhatsApp,
  contactWhatsAppUrl,
} from "@/app/features/marketing/data/contactChannels";
import { navigation } from "../navigation";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-shell">
        <div className="footer-top">
          <section aria-labelledby="footer-company">
            <h2 className="section-kicker" id="footer-company">BHA Tech</h2>
            <p className="footer-description">We build reliable software for businesses and founders, turning ideas and business challenges into practical digital solutions.</p>
            <p className="footer-location">Based in Lebanon.</p>
          </section>
          <section aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="section-kicker">Explore</h2>
            <nav aria-label="Explore BHA Tech">
              {navigation.slice(1).map(({ id, label }) => (
                <Link key={id} to={`/#${id}`}>
                  {label}
                </Link>
              ))}
            </nav>
          </section>
          <section aria-labelledby="footer-connect">
            <h2 id="footer-connect" className="section-kicker">Connect</h2>
            <ul className="footer-connect">
              <li>
                <a href={contactEmailUrl}>
                  <span className="footer-connect-title"><Mail size={19} aria-hidden="true" /><strong>Email</strong></span>
                  <span className="footer-connect-detail">{contactEmail}</span>
                </a>
              </li>
              <li>
                <a href={contactWhatsAppUrl}>
                  <span className="footer-connect-title"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 16.8 3.6 21l4.5-1.2a9 9 0 1 0-3.1-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                    <path d="M8.6 7.2c-.8 0-1.5.8-1.5 2 0 2.6 3.8 6.5 6.6 7.1 1.4.3 2.7-.3 3-1.3l.2-.9-2.8-1.4-1 1c-1.3-.5-2.6-1.7-3.2-3l.8-.9-1.2-2.5Z" fill="currentColor" />
                  </svg><strong>WhatsApp</strong></span>
                  <span className="footer-connect-detail">{contactWhatsApp}</span>
                </a>
              </li>
              <li>
                <a href="https://www.linkedin.com/company/bhasolution">
                  <span className="footer-connect-title"><Linkedin size={19} aria-hidden="true" /><strong>LinkedIn</strong></span>
                  <span className="footer-connect-detail">@bhasolution</span>
                </a>
              </li>
            </ul>
          </section>
        </div>
        <div className="footer-wordmark" aria-hidden="true">
          <BrandMark />
          <svg viewBox="0 0 2360 575" fill="currentColor">
            <path d="M0 0h535v108H322v467H213V108H0Z" />
            <path d="M609 0h514v108H719v123h366v102H719v134h404v108H609Z" />
            <path d="M1737 0v108h-253a180 180 0 0 0 0 359h253v108h-253a287.5 287.5 0 0 1 0-575Z" />
            <path d="M1813 0h110v226h327V0h110v575h-110V325h-327v250h-110Z" />
          </svg>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} BHA Tech</p>
          <nav aria-label="Footer navigation">
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms of use</Link>
          </nav>
          <Link className="footer-back-top" to="/#home" aria-label="Return to the top">
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
