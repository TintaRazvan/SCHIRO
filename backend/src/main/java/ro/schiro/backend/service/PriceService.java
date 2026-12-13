
package ro.schiro.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ro.schiro.backend.entity.Price;
import ro.schiro.backend.repository.PriceRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PriceService {

    private final PriceRepository priceRepository;

    public PriceService(PriceRepository priceRepository) {
        this.priceRepository = priceRepository;
    }

    public List<Price> getAllPrices() {
        return priceRepository.findAll();
    }

    public Price getPriceById(Long id) {
        return priceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Price not found with id: " + id
                ));
    }

    public Price createPrice(Price price) {
        price.setCreatedAt(LocalDateTime.now());
        return priceRepository.save(price);
    }
    public List<Price> getPricesByResortId(Long resortId) {
        return priceRepository.findByResortId(resortId);
    }

    public Price updatePrice(Long id, Price updatedPrice) {
        Price price = getPriceById(id);

        price.setResortId(updatedPrice.getResortId());
        price.setTicketType(updatedPrice.getTicketType());
        price.setPrice(updatedPrice.getPrice());
        price.setValidDate(updatedPrice.getValidDate());

        return priceRepository.save(price);
    }

    public void deletePrice(Long id) {
        Price price = getPriceById(id);
        priceRepository.delete(price);
    }
}
