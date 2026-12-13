
package ro.schiro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.schiro.backend.entity.Slope;
import ro.schiro.backend.dto.SlopeDetailsDTO;

import java.util.List;

public interface SlopeRepository extends JpaRepository<Slope, Long> {

    @Query("""
        SELECT new ro.schiro.backend.dto.SlopeDetailsDTO(
            s.id,
            s.name,
            CAST(s.difficulty AS string),
            s.lengthKm,
            CAST(ss.status AS string),
            ss.description
        )
        FROM Slope s
        LEFT JOIN SlopeStatus ss ON ss.slopeId = s.id
        WHERE s.resortId = :resortId
        AND (
            ss.id IS NULL
            OR NOT EXISTS (
                SELECT newer.id
                FROM SlopeStatus newer
                WHERE newer.slopeId = s.id
                AND (
                    (newer.updatedAt IS NOT NULL AND ss.updatedAt IS NULL)
                    OR newer.updatedAt > ss.updatedAt
                    OR (
                        newer.updatedAt = ss.updatedAt
                        AND newer.id > ss.id
                    )
                    OR (
                        newer.updatedAt IS NULL
                        AND ss.updatedAt IS NULL
                        AND newer.id > ss.id
                    )
                )
            )
        )
        """)
    List<SlopeDetailsDTO> findSlopeDetailsByResortId(
            @Param("resortId") Long resortId
    );
}
