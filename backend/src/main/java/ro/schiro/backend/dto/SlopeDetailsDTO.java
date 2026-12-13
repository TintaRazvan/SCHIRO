
package ro.schiro.backend.dto;

import java.math.BigDecimal;

public class SlopeDetailsDTO {

    private Long id;
    private String name;
    private String difficulty;
    private BigDecimal lengthKm;
    private String status;
    private String description;

    public SlopeDetailsDTO(
            Long id,
            String name,
            String difficulty,
            BigDecimal lengthKm,
            String status,
            String description) {
        this.id = id;
        this.name = name;
        this.difficulty = difficulty;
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

    public String getDifficulty() {
        return difficulty;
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
