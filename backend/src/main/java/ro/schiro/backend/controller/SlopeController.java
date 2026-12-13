
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.entity.Slope;
import ro.schiro.backend.dto.SlopeDetailsDTO;
import ro.schiro.backend.service.SlopeService;

import java.util.List;

@RestController
@RequestMapping("/api/slopes")
public class SlopeController {

    private final SlopeService slopeService;

    public SlopeController(SlopeService slopeService) {
        this.slopeService = slopeService;
    }

    @GetMapping
    public List<Slope> getAllSlopes() {
        return slopeService.getAllSlopes();
    }

    @GetMapping("/resort/{resortId}")
    public List<SlopeDetailsDTO> getSlopesByResortId(
            @PathVariable Long resortId) {
        return slopeService.getSlopesByResortId(resortId);
    }

    @GetMapping("/{id}")
    public Slope getSlopeById(@PathVariable Long id) {
        return slopeService.getSlopeById(id);
    }

    @PostMapping
    public Slope createSlope(@RequestBody Slope slope) {
        return slopeService.createSlope(slope);
    }

    @PutMapping("/{id}")
    public Slope updateSlope(@PathVariable Long id, @RequestBody Slope slope) {
        return slopeService.updateSlope(id, slope);
    }

    @DeleteMapping("/{id}")
    public void deleteSlope(@PathVariable Long id) {
        slopeService.deleteSlope(id);
    }
}
