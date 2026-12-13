
package ro.schiro.backend.dto;

import java.math.BigDecimal;

public class LiftDetailsDTO {

    private Long id;
    private String name;
    private String type;
    private Integer capacity;
    private BigDecimal lengthKm;
    private String status;
    private String description;

    public LiftDetailsDTO(
            Long id,
            String name,
            String type,
            Integer capacity,
            BigDecimal lengthKm,
            String status,
            String description) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.capacity = capacity;
        this.lengthKm = lengthKm;
        this.status = status;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getType() {
        return type;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public BigDecimal getLengthKm() {
        return lengthKm;
    }

    public String getStatus() {
        return status;
    }

    public String getDescription() {
        return description;
    }
}
