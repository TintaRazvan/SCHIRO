
package ro.schiro.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ResortSummaryDTO {

    private Long resortId;
    private String resortName;
    private String county;

    private Long totalSlopes;
    private Long openSlopes;
    private Long closedSlopes;
    private Long maintenanceSlopes;

    private Long totalLifts;
    private Long openLifts;
    private Long closedLifts;
    private Long maintenanceLifts;

    private BigDecimal temperature;
    private BigDecimal snowfall;
    private BigDecimal windSpeed;
    private LocalDateTime weatherRecordedAt;

    private BigDecimal minPrice;
    private BigDecimal maxPrice;

    public ResortSummaryDTO(
            Long resortId,
            String resortName,
            String county,
            Long totalSlopes,
            Long openSlopes,
            Long closedSlopes,
            Long maintenanceSlopes,
            Long totalLifts,
            Long openLifts,
            Long closedLifts,
            Long maintenanceLifts,
            BigDecimal temperature,
            BigDecimal snowfall,
            BigDecimal windSpeed,
            LocalDateTime weatherRecordedAt,
            BigDecimal minPrice,
            BigDecimal maxPrice) {

        this.resortId = resortId;
        this.resortName = resortName;
        this.county = county;
        this.totalSlopes = totalSlopes;
        this.openSlopes = openSlopes;
        this.closedSlopes = closedSlopes;
        this.maintenanceSlopes = maintenanceSlopes;
        this.totalLifts = totalLifts;
        this.openLifts = openLifts;
        this.closedLifts = closedLifts;
        this.maintenanceLifts = maintenanceLifts;
        this.temperature = temperature;
        this.snowfall = snowfall;
        this.windSpeed = windSpeed;
        this.weatherRecordedAt = weatherRecordedAt;
        this.minPrice = minPrice;
        this.maxPrice = maxPrice;
    }

    public Long getResortId() {
        return resortId;
    }

    public String getResortName() {
        return resortName;
    }

    public String getCounty() {
        return county;
    }

    public Long getTotalSlopes() {
        return totalSlopes;
    }

    public Long getOpenSlopes() {
        return openSlopes;
    }

    public Long getClosedSlopes() {
        return closedSlopes;
    }

    public Long getMaintenanceSlopes() {
        return maintenanceSlopes;
    }

    public Long getTotalLifts() {
        return totalLifts;
    }

    public Long getOpenLifts() {
        return openLifts;
    }

    public Long getClosedLifts() {
        return closedLifts;
    }

    public Long getMaintenanceLifts() {
        return maintenanceLifts;
    }

    public BigDecimal getTemperature() {
        return temperature;
    }

    public BigDecimal getSnowfall() {
        return snowfall;
    }

    public BigDecimal getWindSpeed() {
        return windSpeed;
    }

    public LocalDateTime getWeatherRecordedAt() {
        return weatherRecordedAt;
    }

    public BigDecimal getMinPrice() {
        return minPrice;
    }

    public BigDecimal getMaxPrice() {
        return maxPrice;
    }
}
