
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.entity.SlopeStatus;
import ro.schiro.backend.service.SlopeStatusService;

import java.util.List;

@RestController
@RequestMapping("/api/slope-status")
public class SlopeStatusController {

    private final SlopeStatusService service;

    public SlopeStatusController(SlopeStatusService service) {
        this.service = service;
    }

    @GetMapping
    public List<SlopeStatus> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public SlopeStatus getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public SlopeStatus create(@RequestBody SlopeStatus status) {
        return service.create(status);
    }

    @PutMapping("/{id}")
    public SlopeStatus update(@PathVariable Long id, @RequestBody SlopeStatus status) {
        return service.update(id, status);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
