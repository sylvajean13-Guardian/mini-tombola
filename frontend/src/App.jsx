
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Gift,
  Trophy,
  Users,
  Ticket,
  Package,
  RefreshCw,
  Sparkles
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:3000/api";

function App() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [prizes, setPrizes] = useState([]);

  // Chargement des statistiques
  const loadStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`);

      setStats(response.data.statistics);
      setPrizes(response.data.prizes);
    } catch (err) {
      console.error("Erreur de chargement :", err);
      setError("Impossible de charger les données de la tombola.");
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Participation au tirage
  const handleParticipation = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        `${API_URL}/participations`,
        { name, phone }
      );

      setResult(response.data);
      setName("");
      setPhone("");

      await loadStats();

    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Une erreur est survenue. Veuillez réessayer.";

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">

      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Gift size={26} />
          </div>

          <div>
            <h1>YSB <span>Technologies</span></h1>
            <p>Mini Tombola</p>
          </div>
        </div>

        <div className="campaign-status">
          <span className="status-dot"></span>
          Campagne active
        </div>
      </header>

      <main className="main-content">

        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              <Sparkles size={15} /> Tentez votre chance
            </span>

            <h2>
              Participez et <span>gagnez</span> des cadeaux !
            </h2>

            <p>
              Remplissez le formulaire, participez au tirage
              et découvrez immédiatement si vous avez gagné.
            </p>
          </div>
        </section>

        <section className="dashboard">

          <div className="participation-card">
            <div className="section-heading">
              <div className="heading-icon">
                <Ticket size={22} />
              </div>

              <div>
                <h3>Participer à la tombola</h3>
                <p>Une participation par numéro et par jour.</p>
              </div>
            </div>

            <form onSubmit={handleParticipation}>
              <label htmlFor="name">Nom complet</label>

              <input
                id="name"
                type="text"
                placeholder="Entrez votre nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                maxLength={80}
                required
              />

              <label htmlFor="phone">Numéro de téléphone</label>

              <input
                id="phone"
                type="tel"
                placeholder="+225 07 XX XX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                minLength={8}
                maxLength={20}
                required
              />

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="participate-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="spin" />
                    Tirage en cours...
                  </>
                ) : (
                  <>
                    <Gift size={19} />
                    Participer maintenant
                  </>
                )}
              </button>
            </form>

            {result && (
              <div className={`result-card ${result.result}`}>
                {result.result === "won" ? (
                  <Trophy size={34} />
                ) : (
                  <Ticket size={34} />
                )}

                <h3>
                  {result.result === "won"
                    ? "Félicitations !"
                    : "Dommage !"}
                </h3>

                <p>{result.message}</p>

                {result.prize && (
                  <div className="won-prize">
                    <strong>{result.prize.name}</strong>
                    <span>
                      Stock restant : {result.prize.remainingStock}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="right-column">

            <section className="stats-section">
              <h3>Tableau de bord</h3>

              <div className="stats-grid">
                <div className="stat-card">
                  <Users size={22} />
                  <span>Participations</span>
                  <strong>
                    {stats?.totalParticipations ?? "—"}
                  </strong>
                </div>

                <div className="stat-card">
                  <Trophy size={22} />
                  <span>Gagnants</span>
                  <strong>{stats?.totalWins ?? "—"}</strong>
                </div>

                <div className="stat-card">
                  <Ticket size={22} />
                  <span>Perdants</span>
                  <strong>{stats?.totalLosses ?? "—"}</strong>
                </div>
              </div>
            </section>

            <section className="prizes-section">
              <div className="prizes-heading">
                <h3>Les lots à gagner</h3>

                <button
                  type="button"
                  onClick={loadStats}
                  className="refresh-button"
                  title="Actualiser les données"
                >
                  <RefreshCw size={17} />
                </button>
              </div>

              <div className="prizes-list">
                {prizes.map((prize) => (
                  <div className="prize-item" key={prize.id}>
                    <div className="prize-icon">
                      <Package size={22} />
                    </div>

                    <div className="prize-info">
                      <strong>{prize.name}</strong>
                      <span>
                        Probabilité : {prize.probability}%
                      </span>
                    </div>

                    <div className="prize-stock">
                      <strong>{prize.remainingStock}</strong>
                      <span>Restants</span>
                    </div>
                  </div>
                ))}

                {prizes.length === 0 && (
                  <p>Aucun lot disponible.</p>
                )}
              </div>
            </section>

          </div>
        </section>
      </main>

      <footer>
        © 2026 YSB Technologies — Tous droits réservés.
      </footer>

    </div>
  );
}

export default App;
