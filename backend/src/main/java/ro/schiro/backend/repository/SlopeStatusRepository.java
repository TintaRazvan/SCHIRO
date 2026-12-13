package ro.schiro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.schiro.backend.entity.SlopeStatus;

public interface SlopeStatusRepository extends JpaRepository<SlopeStatus, Long> {
}