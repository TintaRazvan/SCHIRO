package ro.schiro.backend.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.dto.AIRequest;
import ro.schiro.backend.dto.AIResponse;
import ro.schiro.backend.service.AIService;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/ask")
    public AIResponse ask(@Valid @RequestBody AIRequest request) {
        String answer = aiService.ask(request.question());
        return new AIResponse(answer);
    }
}