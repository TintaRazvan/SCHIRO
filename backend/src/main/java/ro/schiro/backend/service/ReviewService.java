
package ro.schiro.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import ro.schiro.backend.entity.Review;
import ro.schiro.backend.repository.ReviewRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public ReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public List<Review> getAllReviews() {
        return reviewRepository.findAll();
    }

    public Review getReviewById(Long id) {
        return reviewRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found with id: " + id
                ));
    }

    public List<Review> getReviewsByResortId(Long resortId) {
        return reviewRepository.findByResortId(resortId);
    }

    public Review createReview(Review review) {
        validateReview(review);

        review.setAuthorName(review.getAuthorName().trim());
        review.setCreatedAt(LocalDateTime.now());

        return reviewRepository.save(review);
    }

    public Review updateReview(Long id, Review updatedReview) {
        Review review = getReviewById(id);

        validateReview(updatedReview);

        review.setResortId(updatedReview.getResortId());
        review.setAuthorName(updatedReview.getAuthorName().trim());
        review.setRating(updatedReview.getRating());
        review.setComment(updatedReview.getComment());

        return reviewRepository.save(review);
    }

    public void deleteReview(Long id) {
        Review review = getReviewById(id);
        reviewRepository.delete(review);
    }

    private void validateReview(Review review) {
        if (review.getAuthorName() == null
                || review.getAuthorName().isBlank()
                || review.getAuthorName().trim().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Author name must contain between 1 and 100 characters."
            );
        }

        if (review.getResortId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resort ID is required."
            );
        }

        if (review.getRating() == null
                || review.getRating() < 1
                || review.getRating() > 5) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rating must be between 1 and 5."
            );
        }
    }
}
