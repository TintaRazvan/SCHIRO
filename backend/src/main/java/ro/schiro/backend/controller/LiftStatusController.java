
package ro.schiro.backend.controller;

import org.springframework.web.bind.annotation.*;
import ro.schiro.backend.entity.LiftStatus;
import ro.schiro.backend.service.LiftStatusService;

import java.util.List;

@RestController
@RequestMapping("/api/lift-status")
public class LiftStatusController {

    private final LiftStatusService service;

    public LiftStatusController(LiftStatusService service) {
        this.service = service;
    }

    @GetMapping
    public List<LiftStatus> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public LiftStatus getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public LiftStatus create(@RequestBody LiftStatus status) {
        return service.create(status);
    }

    @PutMapping("/{id}")
    public LiftStatus update(@PathVariable Long id, @RequestBody LiftStatus status) {
        return service.update(id, status);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
