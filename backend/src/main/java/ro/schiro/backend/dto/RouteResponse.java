
package ro.schiro.backend.dto;

import java.util.List;

public record RouteResponse(
        Double distanceKm,
        Double durationMinutes,
        List<List<Double>> coordinates
) {
}
