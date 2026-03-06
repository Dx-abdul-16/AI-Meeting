package com.meetingai.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MeetingUploadRequest {
    @NotBlank
    private String title;

    @NotBlank
    private String participants;

    private String mediaFilePath;

    private String sourceLanguage = "en";

    private String targetLanguage = "en";

    private String aiProvider = "openai";
}
