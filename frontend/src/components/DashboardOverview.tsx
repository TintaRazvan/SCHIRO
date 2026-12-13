
import { useEffect, useState } from "react";
import { Activity, Cable, Mountain, RefreshCw } from "lucide-react";
import "./DashboardOverview.css";

interface DashboardSummary {
  openSlopes: number | null;
  unavailableSlopes: number | null;
  activeLifts: number | null;
  monitoredResorts: number;
  totalResorts: number;
  lastUpdatedAt: string | null;
  slopeDataCurrent: boolean;
  liftDataCurrent: boolean;
}

const API_URL = "http://localhost:8080/api";

export default function DashboardOverview() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/dashboard/summary`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Nu s-au putut încărca statisticile.");
        }

        const data: DashboardSummary = await response.json();
        setSummary(data);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "A apărut o eroare."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSummary();

    return () => controller.abort();
  }, [refreshKey]);

  const lastUpdated = summary?.lastUpdatedAt
    ? new Date(summary.lastUpdatedAt).toLocaleString("ro-RO", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Nedisponibilă";

  return (
    <section className="dashboard-overview">
      <div className="page-container">
        <div className="dashboard-overview-heading">
          <div>
            <p className="section-eyebrow">
              SCHIRO / CONDIȚII ACTUALE
            </p>

            <h2>
              Situația domeniilor
              <span>schiabile.</span>
            </h2>

            <p>
              Informații despre disponibilitatea pârtiilor și
              instalațiilor din stațiunile monitorizate.
            </p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
            aria-label="Actualizează statisticile"
          >
            <RefreshCw size={17} />
            ACTUALIZEAZĂ
          </button>
        </div>

        {loading && !summary ? (
          <p className="dashboard-message">
            Se încarcă statisticile...
          </p>
        ) : error && !summary ? (
          <p className="dashboard-message dashboard-error">
            {error}
          </p>
        ) : summary ? (
          <>
            <div className="dashboard-stats-grid">
              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span>PÂRTII DESCHISE</span>
                  <Mountain size={21} />
                </div>

                <strong>
                  {summary.openSlopes ?? "—"}
                </strong>

                <p>
                  {summary.slopeDataCurrent
                    ? "Disponibile pentru schi"
                    : "Date indisponibile"}
                </p>
              </article>

              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span>PÂRTII ÎNCHISE</span>
                  <Activity size={21} />
                </div>

                <strong>
                  {summary.unavailableSlopes ?? "—"}
                </strong>

                <p>Închise sau în mentenanță</p>
              </article>

              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span>INSTALAȚII ACTIVE</span>
                  <Cable size={21} />
                </div>

                <strong>
                  {summary.activeLifts ?? "—"}
                </strong>

                <p>
                  {summary.liftDataCurrent
                    ? "Instalații funcționale"
                    : "Date indisponibile"}
                </p>
              </article>

              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span>STAȚIUNI MONITORIZATE</span>
                  <Activity size={21} />
                </div>

                <strong>
                  {summary.monitoredResorts}
                  <small> / {summary.totalResorts}</small>
                </strong>

                <p>Stațiuni cu date actuale</p>
              </article>
            </div>

            <div className="dashboard-overview-footer">
              <span>
                ULTIMA ACTUALIZARE: {lastUpdated}
              </span>

              <span>
                {loading ? "SE ACTUALIZEAZĂ..." : "DATE DIN SCHIRO"}
              </span>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
