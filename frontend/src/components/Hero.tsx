import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Mountain,
  Search,
  X,
} from "lucide-react";
import { destinations } from "../data/destinations";

export default function Hero() {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const normalizedQuery = query.trim().toLocaleLowerCase("ro");

  const results = destinations.filter((destination) =>
    [destination.name, destination.county, destination.mountain].some(
      (value) => value.toLocaleLowerCase("ro").includes(normalizedQuery),
    ),
  );

  const selectDestination = (slug: string) => {
    setQuery("");
    setSearchOpen(false);

    document.getElementById(`resort-${slug}`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (results.length > 0) {
      selectDestination(results[0].slug);
    } else {
      setSearchOpen(true);
    }
  };

  return (
    <section className="hero" id="home">
      <div className="hero-content page-container">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span className="eyebrow-marker" />
            ROMÂNIA <span className="eyebrow-divider">/</span> SEZONUL DE IARNĂ
          </p>

          <h1>
            YOUR WINTER
            <span>STARTS HERE.</span>
          </h1>

          <p className="hero-description">
            Descoperă stațiunile de schi din România. Verifică pârtiile,
            instalațiile și condițiile înainte să pornești la drum.
          </p>

          <div className="hero-search-wrapper">
            <form className="hero-search" onSubmit={handleSubmit}>
              <Search size={20} strokeWidth={1.7} />

              <input
                type="search"
                placeholder="Caută o stațiune de schi..."
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchOpen(false);
                }}
                aria-label="Caută o stațiune de schi"
                aria-expanded={searchOpen && query.trim().length > 0}
              />

              {query && (
                <button
                  className="hero-search-clear"
                  type="button"
                  aria-label="Șterge căutarea"
                  onClick={() => {
                    setQuery("");
                    setSearchOpen(false);
                  }}
                >
                  <X size={17} />
                </button>
              )}

              <button className="hero-search-submit" type="submit">
                CAUTĂ
                <ArrowRight size={17} />
              </button>
            </form>

            {searchOpen && query.trim().length > 0 && (
              <div className="hero-search-results">
                {results.length > 0 ? (
                  results.map((destination) => (
                    <button
                      type="button"
                      className="hero-search-result"
                      key={destination.slug}
                      onClick={() => selectDestination(destination.slug)}
                    >
                      <span className="search-result-icon">
                        <Mountain size={18} />
                      </span>

                      <span className="search-result-text">
                        <strong>{destination.name}</strong>
                        <small>JUDEȚUL {destination.county}</small>
                      </span>

                      <ArrowUpRight size={17} />
                    </button>
                  ))
                ) : (
                  <div className="hero-search-empty">
                    Nu am găsit nicio stațiune pentru „{query}”.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="hero-actions">
            <a className="button button-primary" href="#destinatii">
              Explorează stațiunile
              <ArrowRight size={18} />
            </a>

            <a className="button button-secondary" href="#conditii">
              <Camera size={17} />
              Vezi condițiile
            </a>
          </div>
        </div>

        <div className="hero-bottom">
          <div className="hero-bottom-copy">
            <span>01 / DESCOPERĂ</span>
            <p>Stațiuni. Condiții. Trasee.</p>
          </div>

          <a className="scroll-link" href="#destinatii">
            Descoperă SCHIRO
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}