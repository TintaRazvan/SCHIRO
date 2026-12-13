
package ro.schiro.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "lifts")
public class Lift {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "resort_id", nullable = false)
    private Long resortId;

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LiftType type;

    private Integer capacity;

    @Column(name = "length_km", precision = 6, scale = 2)
    private BigDecimal lengthKm;

    public Lift() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getResortId() { return resortId; }
    public void setResortId(Long resortId) { this.resortId = resortId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public LiftType getType() { return type; }
    public void setType(LiftType type) { this.type = type; }

    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }

    public BigDecimal getLengthKm() { return lengthKm; }
    public void setLengthKm(BigDecimal lengthKm) { this.lengthKm = lengthKm; }
}
