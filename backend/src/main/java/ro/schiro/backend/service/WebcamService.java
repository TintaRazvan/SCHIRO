
package ro.schiro.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import ro.schiro.backend.entity.Webcam;
import ro.schiro.backend.repository.WebcamRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WebcamService {

    private final WebcamRepository webcamRepository;

    public WebcamService(WebcamRepository webcamRepository) {
        this.webcamRepository = webcamRepository;
    }

    public List<Webcam> getAllWebcams() {
        return webcamRepository.findAll();
    }

    public List<Webcam> getActiveWebcamsByResort(Long resortId) {
        return webcamRepository.findByResortIdAndIsActiveTrue(resortId);
    }

    public Webcam getWebcamById(Long id) {
        return webcamRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Webcam not found with id: " + id
                ));
    }

    public Webcam createWebcam(Webcam webcam) {
        webcam.setCreatedAt(LocalDateTime.now());

        if (webcam.getIsActive() == null) {
            webcam.setIsActive(true);
        }

        return webcamRepository.save(webcam);
    }

    public Webcam updateWebcam(Long id, Webcam updatedWebcam) {
        Webcam webcam = getWebcamById(id);

        webcam.setResortId(updatedWebcam.getResortId());
        webcam.setName(updatedWebcam.getName());
        webcam.setUrl(updatedWebcam.getUrl());
        webcam.setIsActive(updatedWebcam.getIsActive());

        return webcamRepository.save(webcam);
    }

    public void deleteWebcam(Long id) {
        Webcam webcam = getWebcamById(id);
        webcamRepository.delete(webcam);
    }
}
