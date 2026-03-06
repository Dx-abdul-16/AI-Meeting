package com.meetingai.controller;

import com.meetingai.dto.ChatRequest;
import com.meetingai.dto.ChatResponse;
import com.meetingai.dto.DashboardResponse;
import com.meetingai.dto.LiveSummaryRequest;
import com.meetingai.dto.LiveSummaryResponse;
import com.meetingai.dto.MeetingDetailsResponse;
import com.meetingai.dto.MeetingUploadRequest;
import com.meetingai.dto.VoiceRequest;
import com.meetingai.dto.VoiceResponse;
import com.meetingai.service.MeetingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    @PostMapping("/upload")
    public MeetingDetailsResponse uploadMeeting(@Valid @RequestBody MeetingUploadRequest request) {
        return meetingService.uploadAndAnalyze(request);
    }

    @PostMapping(value = "/upload-media", consumes = {"multipart/form-data"})
    public MeetingDetailsResponse uploadMeetingMedia(
            @RequestParam("title") @NotBlank String title,
            @RequestParam("participants") @NotBlank String participants,
            @RequestParam(value = "sourceLanguage", defaultValue = "en") String sourceLanguage,
            @RequestParam(value = "targetLanguage", defaultValue = "en") String targetLanguage,
            @RequestParam(value = "aiProvider", defaultValue = "openai") String aiProvider,
            @RequestPart("mediaFile") MultipartFile mediaFile
    ) {
        return meetingService.uploadAndAnalyzeMedia(title, participants, sourceLanguage, targetLanguage, aiProvider, mediaFile);
    }

    @GetMapping
    public List<MeetingDetailsResponse> getMeetings() {
        return meetingService.getAllMeetings();
    }

    @GetMapping("/{meetingId}")
    public MeetingDetailsResponse getMeeting(@PathVariable Long meetingId) {
        return meetingService.getMeetingById(meetingId);
    }

    @GetMapping("/search")
    public List<MeetingDetailsResponse> searchMeetings(@RequestParam String q) {
        return meetingService.search(q);
    }

    @GetMapping("/{meetingId}/catchup")
    public String getCatchupSummary(@PathVariable Long meetingId) {
        return meetingService.getCatchupSummary(meetingId);
    }

    @PostMapping("/{meetingId}/chat")
    public ChatResponse askMeetingChatbot(@PathVariable Long meetingId, @RequestBody ChatRequest request) {
        return meetingService.askAssistant(meetingId, request);
    }

    @PostMapping("/live-summary")
    public LiveSummaryResponse liveSummary(@Valid @RequestBody LiveSummaryRequest request) {
        return meetingService.generateLiveSummary(request);
    }

    @PostMapping("/voice-over")
    public VoiceResponse voiceOver(@Valid @RequestBody VoiceRequest request) {
        return meetingService.generateVoice(request);
    }

    @GetMapping("/dashboard/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    public DashboardResponse dashboard() {
        return meetingService.getDashboardStats();
    }
}
