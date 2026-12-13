
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Cable,
  MapPin,
  Mountain,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import WeatherCard from "../components/WeatherCard";

import { destinations } from "../data/destinations";
import { resortDetails } from "../data/resortDetails";

import "./DestinationTables.css";

interface Slope {
  id: number;
  name: string;
  difficulty: string;
  lengthKm: number | null;
  status: string;
  description: string | null;
}

interface Lift {
  id: number;
  name: string;
  type: string;
  capacity: number | null;
  lengthKm: number | null;
  status: string;
  description: string | null;
}

interface Webcam {
  id: number;
  resortId: number;
  name: string;
  url: string;
  isActive: boolean;
}

interface ResortData {
  resortId: number;
  slopes: Slope[];
  lifts: Lift[];
  error: string;
}

const resortIds: Record<string, number> = {
  straja: 1,
  "poiana-brasov": 2,
  sinaia: 3,
  predeal: 11,
  azuga: 12,
};

const informationSections = [
  {
    id: "partii",
    number: "01",
    title: "PÂRTII",
    description: "Dificultate, lungime și disponibilitate.",
    icon: Mountain,
  },
  {
    id: "instalatii",
    number: "02",
    title: "INSTALAȚII",
    description: "Telescaune, teleschiuri și telecabine.",
    icon: Cable,
  },
];

const difficultyLabels: Record<string, string> = {
  EASY: "UȘOARĂ",
  MEDIUM: "MEDIE",
  HARD: "DIFICILĂ",
  VERY_HARD: "FOARTE DIFICILĂ",
  UNKNOWN: "NECUNOSCUTĂ",
};

const statusLabels: Record<string, string> = {
  OPEN: "DESCHISĂ",
  CLOSED: "ÎNCHISĂ",
  MAINTENANCE: "ÎN MENTENANȚĂ",
  UNKNOWN: "NECONFIRMATĂ",
};

const liftTypeLabels: Record<string, string> = {
  CHAIRLIFT: "TELESCAUN",
  SKILIFT: "TELESCHI",
  GONDOLA: "TELEGONDOLĂ",
  CABLE_CAR: "TELECABINĂ",
};

