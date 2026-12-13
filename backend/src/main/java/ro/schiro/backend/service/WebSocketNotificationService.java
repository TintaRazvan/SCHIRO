
package ro.schiro.backend.service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import ro.schiro.backend.dto.StatusUpdateMessage;

import java.time.LocalDateTime;

@Service
public class WebSocketNotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketNotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendStatusUpdate(
            String type,
            Long itemId,
            String status,
            String description
    ) {
        StatusUpdateMessage message = new StatusUpdateMessage(
                type,
                itemId,
                status,
                description,
                LocalDateTime.now()
        );

        messagingTemplate.convertAndSend("/topic/status-updates", message);
    }
}
