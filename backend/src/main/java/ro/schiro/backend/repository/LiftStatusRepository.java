package ro.schiro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.schiro.backend.entity.LiftStatus;

public interface LiftStatusRepository extends JpaRepository<LiftStatus, Long> {
}