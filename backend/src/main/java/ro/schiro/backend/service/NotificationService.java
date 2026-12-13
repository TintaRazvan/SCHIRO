
package ro.schiro.backend.service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ro.schiro.backend.entity.Notification;
import ro.schiro.backend.repository.NotificationRepository;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(
            NotificationRepository notificationRepository,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.notificationRepository = notificationRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public void notifyResortUsers(
            Long resortId,
            String type,
            Long itemId,
            String status,
            String description
    ) {
        String itemType = type.equals("SLOPE") ? "pârtiei" : "instalației";

        String message = "Statusul " + itemType + " cu ID "
                + itemId + " a fost modificat: " + status;

        if (description != null && !description.isBlank()) {
            message += ". " + description;
        }

        Notification notification = new Notification();
        notification.setMessage(message);

        Notification saved = notificationRepository.save(notification);

        messagingTemplate.convertAndSend(
                "/topic/notifications",
                saved
        );
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }
}
