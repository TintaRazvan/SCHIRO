
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Cable,
  Check,
  Mountain,
  RefreshCw,
  LogOut,
  LockKeyhole,
} from "lucide-react";

interface Resort {
  id: number;
  name: string;
}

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


const API_URL = "http://localhost:8080/api";

const statusOptions = [
  { value: "OPEN", label: "Deschisă" },
  { value: "CLOSED", label: "Închisă" },
  { value: "MAINTENANCE", label: "În mentenanță" },
  { value: "UNKNOWN", label: "Necunoscută" },
];

function createBasicAuth(username: string, password: string) {
  const credentials = `${username}:${password}`;
  const bytes = new TextEncoder().encode(credentials);

  const binary = Array.from(bytes)
    .map((byte) => String.fromCharCode(byte))
    .join("");

  return `Basic ${btoa(binary)}`;
}

export default function AdminPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authHeader, setAuthHeader] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [resorts, setResorts] = useState<Resort[]>([]);
  const [selectedResortId, setSelectedResortId] = useState<number | null>(null);

  const [slopes, setSlopes] = useState<Slope[]>([]);
  const [lifts, setLifts] = useState<Lift[]>([]);

  const [slopeDrafts, setSlopeDrafts] = useState<Record<number, string>>({});
  const [liftDrafts, setLiftDrafts] = useState<Record<number, string>>({});

  const [slopeDescriptions, setSlopeDescriptions] = useState<
    Record<number, string>
  >({});
  const [liftDescriptions, setLiftDescriptions] = useState<
    Record<number, string>
  >({});

  const [loading, setLoading] = useState(false);
  const [savingItem, setSavingItem] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Autentificarea administratorului

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoginLoading(true);
    setLoginError("");

    try {
      const authorization = createBasicAuth(username, password);

      const response = await fetch(`${API_URL}/admin/check`, {
        method: "GET",
        headers: {
          Authorization: authorization,
        },
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? "Utilizator sau parolă incorectă."
            : "Nu s-a putut verifica autentificarea."
        );
      }

      const data = await response.json();

      if (!data.authenticated || data.role !== "ADMIN") {
        throw new Error("Nu ai drepturi de administrator.");
      }

      setAuthHeader(authorization);
      setPassword("");
      setLoginError("");
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : "A apărut o eroare la autentificare."
      );
    } finally {
      setLoginLoading(false);
    }
  }

  // Deconectarea administratorului

  function handleLogout() {
    setAuthHeader(null);
    setUsername("");
    setPassword("");

    setResorts([]);
    setSelectedResortId(null);
    setSlopes([]);
    setLifts([]);

    setSlopeDrafts({});
    setLiftDrafts({});
    setSlopeDescriptions({});
    setLiftDescriptions({});

    setError("");
    setSuccess("");
    setLoginError("");
  }

  // Încărcarea stațiunilor după autentificare

  useEffect(() => {
    if (!authHeader) return;

    async function loadResorts() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/resorts`);

        if (!response.ok) {
          throw new Error("Nu s-au putut încărca stațiunile.");
        }

        const data: Resort[] = await response.json();

        setResorts(data);

        if (data.length > 0) {
          setSelectedResortId(data[0].id);
        }
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "A apărut o eroare la încărcarea stațiunilor."
        );
      } finally {
        setLoading(false);
      }
    }

    loadResorts();
  }, [authHeader]);

  // Încărcarea pârtiilor, instalațiilor și statusurilor

  useEffect(() => {
    if (!authHeader || selectedResortId === null) return;

    const controller = new AbortController();

    async function loadResortData() {
      setLoading(true);
      setError("");
      setSuccess("");

      try {
        const responses = await Promise.all([
          fetch(`${API_URL}/slopes/resort/${selectedResortId}`, {
            signal: controller.signal,
          }),
          fetch(`${API_URL}/lifts/resort/${selectedResortId}`, {
            signal: controller.signal,
          }),
        ]);

        if (responses.some((response) => !response.ok)) {
          throw new Error("Nu s-au putut încărca datele stațiunii.");
        }

        const [slopesData, liftsData] = await Promise.all(
          responses.map((response) => response.json())
        );

        const slopesWithStatus: Slope[] = slopesData;
        const liftsWithStatus: Lift[] = liftsData;

        setSlopes(slopesWithStatus);
        setLifts(liftsWithStatus);

        setSlopeDrafts(
          Object.fromEntries(
            slopesWithStatus.map((slope) => [slope.id, slope.status])
          )
        );

        setLiftDrafts(
          Object.fromEntries(
            liftsWithStatus.map((lift) => [lift.id, lift.status])
          )
        );

        setSlopeDescriptions(
          Object.fromEntries(
            slopesWithStatus.map((slope) => [
              slope.id,
              slope.description ?? "",
            ])
          )
        );

        setLiftDescriptions(
          Object.fromEntries(
            liftsWithStatus.map((lift) => [
              lift.id,
              lift.description ?? "",
            ])
          )
        );
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "A apărut o eroare la încărcarea datelor."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadResortData();

    return () => controller.abort();
  }, [selectedResortId, authHeader]);

  // Salvarea statusului unei pârtii

  async function saveSlope(slope: Slope) {
    if (!authHeader) return;

    const status = slopeDrafts[slope.id];
    const description = slopeDescriptions[slope.id] ?? "";

    setSavingItem(`slope-${slope.id}`);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/slope-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          slopeId: slope.id,
          status,
          description,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        throw new Error("Sesiunea a expirat. Autentifică-te din nou.");
      }

      if (!response.ok) {
        throw new Error("Nu s-a putut salva statusul pârtiei.");
      }

      setSlopes((current) =>
        current.map((item) =>
          item.id === slope.id
            ? { ...item, status, description }
            : item
        )
      );

      setSuccess(`Statusul pârtiei ${slope.name} a fost actualizat.`);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Eroare la salvare."
      );
    } finally {
      setSavingItem(null);
    }
  }

  // Salvarea statusului unei instalații

  async function saveLift(lift: Lift) {
    if (!authHeader) return;

    const status = liftDrafts[lift.id];
    const description = liftDescriptions[lift.id] ?? "";

    setSavingItem(`lift-${lift.id}`);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/lift-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          liftId: lift.id,
          status,
          description,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        throw new Error("Sesiunea a expirat. Autentifică-te din nou.");
      }

      if (!response.ok) {
        throw new Error("Nu s-a putut salva statusul instalației.");
      }

      setLifts((current) =>
        current.map((item) =>
          item.id === lift.id
            ? { ...item, status, description }
            : item
        )
      );

      setSuccess(`Statusul instalației ${lift.name} a fost actualizat.`);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Eroare la salvare."
      );
    } finally {
      setSavingItem(null);
    }
  }

  const selectedResort = resorts.find(
    (resort) => resort.id === selectedResortId
  );

  return (
    <main className="site-shell admin-page">
      <header className="admin-header">
        <Link to="/" className="admin-logo">
          <Mountain size={25} />
          <span>SCHIRO</span>
        </Link>

        {authHeader ? (
          <button
            type="button"
            className="admin-back-link"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            DECONECTARE
          </button>
        ) : (
          <Link to="/" className="admin-back-link">
            <ArrowLeft size={16} />
            ÎNAPOI LA SITE
          </Link>
        )}
      </header>

      <section className="admin-content">
        <div className="admin-heading">
          <p className="section-eyebrow">SCHIRO / ADMINISTRARE</p>

          <h1>
            Panou de
            <span>administrare.</span>
          </h1>

          <p>
            Gestionează disponibilitatea pârtiilor și instalațiilor din
            stațiunile SCHIRO.
          </p>
        </div>

        {!authHeader ? (
          <div
            className="admin-login-card"
            style={{
              maxWidth: "460px",
              margin: "40px auto",
              padding: "32px",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.035)",
            }}
          >
            <div style={{ marginBottom: "24px" }}>
              <LockKeyhole size={30} />
              <h2 style={{ marginTop: "16px" }}>Autentificare administrator</h2>
              <p>Introdu datele de acces pentru panoul SCHIRO.</p>
            </div>

            <form
              onSubmit={handleLogin}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              <label>
                <span style={{ display: "block", marginBottom: "8px" }}>
                  UTILIZATOR
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Utilizator"
                  autoComplete="username"
                  required
                  style={{ width: "100%" }}
                />
              </label>

              <label>
                <span style={{ display: "block", marginBottom: "8px" }}>
                  PAROLĂ
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Parolă"
                  autoComplete="current-password"
                  required
                  style={{ width: "100%" }}
                />
              </label>

              {loginError && (
                <div className="admin-message admin-error">
                  {loginError}
                </div>
              )}

              <button type="submit" disabled={loginLoading}>
                {loginLoading ? "SE VERIFICĂ..." : "AUTENTIFICARE"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="admin-resort-selector">
              <label htmlFor="resort-select">STAȚIUNE SELECTATĂ</label>

              <select
                id="resort-select"
                value={selectedResortId ?? ""}
                onChange={(event) =>
                  setSelectedResortId(Number(event.target.value))
                }
                disabled={loading && resorts.length === 0}
              >
                {resorts.map((resort) => (
                  <option key={resort.id} value={resort.id}>
                    {resort.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedResort && (
              <div className="admin-selected-resort">
                <span>STAȚIUNE</span>
                <strong>{selectedResort.name}</strong>
                <span>
                  {slopes.length} pârtii / {lifts.length} instalații
                </span>
              </div>
            )}

            {error && (
              <div className="admin-message admin-error">{error}</div>
            )}

            {success && (
              <div className="admin-message admin-success">
                <Check size={17} />
                {success}
              </div>
            )}

            {loading ? (
              <div className="admin-loading">
                <RefreshCw size={22} />
                Se încarcă datele...
              </div>
            ) : (
              <>
                {/* Administrare pârtii */}

                <section className="admin-section">
                  <div className="admin-section-heading">
                    <div>
                      <span>01 / DOMENIU SCHIABIL</span>
                      <h2>Pârtii</h2>
                    </div>

                    <Mountain size={25} />
                  </div>

                  {slopes.length === 0 ? (
                    <p className="admin-empty">
                      Nu există pârtii înregistrate pentru această stațiune.
                    </p>
                  ) : (
                    <div className="admin-list">
                      {slopes.map((slope) => (
                        <article className="admin-item" key={slope.id}>
                          <div className="admin-item-info">
                            <strong>{slope.name}</strong>
                            <span>
                              {slope.difficulty}
                              {slope.lengthKm !== null
                                ? ` / ${slope.lengthKm.toFixed(2)} km`
                                : ""}
                            </span>
                          </div>

                          <div className="admin-item-controls">
                            <select
                              value={slopeDrafts[slope.id] ?? slope.status}
                              onChange={(event) =>
                                setSlopeDrafts((current) => ({
                                  ...current,
                                  [slope.id]: event.target.value,
                                }))
                              }
                            >
                              {statusOptions.map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              placeholder="Descriere / observații"
                              value={slopeDescriptions[slope.id] ?? ""}
                              onChange={(event) =>
                                setSlopeDescriptions((current) => ({
                                  ...current,
                                  [slope.id]: event.target.value,
                                }))
                              }
                            />

                            <button
                              type="button"
                              onClick={() => saveSlope(slope)}
                              disabled={savingItem !== null}
                            >
                              {savingItem === `slope-${slope.id}`
                                ? "SE SALVEAZĂ..."
                                : "SALVEAZĂ"}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* Administrare instalații */}

                <section className="admin-section">
                  <div className="admin-section-heading">
                    <div>
                      <span>02 / TRANSPORT PE CABLU</span>
                      <h2>Instalații</h2>
                    </div>

                    <Cable size={25} />
                  </div>

                  {lifts.length === 0 ? (
                    <p className="admin-empty">
                      Nu există instalații înregistrate pentru această stațiune.
                    </p>
                  ) : (
                    <div className="admin-list">
                      {lifts.map((lift) => (
                        <article className="admin-item" key={lift.id}>
                          <div className="admin-item-info">
                            <strong>{lift.name}</strong>
                            <span>
                              {lift.type}
                              {lift.lengthKm !== null
                                ? ` / ${lift.lengthKm.toFixed(2)} km`
                                : ""}
                            </span>
                          </div>

                          <div className="admin-item-controls">
                            <select
                              value={liftDrafts[lift.id] ?? lift.status}
                              onChange={(event) =>
                                setLiftDrafts((current) => ({
                                  ...current,
                                  [lift.id]: event.target.value,
                                }))
                              }
                            >
                              {statusOptions.map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              placeholder="Descriere / observații"
                              value={liftDescriptions[lift.id] ?? ""}
                              onChange={(event) =>
                                setLiftDescriptions((current) => ({
                                  ...current,
                                  [lift.id]: event.target.value,
                                }))
                              }
                            />

                            <button
                              type="button"
                              onClick={() => saveLift(lift)}
                              disabled={savingItem !== null}
                            >
                              {savingItem === `lift-${lift.id}`
                                ? "SE SALVEAZĂ..."
                                : "SALVEAZĂ"}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}

        <p className="admin-footer-note">
          SCHIRO / PANOU DE ADMINISTRARE / DATE DIN BAZA DE DATE
        </p>
      </section>
    </main>
  );
}
