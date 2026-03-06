package com.meetingai.repository;

import com.meetingai.entity.Analytics;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {
    Optional<Analytics> findByMeetingId(Long meetingId);
}
