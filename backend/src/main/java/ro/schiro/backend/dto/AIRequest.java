package ro.schiro.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record AIRequest(
        @NotBlank(message = "Întrebarea nu poate fi goală")
        String question
) {}