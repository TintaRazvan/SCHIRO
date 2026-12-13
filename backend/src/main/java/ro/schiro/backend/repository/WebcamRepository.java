
package ro.schiro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ro.schiro.backend.entity.Webcam;

import java.util.List;

@Repository
public interface WebcamRepository extends JpaRepository<Webcam, Long> {

    List<Webcam> findByResortIdAndIsActiveTrue(Long resortId);
}
