
package ro.schiro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.schiro.backend.entity.Lift;
import ro.schiro.backend.dto.LiftDetailsDTO;

import java.util.List;

public interface LiftRepository extends JpaRepository<Lift, Long> {

    @Query("""
        SELECT new ro.schiro.backend.dto.LiftDetailsDTO(
            l.id,
            l.name,
            CAST(l.type AS string),
            l.capacity,
            l.lengthKm,
            CAST(ls.status AS string),
            ls.description
        )
        FROM Lift l
        LEFT JOIN LiftStatus ls ON ls.liftId = l.id
        WHERE l.resortId = :resortId
        AND (
            ls.id IS NULL
            OR NOT EXISTS (
                SELECT newer.id
                FROM LiftStatus newer
                WHERE newer.liftId = l.id
                AND (
                    (newer.updatedAt IS NOT NULL AND ls.updatedAt IS NULL)
                    OR newer.updatedAt > ls.updatedAt
                    OR (
                        newer.updatedAt = ls.updatedAt
                        AND newer.id > ls.id
                    )
                    OR (
                        newer.updatedAt IS NULL
                        AND ls.updatedAt IS NULL
                        AND newer.id > ls.id
                    )
                )
            )
        )
        """)
    List<LiftDetailsDTO> findLiftDetailsByResortId(
            @Param("resortId") Long resortId
    );
}
