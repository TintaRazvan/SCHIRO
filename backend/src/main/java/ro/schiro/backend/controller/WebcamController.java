
package ro.schiro.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.entity.Webcam;
import ro.schiro.backend.service.WebcamService;

import java.util.List;

@RestController
@RequestMapping("/api/webcams")
public class WebcamController {

    private final WebcamService webcamService;

    public WebcamController(WebcamService webcamService) {
        this.webcamService = webcamService;
    }

    @GetMapping
    public List<Webcam> getAllWebcams() {
        return webcamService.getAllWebcams();
    }

    @GetMapping("/resort/{resortId}")
    public List<Webcam> getActiveWebcamsByResort(
            @PathVariable Long resortId) {
        return webcamService.getActiveWebcamsByResort(resortId);
    }

    @GetMapping("/{id}")
    public Webcam getWebcamById(@PathVariable Long id) {
        return webcamService.getWebcamById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Webcam createWebcam(@RequestBody Webcam webcam) {
        return webcamService.createWebcam(webcam);
    }

    @PutMapping("/{id}")
    public Webcam updateWebcam(
            @PathVariable Long id,
            @RequestBody Webcam webcam) {
        return webcamService.updateWebcam(id, webcam);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteWebcam(@PathVariable Long id) {
        webcamService.deleteWebcam(id);
    }
}
