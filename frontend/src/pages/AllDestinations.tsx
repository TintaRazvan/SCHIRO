
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Search,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import { destinations } from "../data/destinations";
import "../styles/catalog.css";

interface ResortFromAPI {
  id: number;
  name: string;
  county: string;
  latitude: number | null;
  longitude: number | null;
}

interface CatalogDestination extends ResortFromAPI {
  slug?: string;
  number: string;
  type: string;
  mountain: string;
  region: string;
  featured: boolean;
}

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[–—]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export default function AllDestinations() {
  const [resorts, setResorts] = useState<CatalogDestination[]>([]);
  const [search, setSearch] = useState("");
  const [county, setCounty] = useState("Toate județele");
  const [type, setType] = useState("Toate tipurile");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadResorts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:8080/api/resorts",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Nu s-au putut încărca stațiunile.");
        }

        const data: ResortFromAPI[] = await response.json();

        const catalogData: CatalogDestination[] = data.map(
          (resort, index) => {
            const existing = destinations.find(
              (destination) =>
                normalizeName(destination.name) ===
                normalizeName(resort.name)
            );

            return {
              ...resort,
              slug: existing?.slug,
              number: existing?.number ??
                String(index + 1).padStart(2, "0"),
              type: existing?.type ?? "Domeniu schiabil",
              mountain: existing?.mountain ?? "",
              region: existing?.region ?? resort.county,
              featured: existing?.featured ?? false,
            };
          }
        );

        setResorts(catalogData);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Eroare la încărcarea stațiunilor:", err);
        setError("Nu s-au putut încărca stațiunile din baza de date.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadResorts();

    return () => controller.abort();
  }, []);

  const counties = useMemo(() => {
    return [
      "Toate județele",
      ...Array.from(
        new Set(resorts.map((item) => item.county))
      ).sort((a, b) => a.localeCompare(b, "ro")),
    ];
  }, [resorts]);

  const filteredDestinations = useMemo(() => {
    return resorts.filter((destination) => {
      const searchMatch = [
        destination.name,
        destination.county,
        destination.mountain,
      ].some((value) =>
        value.toLocaleLowerCase("ro").includes(
          search.toLocaleLowerCase("ro")
        )
      );

      const countyMatch =
        county === "Toate județele" ||
        destination.county === county;

      const typeMatch =
        type === "Toate tipurile" ||
        destination.type === type;

      return searchMatch && countyMatch && typeMatch;
    });
  }, [resorts, search, county, type]);

  function resetFilters() {
    setSearch("");
    setCounty("Toate județele");
    setType("Toate tipurile");
  }

  return (
    <main className="site-shell">
      <Header />

      <section className="catalog-section">
        <div className="page-container">
          <Link className="catalog-back" to="/">
            <ArrowLeft size={16} />
            ÎNAPOI LA PAGINA PRINCIPALĂ
          </Link>

          <div className="catalog-heading">
            <div>
              <p className="section-eyebrow">
                01 / DESCOPERĂ ROMÂNIA
              </p>

              <h1>
                TOATE
                <span>STAȚIUNILE.</span>
              </h1>
            </div>
          </div>

          <div className="catalog-toolbar">
            <label className="catalog-search">
              <Search size={19} />

              <input
                type="search"
                placeholder="Caută stațiune sau județ..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </label>

            <select
              aria-label="Filtrează după județ"
              value={county}
              onChange={(event) =>
                setCounty(event.target.value)
              }
            >
              {counties.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrează după tip"
              value={type}
              onChange={(event) =>
                setType(event.target.value)
              }
            >
              <option value="Toate tipurile">
                Toate tipurile
              </option>
              <option value="Domeniu schiabil">
                Domeniu schiabil
              </option>
              <option value="Pârtie locală">
                Pârtie locală
              </option>
            </select>
          </div>

          <div className="catalog-results">
            <span>REZULTATE GĂSITE</span>
            <strong>
              {loading ? "—" : filteredDestinations.length}
            </strong>
          </div>

          {loading ? (
            <div className="catalog-empty">
              <p>Se încarcă stațiunile...</p>
            </div>
          ) : error ? (
            <div className="catalog-empty">
              <h2>Eroare la încărcarea datelor.</h2>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Reîncearcă
              </button>
            </div>
          ) : filteredDestinations.length > 0 ? (
            <div className="catalog-grid">
              {filteredDestinations.map((destination) => {
                const cardContent = (
                  <>
                    <div className="catalog-card-top">
                      <span>
                        {destination.number} / ROMÂNIA
                      </span>
                      <ArrowUpRight size={19} />
                    </div>

                    <div className="catalog-card-content">
                      <span className="catalog-card-type">
                        {destination.type}
                      </span>

                      <h2>{destination.name}</h2>

                      <p className="catalog-card-location">
                        <MapPin size={14} />
                        {destination.county}
                      </p>

                      {destination.mountain && (
                        <p className="catalog-card-mountain">
                          {destination.mountain}
                        </p>
                      )}
                    </div>

                    <div className="catalog-card-bottom">
                      <span>{destination.region}</span>

                      <span className="catalog-card-arrow">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>
                  </>
                );

                if (
                  destination.featured &&
                  destination.slug
                ) {
                  return (
                    <Link
                      className="catalog-card"
                      key={destination.id}
                      to={`/statiuni/${destination.slug}`}
                      aria-label={`Vezi detalii despre ${destination.name}`}
                    >
                      {cardContent}
                    </Link>
                  );
                }

                return (
                  <article
                    className="catalog-card"
                    key={destination.id}
                  >
                    {cardContent}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="catalog-empty">
              <Search size={28} />
              <h2>Nu am găsit nicio stațiune.</h2>

              <button
                type="button"
                onClick={resetFilters}
              >
                Resetează filtrele
              </button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
