
import { useEffect, useState } from "react";

import {
  Mountain,
  Snowflake,
  Cable,
  MapPin,
  ArrowUpRight,
  Activity,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useStatusUpdates } from "../hooks/useStatusUpdates";

interface DashboardSummary {
  openSlopes: number | null;
  unavailableSlopes: number | null;
  unknownSlopes: number | null;
  totalSlopes: number | null;
  activeLifts: number | null;
  monitoredResorts: number;
  totalResorts: number;
  lastUpdatedAt: string | null;
  slopeDataCurrent: boolean;
  liftDataCurrent: boolean;
}

export default function ConditionsSection() {
  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const lastUpdate = useStatusUpdates();

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/dashboard/summary"
        );

        if (!response.ok) {
          throw new Error("Nu s-au putut încărca statisticile.");
        }

        const data: DashboardSummary = await response.json();

        if (active) {
          setSummary(data);
          setError(false);
        }
      } catch (err) {
        console.error("Dashboard error:", err);

        if (active) {
          setError(true);
          setSummary(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [lastUpdate]);

  const formatValue = (value: number | null | undefined) => {
    if (loading) return "...";
    if (error || value === null || value === undefined) return "—";

    return value.toString();
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "NU EXISTĂ ACTUALIZĂRI";

    return new Date(date).toLocaleString("ro-RO", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const statistics = [
    {
      label: "PÂRTII DESCHISE",
      value: formatValue(summary?.openSlopes),
      description: summary?.slopeDataCurrent
        ? "Confirmate în ultimele 24 de ore"
        : "Date indisponibile",
      icon: Mountain,
      status: "positive",
    },
    {
      label: "PÂRTII INDISPONIBILE",
      value: formatValue(summary?.unavailableSlopes),
      description: summary
        ? `${summary.unknownSlopes ?? 0} neverificate din ${summary.totalSlopes ?? 0} total`
        : loading
          ? "Se încarcă datele..."
          : "Date indisponibile",
      icon: Snowflake,
      status: "neutral",
    },
    {
      label: "INSTALAȚII ACTIVE",
      value: formatValue(summary?.activeLifts),
      description: summary?.liftDataCurrent
        ? "Confirmate în ultimele 24 de ore"
        : "Date indisponibile",
      icon: Cable,
      status: "positive",
    },
    {
      label: "STAȚIUNI MONITORIZATE",
      value: error || loading
        ? "—"
        : `${summary?.monitoredResorts ?? 0}/${summary?.totalResorts ?? 0}`,
      description: "Cu status cunoscut în ultimele 24 de ore",
      icon: MapPin,
      status: "neutral",
    },
  ];

  return (
    <section className="conditions-section" id="conditii">
      <div className="conditions-container">

        <div className="conditions-heading">
          <div>
            <p className="conditions-eyebrow">
              <span className="conditions-dot" />
              02 / CONDIȚII ACTUALE
            </p>

            <h2>
              Munții sunt
              <span>pregătiți pentru tine.</span>
            </h2>
          </div>
        </div>

        <div className="conditions-dashboard">

          <div className="conditions-dashboard-header">
            <div>
              <span className="dashboard-label">
                SCHIRO / DASHBOARD
              </span>

              <h3>SITUAȚIA DOMENIILOR SCHIABILE</h3>
            </div>
          </div>

          <div className="national-stats-grid">
            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  className="national-stat-card"
                  key={stat.label}
                >
                  <div className="national-stat-top">
                    <span>{stat.label}</span>
                    <Icon size={22} />
                  </div>

                  <strong className={stat.status}>
                    {stat.value}
                  </strong>

                  <p>{stat.description}</p>
                </article>
              );
            })}
          </div>

          <div className="conditions-dashboard-footer">
            <div>
              <Activity size={15} />

              ULTIMA ACTUALIZARE:
              {" "}
              {formatDate(summary?.lastUpdatedAt)}
            </div>

            <Link to="/statiuni">
              EXPLOREAZĂ STAȚIUNILE
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="conditions-bottom-note">
          <span>YOUR WINTER STARTS HERE.</span>
        </div>

      </div>
    </section>
  );
}
