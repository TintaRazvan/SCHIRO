
package ro.schiro.backend.dto;

import java.time.LocalDateTime;

public record DashboardSummaryDTO(
        Long openSlopes,
        Long unavailableSlopes,
        Long unknownSlopes,
        Long totalSlopes,
        Long activeLifts,
        long monitoredResorts,
        long totalResorts,
        LocalDateTime lastUpdatedAt,
        boolean slopeDataCurrent,
        boolean liftDataCurrent
) {}
