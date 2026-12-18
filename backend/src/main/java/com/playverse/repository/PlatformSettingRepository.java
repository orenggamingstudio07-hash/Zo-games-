package com.playverse.repository;
import com.playverse.document.PlatformSetting;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PlatformSettingRepository extends MongoRepository<PlatformSetting, String> {
}
