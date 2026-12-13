
package ro.schiro.backend.service;

import org.springframework.stereotype.Service;
import ro.schiro.backend.entity.Slope;
import ro.schiro.backend.repository.SlopeRepository;
import ro.schiro.backend.dto.SlopeDetailsDTO;

import java.util.List;

@Service
public class SlopeService {

    private final SlopeRepository slopeRepository;

    public SlopeService(SlopeRepository slopeRepository) {
        this.slopeRepository = slopeRepository;
    }

    public List<Slope> getAllSlopes() {
        return slopeRepository.findAll();
    }

    public List<SlopeDetailsDTO> getSlopesByResortId(Long resortId) {
        return slopeRepository.findSlopeDetailsByResortId(resortId);
    }

    public Slope getSlopeById(Long id) {
        return slopeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Slope not found with id: " + id));
    }

    public Slope createSlope(Slope slope) {
        return slopeRepository.save(slope);
    }

    public Slope updateSlope(Long id, Slope updatedSlope) {
        Slope slope = getSlopeById(id);

        slope.setResortId(updatedSlope.getResortId());
        slope.setName(updatedSlope.getName());
        slope.setDifficulty(updatedSlope.getDifficulty());
        slope.setLengthKm(updatedSlope.getLengthKm());
        slope.setAltitudeStart(updatedSlope.getAltitudeStart());
        slope.setAltitudeEnd(updatedSlope.getAltitudeEnd());

        return slopeRepository.save(slope);
    }

    public void deleteSlope(Long id) {
        Slope slope = getSlopeById(id);
        slopeRepository.delete(slope);
    }
}
