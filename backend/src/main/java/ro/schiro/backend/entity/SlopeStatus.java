
package ro.schiro.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "slope_status")
public class SlopeStatus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "slope_id", nullable = false)
    private Long slopeId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OperationalStatus status;

    private String description;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    public SlopeStatus() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSlopeId() { return slopeId; }
    public void setSlopeId(Long slopeId) { this.slopeId = slopeId; }

    public OperationalStatus getStatus() { return status; }
    public void setStatus(OperationalStatus status) { this.status = status; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
