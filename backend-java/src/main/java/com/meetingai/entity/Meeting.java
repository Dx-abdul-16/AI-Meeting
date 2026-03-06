package com.meetingai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "meetings")
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "meeting_id", nullable = false, unique = true)
    private String meetingId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private LocalDate date;

    @Column(columnDefinition = "TEXT")
    private String participants;

    @Column(name = "audio_file")
    private String audioFile;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "productivity_score")
    private Double productivityScore;

    @Column(name = "most_discussed_topics", columnDefinition = "TEXT")
    private String mostDiscussedTopics;

    @Column(name = "speaker_participation", columnDefinition = "TEXT")
    private String speakerParticipation;

    @Column(name = "source_language", length = 20)
    private String sourceLanguage = "en";

    @Column(name = "target_language", length = 20)
    private String targetLanguage = "en";

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
