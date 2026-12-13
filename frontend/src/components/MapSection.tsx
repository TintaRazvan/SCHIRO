import {
  CircleMarker,
  MapContainer,
  TileLayer,
  Tooltip,
} from "react-leaflet";

import { useNavigate } from "react-router-dom";
import { destinations } from "../data/destinations";
import "leaflet/dist/leaflet.css";

export default function MapSection() {
  const navigate = useNavigate();

  return (
    <section className="map-section" id="harta">
      <div className="page-container">
        <div className="map-heading">
          <div>
            <p className="section-eyebrow">
              03 / EXPLOREAZĂ ROMÂNIA
            </p>

            <h2>
              Găsește-ți
              <span>drumul spre munte.</span>
            </h2>
          </div>

          
        </div>

        <div className="map-wrapper">
          <MapContainer
            center={[45.85, 24.9]}
            zoom={7}
            scrollWheelZoom={true}
            zoomControl={false}
            style={{
              height: "100%",
              width: "100%",
            }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {destinations.map((destination) => (
              <CircleMarker
                key={destination.slug}
                center={[
                  destination.latitude,
                  destination.longitude,
                ]}
                radius={destination.featured ? 9 : 7}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: "#f36b36",
                  fillOpacity: 1,
                }}
                eventHandlers={{
                  click: () =>
                    navigate(`/statiuni/${destination.slug}`),
                }}
              >
                <Tooltip direction="top" offset={[0, -8]}>
                  <strong>{destination.name}</strong>
                  <br />
                  {destination.county}
                </Tooltip>
              </CircleMarker>
            ))}
          </MapContainer>

          

          
        </div>
      </div>
    </section>
  );
}