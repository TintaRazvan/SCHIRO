import { Link } from "react-router-dom";
import { ArrowUpRight, Mountain } from "lucide-react";
import type { DestinationData } from "../data/destinations";

interface DestinationProps {
  destination: DestinationData;
}

export default function Destination({ destination }: DestinationProps) {
  return (
    <article className="destination-card">
      <Link
        className="destination-card-link"
        to={`/statiuni/${destination.slug}`}
        aria-label={`Vezi detalii despre ${destination.name}`}
      >
        <div className="destination-image">
          {destination.image ? (
            <img
              src={destination.image}
              alt={destination.imageAlt}
              loading="lazy"
            />
          ) : (
            <div className="destination-image-placeholder">
              <Mountain size={42} strokeWidth={1.2} />
            </div>
          )}

          <div className="destination-image-overlay" />

          <h3>{destination.name}</h3>
        </div>

        <div className="destination-info">
          <div>
            <span className="destination-county">
              JUDEȚUL {destination.county.toUpperCase()}
            </span>
            <p>{destination.mountain}</p>
          </div>

          <ArrowUpRight
            className="destination-arrow"
            size={21}
            strokeWidth={1.5}
          />
        </div>
      </Link>

      
    </article>
  );
}