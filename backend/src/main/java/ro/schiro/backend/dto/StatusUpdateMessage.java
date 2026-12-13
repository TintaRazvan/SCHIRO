
package ro.schiro.backend.dto;

import java.time.LocalDateTime;

public record StatusUpdateMessage(
        String type,
        Long itemId,
        String status,
        String description,
        LocalDateTime timestamp
) {
}
