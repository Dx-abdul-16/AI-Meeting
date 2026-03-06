package com.meetingai.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LiveSummaryRequest {
    @NotBlank
    private String transcriptChunk;

    private String runningSummary = "";

    private String sourceLanguage = "en";

    private String targetLanguage = "en";

    private String aiProvider = "openai";
}
