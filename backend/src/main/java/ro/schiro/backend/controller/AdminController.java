
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/check")
    public Map<String, Object> checkAuthentication() {
        return Map.of(
                "authenticated", true,
                "role", "ADMIN",
                "message", "Administrator autentificat cu succes."
        );
    }
}
