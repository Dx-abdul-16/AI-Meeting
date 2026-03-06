package com.meetingai.dto;

import lombok.Data;

@Data
public class VoiceResponse {
    private String audioBase64;
    private String mimeType;
    private String provider;
}
