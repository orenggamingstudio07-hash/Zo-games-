package com.playverse.repository;
import com.playverse.document.*;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface VideoRepository extends MongoRepository<Video, String> {
    List<Video> findByCategoryIgnoreCase(String category);
}
