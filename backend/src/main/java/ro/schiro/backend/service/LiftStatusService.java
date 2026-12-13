
package ro.schiro.backend.service;

import org.springframework.stereotype.Service;
import ro.schiro.backend.entity.Lift;
import ro.schiro.backend.entity.LiftStatus;
import ro.schiro.backend.repository.LiftRepository;
import ro.schiro.backend.repository.LiftStatusRepository;

import java.util.List;

@Service
public class LiftStatusService {

    private final LiftStatusRepository repository;
    private final LiftRepository liftRepository;
    private final WebSocketNotificationService webSocketNotificationService;
    private final NotificationService notificationService;

    public LiftStatusService(
            LiftStatusRepository repository,
            LiftRepository liftRepository,
            WebSocketNotificationService webSocketNotificationService,
            NotificationService notificationService
    ) {
        this.repository = repository;
        this.liftRepository = liftRepository;
        this.webSocketNotificationService = webSocketNotificationService;
        this.notificationService = notificationService;
    }

    public List<LiftStatus> getAll() {
        return repository.findAll();
    }

    public LiftStatus getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lift status not found: " + id));
    }

    public LiftStatus create(LiftStatus status) {
        LiftStatus saved = repository.save(status);
        sendNotifications(saved);

        return saved;
    }

    public LiftStatus update(Long id, LiftStatus updated) {
        LiftStatus status = getById(id);

        status.setLiftId(updated.getLiftId());
        status.setStatus(updated.getStatus());
        status.setDescription(updated.getDescription());

        LiftStatus saved = repository.save(status);
        sendNotifications(saved);

        return saved;
    }

    private void sendNotifications(LiftStatus status) {
        Lift lift = liftRepository.findById(status.getLiftId())
                .orElseThrow(() -> new RuntimeException(
                        "Lift not found: " + status.getLiftId()
                ));

        webSocketNotificationService.sendStatusUpdate(
                "LIFT",
                status.getLiftId(),
                status.getStatus().toString(),
                status.getDescription()
        );

        notificationService.notifyResortUsers(
                lift.getResortId(),
                "LIFT",
                status.getLiftId(),
                status.getStatus().toString(),
                status.getDescription()
        );
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }
}
