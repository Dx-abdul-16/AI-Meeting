package com.meetingai.client;

import com.meetingai.dto.AiProcessResponse;
import com.meetingai.dto.ChatRequest;
import com.meetingai.dto.ChatResponse;
import com.meetingai.dto.LiveSummaryRequest;
import com.meetingai.dto.LiveSummaryResponse;
import com.meetingai.dto.VoiceRequest;
import com.meetingai.dto.VoiceResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
public class AiServiceClient {

    private final RestTemplate restTemplate;

    @Value("${ai.service.base-url}")
    private String aiServiceBaseUrl;

    public AiServiceClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public AiProcessResponse processMeeting(
            String mediaFilePath,
            String title,
            String participants,
            String sourceLanguage,
            String targetLanguage,
            String aiProvider
    ) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, String> payload = new HashMap<>();
        payload.put("audioFilePath", mediaFilePath);
        payload.put("title", title);
        payload.put("participants", participants);
        payload.put("sourceLanguage", sourceLanguage);
        payload.put("targetLanguage", targetLanguage);
        payload.put("aiProvider", aiProvider == null || aiProvider.isBlank() ? "openai" : aiProvider);

        HttpEntity<Map<String, String>> request = new HttpEntity<>(payload, headers);
        return restTemplate.postForObject(aiServiceBaseUrl + "/api/ai/process", request, AiProcessResponse.class);
    }

    public ChatResponse askChatbot(String question, String context, String aiProvider) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, String> payload = new HashMap<>();
        payload.put("question", question);
        payload.put("context", context);
        payload.put("aiProvider", aiProvider == null || aiProvider.isBlank() ? "openai" : aiProvider);

        HttpEntity<Map<String, String>> request = new HttpEntity<>(payload, headers);
        return restTemplate.postForObject(aiServiceBaseUrl + "/api/ai/chat", request, ChatResponse.class);
    }

    public LiveSummaryResponse summarizeLive(LiveSummaryRequest liveSummaryRequest) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<LiveSummaryRequest> request = new HttpEntity<>(liveSummaryRequest, headers);
        return restTemplate.postForObject(aiServiceBaseUrl + "/api/ai/live-summary", request, LiveSummaryResponse.class);
    }

    public VoiceResponse generateVoice(VoiceRequest voiceRequest) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<VoiceRequest> request = new HttpEntity<>(voiceRequest, headers);
        return restTemplate.postForObject(aiServiceBaseUrl + "/api/ai/voice-over", request, VoiceResponse.class);
    }
}
