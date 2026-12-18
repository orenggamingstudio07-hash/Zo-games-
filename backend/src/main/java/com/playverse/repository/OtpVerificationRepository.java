package com.playverse.repository;
import com.playverse.document.OtpVerification;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface OtpVerificationRepository extends MongoRepository<OtpVerification, String> {
    Optional<OtpVerification> findTopByMobileAndConsumedFalseOrderByCreatedAtDesc(String mobile);
}
