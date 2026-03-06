package com.meetingai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "analytics")
public class Analytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "meeting_id", nullable = false)
    private Long meetingId;

    @Column(name = "productive_percent")
    private Double productivePercent;

    @Column(name = "off_topic_percent")
    private Double offTopicPercent;

    @Column(name = "silent_percent")
    private Double silentPercent;

    @Column(name = "productivity_score")
    private Double productivityScore;
}