export default function DestinationPage() {
  const { slug } = useParams();

  const destination = destinations.find((item) => item.slug === slug);
  const details = slug ? resortDetails[slug] : undefined;
  const resortId = slug ? resortIds[slug] : undefined;

  const [resortData, setResortData] = useState<ResortData | null>(null);
  const [webcams, setWebcams] = useState<Webcam[]>([]);
  const [webcamsLoading, setWebcamsLoading] = useState(true);
  const [webcamsError, setWebcamsError] = useState(false);

  useEffect(() => {
    if (resortId === undefined) return;

    const controller = new AbortController();

    async function loadWebcams() {
      setWebcamsLoading(true);
      setWebcamsError(false);

      try {
        const response = await fetch(
          `http://localhost:8080/api/webcams/resort/${resortId}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Nu s-au putut încărca camerele web.");
        }

        const data: Webcam[] = await response.json();
        setWebcams(data.filter((webcam) => webcam.isActive));
      } catch  {
        if (controller.signal.aborted) return;
        setWebcams([]);
        setWebcamsError(true);
      } finally {
        if (!controller.signal.aborted) setWebcamsLoading(false);
      }
    }

    loadWebcams();

    return () => controller.abort();
  }, [resortId]);

  useEffect(() => {
    if (resortId === undefined) return;

    const currentResortId = resortId;
    const controller = new AbortController();

    async function loadResortData() {
      try {
        const [slopesResponse, liftsResponse] = await Promise.all([
          fetch(
            `http://localhost:8080/api/slopes/resort/${currentResortId}`,
            { signal: controller.signal }
          ),
          fetch(
            `http://localhost:8080/api/lifts/resort/${currentResortId}`,
            { signal: controller.signal }
          ),
        ]);

        if (!slopesResponse.ok || !liftsResponse.ok) {
          throw new Error("Nu s-au putut încărca datele stațiunii.");
        }

        const slopes: Slope[] = await slopesResponse.json();
        const lifts: Lift[] = await liftsResponse.json();

        setResortData({
          resortId: currentResortId,
          slopes,
          lifts,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setResortData({
          resortId: currentResortId,
          slopes: [],
          lifts: [],
          error:
            error instanceof Error
              ? error.message
              : "A apărut o eroare la încărcarea datelor.",
        });
      }
    }

    loadResortData();

    return () => controller.abort();
  }, [resortId]);

  if (!destination) {
    return (
      <main className="site-shell">
        <Header />

        <section className="destination-detail">
          <div className="page-container">
            <h1>Stațiunea nu a fost găsită.</h1>
            <Link to="/statiuni">Înapoi la toate stațiunile</Link>
          </div>
        </section>

        <Footer />
      </main>
    );
  }

  const isLoading = resortData?.resortId !== resortId;

  const hasError =
    !isLoading && resortData !== null && resortData.error !== "";

  const slopes = isLoading ? [] : resortData?.slopes ?? [];
  const lifts = isLoading ? [] : resortData?.lifts ?? [];

  return (
    <main className="site-shell">
      <Header />

      <section className="destination-detail">
        <div className="page-container">
          <Link className="catalog-back" to="/statiuni">
            <ArrowLeft size={16} />
            ÎNAPOI LA TOATE STAȚIUNILE
          </Link>

          {/* Imaginea stațiunii */}

          <div className="destination-hero">
            {destination.image ? (
              <img
                className="destination-hero-image"
                src={destination.image}
                alt={destination.imageAlt}
              />
            ) : (
              <div className="destination-hero-placeholder">
                <Mountain size={70} strokeWidth={1} />
              </div>
            )}

            <div className="destination-hero-overlay" />

            <div className="destination-hero-content">
              <span className="destination-hero-eyebrow">
                SCHIRO / {destination.county.toUpperCase()} / ROMÂNIA
              </span>

              <h1>{destination.name}</h1>

              <div className="destination-detail-location">
                <MapPin size={16} />
                {destination.county}
                <span>/</span>
                <Mountain size={16} />
                {destination.mountain}
              </div>
            </div>
          </div>

          {/* Despre stațiune */}

          <div className="destination-overview">
            <div>
              <p className="section-eyebrow">01 / DESPRE STAȚIUNE</p>

              <h2>
                Descoperă
                <span>{destination.name}.</span>
              </h2>
            </div>

            <div className="destination-overview-description">
              <p>{details?.description ?? destination.description}</p>

              <div className="destination-meta">
                <span>{destination.region}</span>
                <span>{destination.type}</span>
              </div>
            </div>
          </div>

          {/* Informații despre domeniul schiabil */}

          <section className="resort-information" id="informatii">
            <div className="resort-section-heading">
              <div>
                <p className="section-eyebrow">02 / INFORMAȚII</p>

                <h2>
                  Totul despre
                  <span>domeniul schiabil.</span>
                </h2>
              </div>

              <p>
                Informațiile importante despre condițiile și facilitățile
                stațiunii, într-un singur loc.
              </p>
            </div>

            {hasError && (
              <p className="resort-data-note">
                Nu am putut încărca datele din baza de date. Verifică dacă
                backend-ul SCHIRO este pornit.
              </p>
            )}

            <div className="resort-information-grid">
              {informationSections.map((section) => {
                const Icon = section.icon;

                return (
                  <article
                    className="resort-information-card"
                    id={section.id}
                    key={section.id}
                  >
                    <div className="resort-information-top">
                      <span>
                        {section.number} / {section.title}
                      </span>

                      <Icon size={22} />
                    </div>

                    <div>
                      <h3>{section.title}</h3>
                      <p>{section.description}</p>
                    </div>

                    {isLoading && (
                      <p className="resort-data-loading">
                        Se încarcă datele...
                      </p>
                    )}

                    {/* Tabel pârtii */}

                    {section.id === "partii" &&
                      !isLoading &&
                      !hasError && (
                        <div className="resort-table-wrapper">
                          <table className="resort-data-table">
                            <thead>
                              <tr>
                                <th>PÂRTIE</th>
                                <th>DIFICULTATE</th>
                                <th>LUNGIME</th>
                                <th>DISPONIBILITATE</th>
                              </tr>
                            </thead>

                            <tbody>
                              {slopes.map((slope) => (
                                <tr key={slope.id}>
                                  <td className="resort-table-name">
                                    {slope.name}
                                  </td>

                                  <td>
                                    {difficultyLabels[slope.difficulty] ??
                                      slope.difficulty}
                                  </td>

                                  <td>
                                    {slope.lengthKm !== null
                                      ? `${slope.lengthKm.toFixed(2)} km`
                                      : "—"}
                                  </td>

                                  <td>
                                    <span
                                      className={`resort-status-badge status-${slope.status.toLowerCase()}`}
                                    >
                                      {statusLabels[slope.status] ??
                                        slope.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}

                              {slopes.length === 0 && (
                                <tr>
                                  <td
                                    colSpan={4}
                                    className="resort-table-empty"
                                  >
                                    Datele despre pârtii nu sunt disponibile.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}

                    {/* Instalații */}

                    {section.id === "instalatii" &&
                      !isLoading &&
                      !hasError && (
                        <div className="resort-data-list">
                          {lifts.map((lift) => (
                            <div
                              className="resort-data-item"
                              key={lift.id}
                            >
                              <strong>{lift.name}</strong>

                              <span>
                                {liftTypeLabels[lift.type] ?? lift.type}
                              </span>

                              <span>
                                {lift.lengthKm !== null
                                  ? `${lift.lengthKm.toFixed(2)} km`
                                  : "Lungime necunoscută"}
                              </span>

                              <span>
                                {lift.capacity !== null
                                  ? `${lift.capacity} persoane/oră`
                                  : "Capacitate necunoscută"}
                              </span>

                              <span
                                className={`status-${lift.status.toLowerCase()}`}
                              >
                                {statusLabels[lift.status] ?? lift.status}
                              </span>
                            </div>
                          ))}

                          {lifts.length === 0 && (
                            <p>
                              Datele despre instalații nu sunt disponibile.
                            </p>
                          )}
                        </div>
                      )}
                  </article>
                );
              })}

              {/* Vreme */}

              <WeatherCard
                resortName={destination.name}
                latitude={destination.latitude}
                longitude={destination.longitude}
              />
            </div>

            {!isLoading && !hasError && (
              <p className="resort-data-note">
                Date preluate din baza de date SCHIRO. Statusurile reflectă
                ultima actualizare înregistrată.
              </p>
            )}
          </section>

          {/* Webcam */}

          <section className="resort-webcam" id="webcam">
            <div className="resort-webcam-heading">
              <div>
                <p className="section-eyebrow">03 / LIVE</p>

                <h2>
                  Privește
                  <span>muntele.</span>
                </h2>
              </div>

              <Camera size={28} strokeWidth={1.4} />
            </div>

            {webcamsLoading ? (
              <div className="resort-webcam-unavailable">
                <Camera size={35} strokeWidth={1.2} />
                <h3>WEBCAM {destination.name}</h3>
                <p>Se încarcă imaginile live...</p>
              </div>
            ) : webcamsError ? (
              <div className="resort-webcam-unavailable">
                <Camera size={35} strokeWidth={1.2} />
                <h3>CAMERA NU ESTE DISPONIBILĂ</h3>
                <p>Nu am putut prelua camera web. Încearcă să reîncarci pagina.</p>
              </div>
            ) : webcams.length > 0 ? (
              <div className="resort-webcam-grid">
                {webcams.map((webcam) => (
                  <article className="resort-webcam-card" key={webcam.id}>
                    <div className="resort-webcam-card-heading">
                      <h3>{webcam.name}</h3>
                      <span>
                        <span className="resort-webcam-live-dot" />
                        LIVE
                      </span>
                    </div>
                    <iframe
                      className="resort-webcam-frame"
                      src={webcam.url}
                      title={webcam.name}
                      allowFullScreen
                      loading="lazy"
                    />
                  </article>
                ))}
              </div>
            ) : (
              <div className="resort-webcam-unavailable">
                <Camera size={35} strokeWidth={1.2} />
                <h3>WEBCAM {destination.name}</h3>
                <p>Momentan nu există o cameră live activă pentru această stațiune.</p>
                <span>CAMERĂ LIVE / INDISPONIBILĂ</span>
              </div>
            )}
          </section>

          {/* Navigare */}

          <div className="destination-back-link">
            <Link to="/statiuni">
              <ArrowLeft size={16} />
              VEZI TOATE STAȚIUNILE
            </Link>

            <span>
              SCHIRO / {destination.number}
              <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
