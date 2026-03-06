package com.meetingai.dto;

import lombok.Data;

@Data
public class AnalyticsDto {
    private Double productiveDiscussion;
    private Double offTopicDiscussion;
    private Double silentTime;
    private Double productivityScore;
}
