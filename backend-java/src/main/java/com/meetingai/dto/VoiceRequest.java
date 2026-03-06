package com.meetingai.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VoiceRequest {
    @NotBlank
    private String text;

    private String language = "en";

    private String provider = "gemini";

    private String voiceName = "Kore";
}
