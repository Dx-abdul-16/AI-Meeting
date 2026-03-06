package com.meetingai.repository;

import com.meetingai.entity.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    Optional<Meeting> findByMeetingId(String meetingId);

    @Query("SELECT m FROM Meeting m WHERE LOWER(m.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(m.summary) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(m.mostDiscussedTopics) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Meeting> search(String keyword);
}
