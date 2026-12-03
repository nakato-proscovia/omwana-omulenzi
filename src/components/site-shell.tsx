import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";

const navigation = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Learn", to: "/learn" },
  { label: "Stories", to: "/stories" },
  { label: "For Communities", to: "/communities" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <div className={`header-inner${pathname === "/" ? " home-header-inner" : ""}`}>
        {pathname !== "/" && (
          <Link to="/" className="brand" aria-label="OMWANA OMULENZI home">
            <img src="/logo.png" alt="OMWANA OMULENZI shield logo" />
            <span className="brand-wordmark">
              <strong>OMWANA</strong>
              <strong>OMULENZI</strong>
              <small>Education · Awareness · Uganda</small>
            </span>
          </Link>
        )}
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => {
            const active =
              pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`));
            return (
              <Link
                className={`nav-link${active ? " active" : ""}`}
                to={item.to}
                key={item.to}
                aria-current={pathname === item.to ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Button asChild variant="help" className="header-help">
            <Link to="/help">
              <Heart size={14} />
              Need Help?
              <ArrowUpRight size={14} />
            </Link>
          </Button>
        </nav>
        <Button
          ref={trigger}
          className="mobile-trigger"
          variant="ghost"
          size="icon"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav id="mobile-navigation" className="mobile-menu" aria-label="Mobile navigation">
          {navigation.map((item) => (
            <Link
              to={item.to}
              key={item.to}
              aria-current={pathname === item.to ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Button asChild variant="help">
            <Link to="/help" onClick={() => setOpen(false)}>
              Need Help?
              <ArrowUpRight />
            </Link>
          </Button>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-grid">
          <div className="footer-brand-block">
            <Link to="/" aria-label="OMWANA OMULENZI home">
              <img className="footer-logo" src="/logo.png" alt="OMWANA OMULENZI shield logo" />
            </Link>
            <p className="footer-description footer-promise">Every Boy Deserves a Voice.</p>
            <p className="footer-description">
              An educational awareness initiative for boys and young men aged 18–25 in Uganda.
            </p>
          </div>
          <div>
            <h3>The initiative</h3>
            <nav className="footer-links" aria-label="Footer initiative links">
              <Link to="/">Home</Link>
              <Link to="/about">About the project</Link>
              <Link to="/communities">For Communities</Link>
            </nav>
          </div>
          <div>
            <h3>Explore &amp; learn</h3>
            <nav className="footer-links" aria-label="Footer resources">
              <Link to="/learn">Learning resources</Link>
              <Link to="/stories">Our fictional stories</Link>
              <Link to="/learn/$slug" params={{ slug: "safe-peer-support" }}>
                Supporting a friend
              </Link>
            </nav>
          </div>
          <div>
            <h3>You deserve support</h3>
            <nav className="footer-links" aria-label="Footer help">
              <Link to="/help">Need Help? ↗</Link>
              <a href="tel:116">Sauti Child Helpline: 116</a>
              <a
                href="https://mglsd.go.ug/uganda-child-helpline-116-2/"
                target="_blank"
                rel="noreferrer"
              >
                Official helpline information ↗
              </a>
            </nav>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} OMWANA OMULENZI. All rights reserved.</span>
          <span>
            Education &amp; awareness. Not an emergency-response or counselling service.
            <br />
            Research acknowledgement: Uganda Violence Against Children Survey, published 2018.
          </span>
        </div>
      </div>
    </footer>
  );
}
