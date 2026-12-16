import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { BrandMark } from "@/app/shared/components/Logo";
import { navigation } from "../navigation";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-shell">
        <div className="footer-top">
          <nav aria-label="Explore BHA Tech">
            {navigation.slice(1).map(({ id, label }) => (
              <Link key={id} to={`/#${id}`}>
                {label}
              </Link>
            ))}
            <a href="https://shabakatlb.com" target="_blank" rel="noopener noreferrer">
              Shabakat <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </nav>
          <Link className="footer-back-top" to="/#home" aria-label="Return to the top">
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </Link>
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
        </div>
      </div>
    </footer>
  );
}
