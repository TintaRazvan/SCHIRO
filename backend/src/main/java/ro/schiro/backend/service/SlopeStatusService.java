
package ro.schiro.backend.service;

import org.springframework.stereotype.Service;
import ro.schiro.backend.entity.Slope;
import ro.schiro.backend.entity.SlopeStatus;
import ro.schiro.backend.repository.SlopeRepository;
import ro.schiro.backend.repository.SlopeStatusRepository;

import java.util.List;

@Service
public class SlopeStatusService {

    private final SlopeStatusRepository repository;
    private final SlopeRepository slopeRepository;
    private final WebSocketNotificationService webSocketNotificationService;
    private final NotificationService notificationService;

    public SlopeStatusService(
            SlopeStatusRepository repository,
            SlopeRepository slopeRepository,
            WebSocketNotificationService webSocketNotificationService,
            NotificationService notificationService
    ) {
        this.repository = repository;
        this.slopeRepository = slopeRepository;
        this.webSocketNotificationService = webSocketNotificationService;
        this.notificationService = notificationService;
    }

    public List<SlopeStatus> getAll() {
        return repository.findAll();
    }

    public SlopeStatus getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Slope status not found: " + id));
    }

    public SlopeStatus create(SlopeStatus status) {
        SlopeStatus saved = repository.save(status);
        sendNotifications(saved);

        return saved;
    }

    public SlopeStatus update(Long id, SlopeStatus updated) {
        SlopeStatus status = getById(id);

        status.setSlopeId(updated.getSlopeId());
        status.setStatus(updated.getStatus());
        status.setDescription(updated.getDescription());

        SlopeStatus saved = repository.save(status);
        sendNotifications(saved);

        return saved;
    }

    private void sendNotifications(SlopeStatus status) {
        Slope slope = slopeRepository.findById(status.getSlopeId())
                .orElseThrow(() -> new RuntimeException(
                        "Slope not found: " + status.getSlopeId()
                ));

        webSocketNotificationService.sendStatusUpdate(
                "SLOPE",
                status.getSlopeId(),
                status.getStatus().toString(),
                status.getDescription()
        );

        notificationService.notifyResortUsers(
                slope.getResortId(),
                "SLOPE",
                status.getSlopeId(),
                status.getStatus().toString(),
                status.getDescription()
        );
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }
}
