package com.meetingai.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardResponse {
    private Long totalMeetings;
    private Long totalTasksAssigned;
    private Double averageProductivityScore;
    private String mostDiscussedTopics;
    private String speakerParticipationOverview;
}
