package com.meetingai.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class MeetingDetailsResponse {
    private Long id;
    private String meetingId;
    private String title;
    private LocalDate date;
    private String participants;
    private String audioFile;
    private String transcript;
    private String summary;
    private List<String> keyPoints;
    private List<String> decisions;
    private List<ActionItemDto> actionItems;
    private Double productivityScore;
    private String sentiment;
    private Boolean conflictDetected;
    private String catchupSummary;
    private List<String> mostDiscussedTopics;
    private String speakerParticipation;
    private String sourceLanguage;
    private String targetLanguage;
}
