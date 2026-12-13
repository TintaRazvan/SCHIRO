
package ro.schiro.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.dto.RouteResponse;
import ro.schiro.backend.service.RoutingService;

@RestController
@RequestMapping("/api/routes")
public class RouteController {

    private final RoutingService routingService;

    public RouteController(RoutingService routingService) {
        this.routingService = routingService;
    }

    @GetMapping("/resorts/{resortId}")
    public ResponseEntity<RouteResponse> calculateRoute(
            @PathVariable Long resortId,
            @RequestParam Double originLat,
            @RequestParam Double originLon
    ) {
        RouteResponse response = routingService.calculateRoute(
                resortId,
                originLat,
                originLon
        );

        return ResponseEntity.ok(response);
    }
}
