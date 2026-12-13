
package ro.schiro.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import ro.schiro.backend.entity.Resort;
import ro.schiro.backend.entity.Difficulty;
import ro.schiro.backend.entity.OperationalStatus;

import ro.schiro.backend.repository.ResortRepository;
import ro.schiro.backend.repository.SlopeRepository;
import ro.schiro.backend.repository.LiftRepository;

import ro.schiro.backend.dto.SlopeDetailsDTO;
import ro.schiro.backend.dto.LiftDetailsDTO;
import ro.schiro.backend.dto.ResortSummaryDTO;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ResortService {

    private final ResortRepository resortRepository;
    private final SlopeRepository slopeRepository;
    private final LiftRepository liftRepository;

    public ResortService(
            ResortRepository resortRepository,
            SlopeRepository slopeRepository,
            LiftRepository liftRepository) {

        this.resortRepository = resortRepository;
        this.slopeRepository = slopeRepository;
        this.liftRepository = liftRepository;
    }

    public List<Resort> getAllResorts() {
        return resortRepository.findAll();
    }

    public Resort getResortById(Long id) {
        return resortRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resort not found with id: " + id
                ));
    }

    public Resort createResort(Resort resort) {
        resort.setCreatedAt(LocalDateTime.now());
        return resortRepository.save(resort);
    }

    public Resort updateResort(Long id, Resort updatedResort) {
        Resort resort = getResortById(id);

        resort.setName(updatedResort.getName());
        resort.setCounty(updatedResort.getCounty());
        resort.setLatitude(updatedResort.getLatitude());
        resort.setLongitude(updatedResort.getLongitude());
        resort.setDescription(updatedResort.getDescription());

        return resortRepository.save(resort);
    }

    public void deleteResort(Long id) {
        Resort resort = getResortById(id);
        resortRepository.delete(resort);
    }

    public List<SlopeDetailsDTO> getSlopeDetailsByResortId(Long resortId) {
        return slopeRepository.findSlopeDetailsByResortId(resortId);
    }

    public List<LiftDetailsDTO> getLiftDetailsByResortId(Long resortId) {
        return liftRepository.findLiftDetailsByResortId(resortId);
    }

    public List<Resort> searchResorts(
            String county,
            Difficulty difficulty,
            OperationalStatus status) {

        return resortRepository.searchResorts(
                county,
                difficulty,
                status
        );
    }

    public ResortSummaryDTO getResortSummary(Long resortId) {
        return resortRepository.findSummaryByResortId(resortId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resort not found with id: " + resortId
                ));
    }

    public List<ResortSummaryDTO> compareResorts(List<Long> ids) {

        if (ids == null || ids.size() < 2) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least two resorts are required for comparison."
            );
        }

        if (ids.size() > 5) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A maximum of five resorts can be compared."
            );
        }

        if (ids.stream().distinct().count() != ids.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duplicate resort IDs are not allowed."
            );
        }

        return ids.stream()
                .map(this::getResortSummary)
                .toList();
    }
}
