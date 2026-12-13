
package ro.schiro.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import ro.schiro.backend.entity.Price;
import ro.schiro.backend.service.PriceService;

import java.util.List;

@RestController
@RequestMapping("/api/prices")
public class PriceController {

    private final PriceService priceService;

    public PriceController(PriceService priceService) {
        this.priceService = priceService;
    }

    @GetMapping
    public List<Price> getAllPrices() {
        return priceService.getAllPrices();
    }

    @GetMapping("/resort/{resortId}")
    public List<Price> getPricesByResortId(@PathVariable Long resortId) {
        return priceService.getPricesByResortId(resortId);
    }

    @GetMapping("/{id}")
    public Price getPriceById(@PathVariable Long id) {
        return priceService.getPriceById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Price createPrice(@RequestBody Price price) {
        return priceService.createPrice(price);
    }

    @PutMapping("/{id}")
    public Price updatePrice(
            @PathVariable Long id,
            @RequestBody Price price) {
        return priceService.updatePrice(id, price);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePrice(@PathVariable Long id) {
        priceService.deletePrice(id);
    }
}
