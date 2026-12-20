import { ArrowDown, ArrowUpRight, Box, Pause, Play } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CoreArtwork } from "../components/core/CoreArtwork";
import { CoreViewer } from "../components/core/CoreViewer";

export function HeroSection() {
  const [paused, setPaused] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);

  return (
    <section id="home" data-nav-section="home" tabIndex={-1} className="hero-section">
      <div className="container-shell hero-container">
        <div className="hero-composition">
          <div className="hero-copy">
            <p className="section-kicker">Software development studio</p>
            <h1>
              <span className="hero-line">
                <span>We turn business</span>
              </span>{" "}
              <span className="hero-line">
                <span>problems into</span>
              </span>{" "}
              <span className="hero-line">
                <span>software.</span>
              </span>
            </h1>
            <p className="hero-description">
              From everyday operations to ambitious digital products, we design and develop software around real business needs.
            </p>
            <div className="hero-actions">
              <Link to="/#contact" className="button-primary">
                Start a project <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
              <Link to="/#services" className="button-outline">
                Explore our services <ArrowDown size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <CoreArtwork paused={paused || viewerOpen} />
        </div>
        <div className="hero-bottom">
          <Link to="/#products" className="scroll-cue mono-label">
            <span>
              <ArrowDown size={15} aria-hidden="true" />
            </span>
            Scroll to explore
          </Link>
          <div className="art-controls">
            <button
              type="button"
              className="open-viewer mono-label"
              onClick={() => setViewerOpen(true)}
              aria-expanded={viewerOpen}
            >
              <Box size={17} strokeWidth={1.6} aria-hidden="true" />
              View in 3D
            </button>
            <button
              type="button"
              className="motion-toggle icon-button"
              aria-label={paused ? "Play motion" : "Pause motion"}
              title={paused ? "Play motion" : "Pause motion"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
      {viewerOpen && <CoreViewer onClose={() => setViewerOpen(false)} />}
    </section>
  );
}
