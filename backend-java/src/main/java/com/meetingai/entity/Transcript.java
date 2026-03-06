package com.meetingai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "transcripts")
public class Transcript {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "meeting_id", nullable = false)
    private Long meetingId;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String transcript;

    @Column(name = "key_points", columnDefinition = "LONGTEXT")
    private String keyPoints;

    @Column(name = "sentiment_label")
    private String sentimentLabel;

    @Column(name = "conflict_detected")
    private Boolean conflictDetected;

    @Column(name = "catchup_summary", columnDefinition = "TEXT")
    private String catchupSummary;
}
