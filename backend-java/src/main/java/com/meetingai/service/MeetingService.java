package com.meetingai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.meetingai.client.AiServiceClient;
import com.meetingai.dto.*;
import com.meetingai.entity.*;
import com.meetingai.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Locale;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class MeetingService {
    private static final Set<String> SUPPORTED_EXTENSIONS = Set.of(
            "mp3", "wav", "m4a", "mp4", "mov", "webm", "mkv"
    );


    private final MeetingRepository meetingRepository;
    private final TranscriptRepository transcriptRepository;
    private final DecisionRepository decisionRepository;
    private final ActionItemRepository actionItemRepository;
    private final AnalyticsRepository analyticsRepository;
    private final AiServiceClient aiServiceClient;
    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;
    private final String uploadDir;

    public MeetingService(MeetingRepository meetingRepository,
                          TranscriptRepository transcriptRepository,
                          DecisionRepository decisionRepository,
                          ActionItemRepository actionItemRepository,
                          AnalyticsRepository analyticsRepository,
                          AiServiceClient aiServiceClient,
                          SimpMessagingTemplate messagingTemplate,
                          ObjectMapper objectMapper,
                          @Value("${app.media.upload-dir:uploads}") String uploadDir) {
        this.meetingRepository = meetingRepository;
        this.transcriptRepository = transcriptRepository;
        this.decisionRepository = decisionRepository;
        this.actionItemRepository = actionItemRepository;
        this.analyticsRepository = analyticsRepository;
        this.aiServiceClient = aiServiceClient;
        this.messagingTemplate = messagingTemplate;
        this.objectMapper = objectMapper;
        this.uploadDir = uploadDir;
    }

    @Transactional
    public MeetingDetailsResponse uploadAndAnalyze(MeetingUploadRequest request) {
        publishProgress("received");
        publishProgress("transcribing");

        AiProcessResponse aiResponse = aiServiceClient.processMeeting(
                request.getMediaFilePath(),
                request.getTitle(),
                request.getParticipants(),
                request.getSourceLanguage(),
                request.getTargetLanguage(),
                request.getAiProvider()
        );

        publishProgress("analyzing");

        Meeting meeting = new Meeting();
        meeting.setMeetingId(UUID.randomUUID().toString());
        meeting.setTitle((aiResponse.getGeneratedTitle() == null || aiResponse.getGeneratedTitle().isBlank())
                ? request.getTitle() : aiResponse.getGeneratedTitle());
        meeting.setDate(LocalDate.now());
        meeting.setParticipants(request.getParticipants());
        meeting.setAudioFile(request.getMediaFilePath());
        meeting.setSummary(aiResponse.getSummary());
        meeting.setProductivityScore(aiResponse.getAnalytics() == null ? 0.0 : aiResponse.getAnalytics().getProductivityScore());
        meeting.setMostDiscussedTopics(stringify(aiResponse.getMostDiscussedTopics()));
        meeting.setSpeakerParticipation(aiResponse.getSpeakerParticipation());
        meeting.setSourceLanguage(aiResponse.getSourceLanguage() == null ? request.getSourceLanguage() : aiResponse.getSourceLanguage());
        meeting.setTargetLanguage(aiResponse.getTargetLanguage() == null ? request.getTargetLanguage() : aiResponse.getTargetLanguage());

        meeting = meetingRepository.save(meeting);

        Transcript transcript = new Transcript();
        transcript.setMeetingId(meeting.getId());
        transcript.setTranscript(aiResponse.getTranscript());
        transcript.setKeyPoints(stringify(aiResponse.getKeyPoints()));
        transcript.setSentimentLabel(aiResponse.getSentiment());
        transcript.setConflictDetected(aiResponse.getConflictDetected());
        transcript.setCatchupSummary(aiResponse.getCatchupSummary());
        transcriptRepository.save(transcript);

        if (aiResponse.getDecisions() != null) {
            for (String text : aiResponse.getDecisions()) {
                Decision decision = new Decision();
                decision.setMeetingId(meeting.getId());
                decision.setDecisionText(text);
                decisionRepository.save(decision);
            }
        }

        if (aiResponse.getActionItems() != null) {
            for (ActionItemDto dto : aiResponse.getActionItems()) {
                ActionItem actionItem = new ActionItem();
                actionItem.setMeetingId(meeting.getId());
                actionItem.setTask(dto.getTask());
                actionItem.setAssignedTo(dto.getAssignedTo());
                actionItem.setDeadline(dto.getDeadline());
                actionItem.setStatus(dto.getStatus() == null ? "OPEN" : dto.getStatus());
                actionItemRepository.save(actionItem);
            }
        }

        Analytics analytics = new Analytics();
        analytics.setMeetingId(meeting.getId());
        analytics.setProductivePercent(aiResponse.getAnalytics() == null ? 0.0 : aiResponse.getAnalytics().getProductiveDiscussion());
        analytics.setOffTopicPercent(aiResponse.getAnalytics() == null ? 0.0 : aiResponse.getAnalytics().getOffTopicDiscussion());
        analytics.setSilentPercent(aiResponse.getAnalytics() == null ? 0.0 : aiResponse.getAnalytics().getSilentTime());
        analytics.setProductivityScore(aiResponse.getAnalytics() == null ? 0.0 : aiResponse.getAnalytics().getProductivityScore());
        analyticsRepository.save(analytics);

        publishProgress("saving");
        publishProgress("completed");

        return getMeetingById(meeting.getId());
    }

    @Transactional
    public MeetingDetailsResponse uploadAndAnalyzeMedia(
            String title,
            String participants,
            String sourceLanguage,
            String targetLanguage,
            String aiProvider,
            MultipartFile mediaFile
    ) {
        String storedPath = storeMediaFile(mediaFile);
        MeetingUploadRequest request = new MeetingUploadRequest();
        request.setTitle(title);
        request.setParticipants(participants);
        request.setMediaFilePath(storedPath);
        request.setSourceLanguage(sourceLanguage);
        request.setTargetLanguage(targetLanguage);
        request.setAiProvider(aiProvider);
        return uploadAndAnalyze(request);
    }

    public List<MeetingDetailsResponse> getAllMeetings() {
        List<MeetingDetailsResponse> response = new ArrayList<>();
        for (Meeting meeting : meetingRepository.findAll()) {
            response.add(getMeetingById(meeting.getId()));
        }
        return response;
    }

    public MeetingDetailsResponse getMeetingById(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));

        Transcript transcript = transcriptRepository.findByMeetingId(meetingId).orElse(null);
        List<Decision> decisions = decisionRepository.findByMeetingId(meetingId);
        List<ActionItem> actionItems = actionItemRepository.findByMeetingId(meetingId);

        List<String> decisionList = decisions.stream().map(Decision::getDecisionText).toList();
        List<ActionItemDto> actionItemDtos = actionItems.stream().map(item -> {
            ActionItemDto dto = new ActionItemDto();
            dto.setTask(item.getTask());
            dto.setAssignedTo(item.getAssignedTo());
            dto.setDeadline(item.getDeadline());
            dto.setStatus(item.getStatus());
            return dto;
        }).toList();

        return MeetingDetailsResponse.builder()
                .id(meeting.getId())
                .meetingId(meeting.getMeetingId())
                .title(meeting.getTitle())
                .date(meeting.getDate())
                .participants(meeting.getParticipants())
                .audioFile(meeting.getAudioFile())
                .transcript(transcript == null ? "" : transcript.getTranscript())
                .summary(meeting.getSummary())
                .keyPoints(parseStringList(transcript == null ? null : transcript.getKeyPoints()))
                .decisions(decisionList)
                .actionItems(actionItemDtos)
                .productivityScore(meeting.getProductivityScore())
                .sentiment(transcript == null ? "UNKNOWN" : transcript.getSentimentLabel())
                .conflictDetected(transcript != null && Boolean.TRUE.equals(transcript.getConflictDetected()))
                .catchupSummary(transcript == null ? "" : transcript.getCatchupSummary())
                .mostDiscussedTopics(parseStringList(meeting.getMostDiscussedTopics()))
                .speakerParticipation(meeting.getSpeakerParticipation())
                .sourceLanguage(meeting.getSourceLanguage())
                .targetLanguage(meeting.getTargetLanguage())
                .build();
    }

    public List<MeetingDetailsResponse> search(String keyword) {
        List<MeetingDetailsResponse> responses = new ArrayList<>();
        for (Meeting meeting : meetingRepository.search(keyword)) {
            responses.add(getMeetingById(meeting.getId()));
        }
        return responses;
    }

    public String getCatchupSummary(Long meetingId) {
        Transcript transcript = transcriptRepository.findByMeetingId(meetingId)
                .orElseThrow(() -> new RuntimeException("Transcript not found"));
        return transcript.getCatchupSummary();
    }

    public DashboardResponse getDashboardStats() {
        long totalMeetings = meetingRepository.count();
        long totalTasks = actionItemRepository.count();

        double averageProductivity = meetingRepository.findAll().stream()
                .map(Meeting::getProductivityScore)
                .filter(score -> score != null)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0.0);

        String topics = meetingRepository.findAll().stream()
                .map(Meeting::getMostDiscussedTopics)
                .filter(t -> t != null && !t.isBlank())
                .findFirst()
                .orElse("[]");

        String participation = meetingRepository.findAll().stream()
                .map(Meeting::getSpeakerParticipation)
                .filter(t -> t != null && !t.isBlank())
                .findFirst()
                .orElse("{}");

        return DashboardResponse.builder()
                .totalMeetings(totalMeetings)
                .totalTasksAssigned(totalTasks)
                .averageProductivityScore(averageProductivity)
                .mostDiscussedTopics(topics)
                .speakerParticipationOverview(participation)
                .build();
    }

    public ChatResponse askAssistant(Long meetingId, ChatRequest chatRequest) {
        MeetingDetailsResponse meeting = getMeetingById(meetingId);
        String context = "Summary: " + meeting.getSummary() + "\n"
                + "Transcript: " + meeting.getTranscript() + "\n"
                + "Decisions: " + meeting.getDecisions();

        return aiServiceClient.askChatbot(chatRequest.getQuestion(), context, chatRequest.getAiProvider());
    }

    public LiveSummaryResponse generateLiveSummary(LiveSummaryRequest request) {
        LiveSummaryResponse response = aiServiceClient.summarizeLive(request);
        messagingTemplate.convertAndSend("/topic/live-summary", response.getSummary());
        return response;
    }

    public VoiceResponse generateVoice(VoiceRequest request) {
        return aiServiceClient.generateVoice(request);
    }

    private void publishProgress(String state) {
        messagingTemplate.convertAndSend("/topic/meeting-progress", state);
    }

    private String stringify(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }

    private List<String> parseStringList(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(raw, objectMapper.getTypeFactory().constructCollectionType(List.class, String.class));
        } catch (JsonProcessingException e) {
            return List.of(raw);
        }
    }

    private String storeMediaFile(MultipartFile mediaFile) {
        if (mediaFile == null || mediaFile.isEmpty()) {
            throw new IllegalArgumentException("Media file is required.");
        }

        String originalName = mediaFile.getOriginalFilename();
        String extension = "";
        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(originalName.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        }
        if (!SUPPORTED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Unsupported media format. Use mp3/wav/m4a/mp4/mov/webm/mkv.");
        }

        try {
            Path uploadRoot = Path.of(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(uploadRoot);

            String safeName = UUID.randomUUID() + "-" + (originalName == null ? "meeting." + extension : originalName.replaceAll("[^a-zA-Z0-9._-]", "_"));
            Path target = uploadRoot.resolve(safeName);
            Files.copy(mediaFile.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return target.toString();
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store media file.", ex);
        }
    }
}
