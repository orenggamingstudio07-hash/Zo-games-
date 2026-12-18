package com.playverse.repository;
import com.playverse.document.GameCategory;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface GameCategoryRepository extends MongoRepository<GameCategory, String> {
    List<GameCategory> findByActiveTrueOrderByDisplayOrderAsc();
}
