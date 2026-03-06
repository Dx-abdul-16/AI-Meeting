package com.meetingai.dto;

import lombok.Data;

@Data
public class ChatRequest {
    private String question;
    private String aiProvider = "openai";
}
