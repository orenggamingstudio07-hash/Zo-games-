package com.playverse.repository;

import com.playverse.document.DiamondBundle;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DiamondBundleRepository extends MongoRepository<DiamondBundle, String> {
    List<DiamondBundle> findByActiveTrueOrderByDisplayOrderAsc();
    List<DiamondBundle> findAllByOrderByDisplayOrderAsc();
}
