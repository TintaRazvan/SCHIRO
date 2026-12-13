
package ro.schiro.backend.service;

import org.springframework.stereotype.Service;
import ro.schiro.backend.dto.DashboardSummaryDTO;
import ro.schiro.backend.entity.*;
import ro.schiro.backend.repository.*;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class DashboardService {

    private final ResortRepository resortRepository;
    private final SlopeRepository slopeRepository;
    private final LiftRepository liftRepository;
    private final SlopeStatusRepository slopeStatusRepository;
    private final LiftStatusRepository liftStatusRepository;

    public DashboardService(
            ResortRepository resortRepository,
            SlopeRepository slopeRepository,
            LiftRepository liftRepository,
            SlopeStatusRepository slopeStatusRepository,
            LiftStatusRepository liftStatusRepository
    ) {
        this.resortRepository = resortRepository;
        this.slopeRepository = slopeRepository;
        this.liftRepository = liftRepository;
        this.slopeStatusRepository = slopeStatusRepository;
        this.liftStatusRepository = liftStatusRepository;
    }

    public DashboardSummaryDTO getSummary() {

        LocalDateTime cutoff = LocalDateTime.now().minusHours(24);

        Map<Long, Long> slopeResorts = new HashMap<>();
        Map<Long, Long> liftResorts = new HashMap<>();

        for (Slope slope : slopeRepository.findAll()) {
            slopeResorts.put(slope.getId(), slope.getResortId());
        }

        for (Lift lift : liftRepository.findAll()) {
            liftResorts.put(lift.getId(), lift.getResortId());
        }

        Map<Long, SlopeStatus> latestSlopeStatuses = new HashMap<>();

        for (SlopeStatus status : slopeStatusRepository.findAll()) {
            latestSlopeStatuses.merge(
                    status.getSlopeId(),
                    status,
                    (oldStatus, newStatus) ->
                            isNewer(
                                    newStatus.getUpdatedAt(),
                                    newStatus.getId(),
                                    oldStatus.getUpdatedAt(),
                                    oldStatus.getId()
                            ) ? newStatus : oldStatus
            );
        }

        Map<Long, LiftStatus> latestLiftStatuses = new HashMap<>();

        for (LiftStatus status : liftStatusRepository.findAll()) {
            latestLiftStatuses.merge(
                    status.getLiftId(),
                    status,
                    (oldStatus, newStatus) ->
                            isNewer(
                                    newStatus.getUpdatedAt(),
                                    newStatus.getId(),
                                    oldStatus.getUpdatedAt(),
                                    oldStatus.getId()
                            ) ? newStatus : oldStatus
            );
        }

        long totalSlopes = slopeResorts.size();
        long openSlopes = 0;
        long unavailableSlopes = 0;
        long unknownSlopes = 0;
        long activeLifts = 0;

        boolean slopeDataCurrent = false;
        boolean liftDataCurrent = false;

        Set<Long> monitoredResorts = new HashSet<>();

        LocalDateTime lastUpdatedAt = null;

        // Numărăm fiecare pârtie folosind ultimul status cunoscut.
        for (Map.Entry<Long, Long> entry : slopeResorts.entrySet()) {

            Long slopeId = entry.getKey();
            Long resortId = entry.getValue();

            SlopeStatus status = latestSlopeStatuses.get(slopeId);

            if (status == null
                    || status.getStatus() == null
                    || status.getStatus() == OperationalStatus.UNKNOWN) {
                unknownSlopes++;
                continue;
            }

            lastUpdatedAt = latestDate(
                    lastUpdatedAt,
                    status.getUpdatedAt()
            );

            monitoredResorts.add(resortId);

            // Verificăm separat dacă datele sunt actualizate.
            if (status.getUpdatedAt() != null
                    && !status.getUpdatedAt().isBefore(cutoff)) {
                slopeDataCurrent = true;
            }

            if (status.getStatus() == OperationalStatus.OPEN) {
                openSlopes++;
            } else if (
                    status.getStatus() == OperationalStatus.CLOSED
                            || status.getStatus() == OperationalStatus.MAINTENANCE
            ) {
                unavailableSlopes++;
            } else {
                unknownSlopes++;
            }
        }

        // Numărăm instalațiile după ultimul status cunoscut.
        for (LiftStatus status : latestLiftStatuses.values()) {

            if (status.getStatus() == null
                    || status.getStatus() == OperationalStatus.UNKNOWN) {
                continue;
            }

            lastUpdatedAt = latestDate(
                    lastUpdatedAt,
                    status.getUpdatedAt()
            );

            Long resortId = liftResorts.get(status.getLiftId());

            if (resortId == null) {
                continue;
            }

            monitoredResorts.add(resortId);

            if (status.getUpdatedAt() != null
                    && !status.getUpdatedAt().isBefore(cutoff)) {
                liftDataCurrent = true;
            }

            if (status.getStatus() == OperationalStatus.OPEN) {
                activeLifts++;
            }
        }

        return new DashboardSummaryDTO(
                openSlopes,
                unavailableSlopes,
                unknownSlopes,
                totalSlopes,
                activeLifts,
                monitoredResorts.size(),
                resortRepository.count(),
                lastUpdatedAt,
                slopeDataCurrent,
                liftDataCurrent
        );
    }

    private boolean isNewer(
            LocalDateTime candidateDate,
            Long candidateId,
            LocalDateTime currentDate,
            Long currentId
    ) {
        if (candidateDate == null && currentDate != null) {
            return false;
        }

        if (candidateDate != null && currentDate == null) {
            return true;
        }

        if (candidateDate != null) {
            int comparison = candidateDate.compareTo(currentDate);

            if (comparison != 0) {
                return comparison > 0;
            }
        }

        return candidateId > currentId;
    }

    private LocalDateTime latestDate(
            LocalDateTime first,
            LocalDateTime second
    ) {
        if (first == null) {
            return second;
        }

        if (second == null) {
            return first;
        }

        return first.isAfter(second) ? first : second;
    }
}
