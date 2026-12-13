
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.entity.Lift;
import ro.schiro.backend.dto.LiftDetailsDTO;
import ro.schiro.backend.service.LiftService;

import java.util.List;

@RestController
@RequestMapping("/api/lifts")
public class LiftController {

    private final LiftService liftService;

    public LiftController(LiftService liftService) {
        this.liftService = liftService;
    }

    @GetMapping
    public List<Lift> getAllLifts() {
        return liftService.getAllLifts();
    }

    @GetMapping("/resort/{resortId}")
    public List<LiftDetailsDTO> getLiftsByResortId(
            @PathVariable Long resortId) {
        return liftService.getLiftsByResortId(resortId);
    }

    @GetMapping("/{id}")
    public Lift getLiftById(@PathVariable Long id) {
        return liftService.getLiftById(id);
    }

    @PostMapping
    public Lift createLift(@RequestBody Lift lift) {
        return liftService.createLift(lift);
    }

    @PutMapping("/{id}")
    public Lift updateLift(@PathVariable Long id, @RequestBody Lift lift) {
        return liftService.updateLift(id, lift);
    }

    @DeleteMapping("/{id}")
    public void deleteLift(@PathVariable Long id) {
        liftService.deleteLift(id);
    }
}
