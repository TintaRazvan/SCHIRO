
package ro.schiro.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import ro.schiro.backend.dto.RouteResponse;
import ro.schiro.backend.entity.Resort;
import ro.schiro.backend.repository.ResortRepository;
import tools.jackson.databind.JsonNode;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class RoutingService {

    private static final Logger logger =
            LoggerFactory.getLogger(RoutingService.class);

    private final ResortRepository resortRepository;
    private final RestClient restClient;

    public RoutingService(ResortRepository resortRepository) {
        this.resortRepository = resortRepository;
        this.restClient = RestClient.create();
    }

    public RouteResponse calculateRoute(
            Long resortId,
            Double originLat,
            Double originLon
    ) {
        if (originLat == null || originLon == null
                || originLat < -90 || originLat > 90
                || originLon < -180 || originLon > 180) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid origin coordinates"
            );
        }

        Resort resort = resortRepository.findById(resortId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resort not found"
                ));

        String url = String.format(
                Locale.US,
                "https://routing.openstreetmap.de/routed-car/route/v1/driving/%f,%f;%f,%f?overview=full&geometries=geojson",
                originLon,
                originLat,
                resort.getLongitude(),
                resort.getLatitude()
        );

        try {
            JsonNode response = restClient.get()
                    .uri(URI.create(url))
                    .header(
                            HttpHeaders.USER_AGENT,
                            "SCHIRO/1.0 (Ski Resort University Project)"
                    )
                    .header(HttpHeaders.ACCEPT, "application/json")
                    .header(HttpHeaders.ACCEPT_ENCODING, "identity")
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null
                    || !"Ok".equals(response.path("code").asString())
                    || response.path("routes").isEmpty()) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No route found for this destination"
                );
            }

            JsonNode route = response.path("routes").get(0);

            double distanceKm =
                    route.path("distance").asDouble() / 1000.0;

            double durationMinutes =
                    route.path("duration").asDouble() / 60.0;

            JsonNode routeCoordinates = route
                    .path("geometry")
                    .path("coordinates");

            List<List<Double>> coordinates = new ArrayList<>();

            for (JsonNode coordinate : routeCoordinates) {
                double longitude = coordinate.get(0).asDouble();
                double latitude = coordinate.get(1).asDouble();

                coordinates.add(List.of(latitude, longitude));
            }

            return new RouteResponse(
                    Math.round(distanceKm * 100.0) / 100.0,
                    Math.round(durationMinutes * 100.0) / 100.0,
                    coordinates
            );

        } catch (ResponseStatusException exception) {
            throw exception;

        } catch (RestClientResponseException exception) {
            logger.error(
                    "OSRM returned HTTP {}: {}",
                    exception.getStatusCode(),
                    exception.getResponseBodyAsString()
            );

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "External routing service rejected the request"
            );

        } catch (Exception exception) {
            logger.error("Routing service error", exception);

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Routing service is currently unavailable"
            );
        }
    }
}
