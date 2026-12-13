
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, Mountain, X } from "lucide-react";

const navigation = [
  { label: "Stațiuni", href: "/statiuni", page: true },
  { label: "Condiții", href: "/#conditii", page: false },
  { label: "Hartă", href: "/#harta", page: false },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`site-header ${isScrolled ? "site-header--scrolled" : ""} ${
        menuOpen ? "site-header--menu-open" : ""
      }`}
    >
      <div className="header-inner">
        <Link className="brand" to="/" onClick={closeMenu}>
          <Mountain className="brand-icon" strokeWidth={1.7} />
          <span>SCHIRO</span>
        </Link>

        <nav className="desktop-navigation" aria-label="Navigare principală">
          {navigation.map((item) =>
            item.page ? (
              <Link key={item.href} to={item.href}>
                {item.label}
              </Link>
            ) : (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ),
          )}
        </nav>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Închide meniul" : "Deschide meniul"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-navigation" aria-label="Navigare mobilă">
          {navigation.map((item) =>
            item.page ? (
              <Link key={item.href} to={item.href} onClick={closeMenu}>
                {item.label}
                <ArrowUpRight size={17} />
              </Link>
            ) : (
              <a key={item.href} href={item.href} onClick={closeMenu}>
                {item.label}
                <ArrowUpRight size={17} />
              </a>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
