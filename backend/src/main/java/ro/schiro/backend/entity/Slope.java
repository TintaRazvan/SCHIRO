
package ro.schiro.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "slopes")
public class Slope {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "resort_id", nullable = false)
    private Long resortId;

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Difficulty difficulty;

    @Column(name = "length_km", nullable = false, precision = 6, scale = 2)
    private BigDecimal lengthKm;

    @Column(name = "altitude_start")
    private Integer altitudeStart;

    @Column(name = "altitude_end")
    private Integer altitudeEnd;

    public Slope() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getResortId() {
        return resortId;
    }

    public void setResortId(Long resortId) {
        this.resortId = resortId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Difficulty getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(Difficulty difficulty) {
        this.difficulty = difficulty;
    }

    public BigDecimal getLengthKm() {
        return lengthKm;
    }

    public void setLengthKm(BigDecimal lengthKm) {
        this.lengthKm = lengthKm;
    }

    public Integer getAltitudeStart() {
        return altitudeStart;
    }

    public void setAltitudeStart(Integer altitudeStart) {
        this.altitudeStart = altitudeStart;
    }

    public Integer getAltitudeEnd() {
        return altitudeEnd;
    }

    public void setAltitudeEnd(Integer altitudeEnd) {
        this.altitudeEnd = altitudeEnd;
    }
}
