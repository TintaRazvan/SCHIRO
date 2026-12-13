
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;

import ro.schiro.backend.dto.DashboardSummaryDTO;
import ro.schiro.backend.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public DashboardSummaryDTO getSummary() {
        return dashboardService.getSummary();
    }
}
