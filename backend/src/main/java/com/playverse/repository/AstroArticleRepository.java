package com.playverse.repository;
import com.playverse.document.AstroArticle;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AstroArticleRepository extends MongoRepository<AstroArticle, String> {
    List<AstroArticle> findByZodiacSignIgnoreCase(String zodiacSign);
}
