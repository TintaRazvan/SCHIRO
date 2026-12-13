
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.entity.Notification;
import ro.schiro.backend.service.NotificationService;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<Notification> getNotifications() {
        return notificationService.getAllNotifications();
    }
}
