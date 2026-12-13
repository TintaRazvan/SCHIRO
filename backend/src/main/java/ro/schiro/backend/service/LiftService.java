
package ro.schiro.backend.service;

import org.springframework.stereotype.Service;
import ro.schiro.backend.entity.Lift;
import ro.schiro.backend.repository.LiftRepository;
import ro.schiro.backend.dto.LiftDetailsDTO;

import java.util.List;

@Service
public class LiftService {

    private final LiftRepository liftRepository;

    public LiftService(LiftRepository liftRepository) {
        this.liftRepository = liftRepository;
    }

    public List<Lift> getAllLifts() {
        return liftRepository.findAll();
    }

    public List<LiftDetailsDTO> getLiftsByResortId(Long resortId) {
        return liftRepository.findLiftDetailsByResortId(resortId);
    }

    public Lift getLiftById(Long id) {
        return liftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lift not found with id: " + id));
    }

    public Lift createLift(Lift lift) {
        return liftRepository.save(lift);
    }

    public Lift updateLift(Long id, Lift updatedLift) {
        Lift lift = getLiftById(id);

        lift.setResortId(updatedLift.getResortId());
        lift.setName(updatedLift.getName());
        lift.setType(updatedLift.getType());
        lift.setCapacity(updatedLift.getCapacity());
        lift.setLengthKm(updatedLift.getLengthKm());

        return liftRepository.save(lift);
    }

    public void deleteLift(Long id) {
        Lift lift = getLiftById(id);
        liftRepository.delete(lift);
    }
}
