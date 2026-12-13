
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;

import ro.schiro.backend.entity.Resort;
import ro.schiro.backend.entity.Difficulty;
import ro.schiro.backend.entity.OperationalStatus;

import ro.schiro.backend.service.ResortService;

import ro.schiro.backend.dto.SlopeDetailsDTO;
import ro.schiro.backend.dto.LiftDetailsDTO;
import ro.schiro.backend.dto.ResortSummaryDTO;

import java.util.List;

@RestController
@RequestMapping("/api/resorts")
public class ResortController {

    private final ResortService resortService;

    public ResortController(ResortService resortService) {
        this.resortService = resortService;
    }

    @GetMapping
    public List<Resort> getAllResorts() {
        return resortService.getAllResorts();
    }

    @GetMapping("/{id}")
    public Resort getResortById(@PathVariable Long id) {
        return resortService.getResortById(id);
    }

    @PostMapping
    public Resort createResort(@RequestBody Resort resort) {
        return resortService.createResort(resort);
    }

    @PutMapping("/{id}")
    public Resort updateResort(
            @PathVariable Long id,
            @RequestBody Resort resort) {

        return resortService.updateResort(id, resort);
    }

    @DeleteMapping("/{id}")
    public void deleteResort(@PathVariable Long id) {
        resortService.deleteResort(id);
    }

    @GetMapping("/{id}/slopes")
    public List<SlopeDetailsDTO> getResortSlopes(@PathVariable Long id) {
        return resortService.getSlopeDetailsByResortId(id);
    }

    @GetMapping("/{id}/lifts")
    public List<LiftDetailsDTO> getResortLifts(@PathVariable Long id) {
        return resortService.getLiftDetailsByResortId(id);
    }

    @GetMapping("/search")
    public List<Resort> searchResorts(
            @RequestParam(required = false) String county,
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) OperationalStatus status) {

        return resortService.searchResorts(
                county,
                difficulty,
                status
        );
    }

    @GetMapping("/{id}/summary")
    public ResortSummaryDTO getResortSummary(@PathVariable Long id) {
        return resortService.getResortSummary(id);
    }

    @GetMapping("/compare")
    public List<ResortSummaryDTO> compareResorts(
            @RequestParam List<Long> ids) {

        return resortService.compareResorts(ids);
    }
}
