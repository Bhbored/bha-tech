import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "@/app/providers/useTheme";
import { Logo } from "@/app/shared/components/Logo";
import { navigation } from "../navigation";

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-nav-section]"),
    ).reverse();
    let previous = window.scrollY;
    let travel = 0;
    let frame = 0;
    const update = () => {
      const current = Math.max(0, window.scrollY);
      const delta = current - previous;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      setScrolled(current > 24);
      if (current < 80) setCompact(false);
      else if (Math.abs(travel) > 14) setCompact(travel > 0);
      previous = current;
      const active = sections.find(
        (section) => section.getBoundingClientRect().top <= (headerRef.current?.firstElementChild?.getBoundingClientRect().bottom ?? 0) + 28,
      );
      setActiveSection(active?.dataset.navSection ?? "home");
      frame = 0;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    if (!open) return;
    const content = document.querySelectorAll<HTMLElement>("main, footer");
    document.body.style.overflow = "hidden";
    content.forEach((element) => {
      element.inert = true;
    });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
      if (event.key === "Tab") {
        const controls = Array.from(
          headerRef.current?.querySelectorAll<HTMLElement>("a, button") ?? [],
        ).filter((element) => element.offsetParent !== null);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const resize = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width >= 1024) setOpen(false);
    });
    if (headerRef.current) resize.observe(headerRef.current);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      content.forEach((element) => {
        element.inert = false;
      });
      resize.disconnect();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const links = navigation.map(({ id, label }) => (
    <Link
      key={id}
      to={hrefFor(id)}
      data-nav-link={id}
      aria-current={isHome && activeSection === id ? "location" : undefined}
      className="nav-link"
    >
      {label}
    </Link>
  ));

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}${compact && !open ? " is-compact" : ""}${open ? " is-open" : ""}`}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }}
    >
      <nav className="site-nav container-shell" aria-label="Main navigation">
        <Logo />
        <div className="desktop-navigation">{links}</div>
        <div className="nav-actions">
          <button
            type="button"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            onClick={toggleTheme}
            className="theme-button icon-button"
          >
            {theme === "light" ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
          </button>
          <Link to={hrefFor("contact")} className="nav-project-link">
            Start a project <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="nav-menu-button icon-button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </nav>
      <nav
        id="mobile-menu"
        className="mobile-nav-panel"
        aria-label="Mobile navigation"
        inert={!open}
        aria-hidden={!open}
      >
        <div className="container-shell">
          {links}
          <Link to={hrefFor("contact")} className="button-primary">
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
