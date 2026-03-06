package com.meetingai.dto;

import lombok.Data;

import java.util.List;

@Data
public class AiProcessResponse {
    private String generatedTitle;
    private String transcript;
    private String summary;
    private List<String> keyPoints;
    private List<String> decisions;
    private List<ActionItemDto> actionItems;
    private AnalyticsDto analytics;
    private String sentiment;
    private Boolean conflictDetected;
    private String catchupSummary;
    private List<String> mostDiscussedTopics;
    private String speakerParticipation;
    private String sourceLanguage;
    private String targetLanguage;
}
