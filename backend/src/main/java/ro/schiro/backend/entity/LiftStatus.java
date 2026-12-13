
package ro.schiro.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lift_status")
public class LiftStatus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lift_id", nullable = false)
    private Long liftId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OperationalStatus status;

    private String description;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    public LiftStatus() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getLiftId() { return liftId; }
    public void setLiftId(Long liftId) { this.liftId = liftId; }

    public OperationalStatus getStatus() { return status; }
    public void setStatus(OperationalStatus status) { this.status = status; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
