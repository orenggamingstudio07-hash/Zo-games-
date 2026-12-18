package com.playverse.repository;
import com.playverse.document.AdminAuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AdminAuditLogRepository extends MongoRepository<AdminAuditLog, String> {
    List<AdminAuditLog> findTop100ByOrderByCreatedAtDesc();
}
