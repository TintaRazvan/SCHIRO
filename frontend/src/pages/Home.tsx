
import { Link } from "react-router-dom";

import Header from "../components/Header";
import Hero from "../components/Hero";
import Destination from "../components/Destination";
import ConditionsSection from "../components/ConditionsSection";
import MapSection from "../components/MapSection";
import Footer from "../components/Footer";

import { featuredDestinations } from "../data/destinations";

export default function Home() {
  return (
    <main className="site-shell">
      <Header />
      <Hero />



      <section className="destinations-section" id="destinatii">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">
                01 / STAȚIUNI DIN ROMÂNIA
              </p>

              <h2>
                Alege-ți următoarea
                <span>destinație.</span>
              </h2>
            </div>
          </div>

          <div className="destination-grid">
            {featuredDestinations.map((destination) => (
              <Destination
                key={destination.slug}
                destination={destination}
              />
            ))}
          </div>

          <div className="all-destinations-link">
            <Link to="/statiuni">
              VEZI TOATE STAȚIUNILE
              <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      <ConditionsSection />
      <MapSection />
      <Footer />
    </main>
  );
}
