
package ro.schiro.backend.repository;

import ro.schiro.backend.entity.Resort;
import ro.schiro.backend.entity.Slope;
import ro.schiro.backend.entity.SlopeStatus;
import ro.schiro.backend.entity.Lift;
import ro.schiro.backend.entity.LiftStatus;
import ro.schiro.backend.entity.Difficulty;
import ro.schiro.backend.entity.OperationalStatus;

import ro.schiro.backend.dto.ResortSummaryDTO;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ResortRepository extends JpaRepository<Resort, Long> {

    @Query("""
        SELECT r FROM Resort r
        WHERE (:county IS NULL OR LOWER(r.county) = LOWER(:county))
        AND (
            :difficulty IS NULL OR
            EXISTS (
                SELECT s.id FROM Slope s
                WHERE s.resortId = r.id
                AND s.difficulty = :difficulty
            )
        )
        AND (
            :status IS NULL OR
            EXISTS (
                SELECT ss.id FROM SlopeStatus ss
                JOIN Slope s2 ON ss.slopeId = s2.id
                WHERE s2.resortId = r.id
                AND ss.status = :status
            )
        )
    """)
    List<Resort> searchResorts(
            @Param("county") String county,
            @Param("difficulty") Difficulty difficulty,
            @Param("status") OperationalStatus status
    );

    @Query("""
        SELECT new ro.schiro.backend.dto.ResortSummaryDTO(
            r.id,
            r.name,
            r.county,

            (SELECT COUNT(s.id)
             FROM Slope s
             WHERE s.resortId = r.id),

            (SELECT COUNT(s.id)
             FROM Slope s
             JOIN SlopeStatus ss ON ss.slopeId = s.id
             WHERE s.resortId = r.id
             AND ss.status = ro.schiro.backend.entity.OperationalStatus.OPEN),

            (SELECT COUNT(s.id)
             FROM Slope s
             JOIN SlopeStatus ss ON ss.slopeId = s.id
             WHERE s.resortId = r.id
             AND ss.status = ro.schiro.backend.entity.OperationalStatus.CLOSED),

            (SELECT COUNT(s.id)
             FROM Slope s
             JOIN SlopeStatus ss ON ss.slopeId = s.id
             WHERE s.resortId = r.id
             AND ss.status = ro.schiro.backend.entity.OperationalStatus.MAINTENANCE),

            (SELECT COUNT(l.id)
             FROM Lift l
             WHERE l.resortId = r.id),

            (SELECT COUNT(l.id)
             FROM Lift l
             JOIN LiftStatus ls ON ls.liftId = l.id
             WHERE l.resortId = r.id
             AND ls.status = ro.schiro.backend.entity.OperationalStatus.OPEN),

            (SELECT COUNT(l.id)
             FROM Lift l
             JOIN LiftStatus ls ON ls.liftId = l.id
             WHERE l.resortId = r.id
             AND ls.status = ro.schiro.backend.entity.OperationalStatus.CLOSED),

            (SELECT COUNT(l.id)
             FROM Lift l
             JOIN LiftStatus ls ON ls.liftId = l.id
             WHERE l.resortId = r.id
             AND ls.status = ro.schiro.backend.entity.OperationalStatus.MAINTENANCE),

            (SELECT w.temperature
             FROM WeatherData w
             WHERE w.resortId = r.id
             AND w.recordedAt = (
                 SELECT MAX(w2.recordedAt)
                 FROM WeatherData w2
                 WHERE w2.resortId = r.id
             )),

            (SELECT w.snowfall
             FROM WeatherData w
             WHERE w.resortId = r.id
             AND w.recordedAt = (
                 SELECT MAX(w2.recordedAt)
                 FROM WeatherData w2
                 WHERE w2.resortId = r.id
             )),

            (SELECT w.windSpeed
             FROM WeatherData w
             WHERE w.resortId = r.id
             AND w.recordedAt = (
                 SELECT MAX(w2.recordedAt)
                 FROM WeatherData w2
                 WHERE w2.resortId = r.id
             )),

            (SELECT MAX(w.recordedAt)
             FROM WeatherData w
             WHERE w.resortId = r.id),

            (SELECT MIN(p.price)
             FROM Price p
             WHERE p.resortId = r.id),

            (SELECT MAX(p.price)
             FROM Price p
             WHERE p.resortId = r.id)
        )
        FROM Resort r
        WHERE r.id = :resortId
    """)
    Optional<ResortSummaryDTO> findSummaryByResortId(
            @Param("resortId") Long resortId
    );
}
