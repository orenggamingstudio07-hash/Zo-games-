package com.playverse.repository;
import com.playverse.document.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsernameIgnoreCase(String username);
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByMobile(String mobile);
    Optional<User> findByPlayerId(String playerId);
    boolean existsByUsernameIgnoreCase(String username);
    boolean existsByEmailIgnoreCase(String email);
    Page<User> findByUsernameContainingIgnoreCaseOrDisplayNameContainingIgnoreCase(String u, String d, Pageable pageable);
    List<User> findTop10ByOrderByXpDesc();
    List<User> findTop6ByOrderByOnlineDescLastLoginAtDesc();
}
