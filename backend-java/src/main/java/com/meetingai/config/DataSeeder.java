package com.meetingai.config;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.meetingai.entity.ActionItem;
import com.meetingai.entity.Analytics;
import com.meetingai.entity.Decision;
import com.meetingai.entity.Meeting;
import com.meetingai.entity.Transcript;
import com.meetingai.entity.User;
import com.meetingai.repository.ActionItemRepository;
import com.meetingai.repository.AnalyticsRepository;
import com.meetingai.repository.DecisionRepository;
import com.meetingai.repository.MeetingRepository;
import com.meetingai.repository.TranscriptRepository;
import com.meetingai.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final MeetingRepository meetingRepository;
    private final TranscriptRepository transcriptRepository;
    private final DecisionRepository decisionRepository;
    private final ActionItemRepository actionItemRepository;
    private final AnalyticsRepository analyticsRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    public DataSeeder(
            UserRepository userRepository,
            MeetingRepository meetingRepository,
            TranscriptRepository transcriptRepository,
            DecisionRepository decisionRepository,
            ActionItemRepository actionItemRepository,
            AnalyticsRepository analyticsRepository,
            PasswordEncoder passwordEncoder,
            ObjectMapper objectMapper
    ) {
        this.userRepository = userRepository;
        this.meetingRepository = meetingRepository;
        this.transcriptRepository = transcriptRepository;
        this.decisionRepository = decisionRepository;
        this.actionItemRepository = actionItemRepository;
        this.analyticsRepository = analyticsRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedMeetingData();
    }

    private void seedUsers() {
        User admin = userRepository.findByEmail("admin@meetingai.com").orElse(null);
        if (admin == null) {
            User newAdmin = new User();
            newAdmin.setName("System Admin");
            newAdmin.setEmail("admin@meetingai.com");
            newAdmin.setPassword(passwordEncoder.encode("Admin@123"));
            newAdmin.setRole("ROLE_ADMIN");
            userRepository.save(newAdmin);
        } else if (admin.getPassword() == null || admin.getPassword().isBlank() || admin.getRole() == null) {
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole("ROLE_ADMIN");
            userRepository.save(admin);
        }

        User user = userRepository.findByEmail("user@meetingai.com").orElse(null);
        if (user == null) {
            User newUser = new User();
            newUser.setName("Team User");
            newUser.setEmail("user@meetingai.com");
            newUser.setPassword(passwordEncoder.encode("User@123"));
            newUser.setRole("ROLE_USER");
            userRepository.save(newUser);
        } else if (user.getPassword() == null || user.getPassword().isBlank() || user.getRole() == null) {
            user.setPassword(passwordEncoder.encode("User@123"));
            user.setRole("ROLE_USER");
            userRepository.save(user);
        }
    }

    private void seedMeetingData() {
        if (meetingRepository.count() > 0) {
            return;
        }

        Meeting meeting = new Meeting();
        meeting.setMeetingId("seed-meeting-001");
        meeting.setTitle("Sprint Planning - Week 2");
        meeting.setDate(LocalDate.now().minusDays(2));
        meeting.setParticipants("Rahul, Arun, Priya");
        meeting.setAudioFile("/audio/sprint-week2.mp3");
        meeting.setSummary("Team planned backend, database, and UI deliverables for current sprint.");
        meeting.setProductivityScore(82.0);
        meeting.setMostDiscussedTopics(toJson(List.of("Backend API", "Database schema", "UI design")));
        meeting.setSpeakerParticipation("{\"Rahul\":40,\"Arun\":35,\"Priya\":25}");
        meeting.setSourceLanguage("en");
        meeting.setTargetLanguage("en");
        Meeting savedMeeting = meetingRepository.save(meeting);

        Transcript transcript = new Transcript();
        transcript.setMeetingId(savedMeeting.getId());
        transcript.setTranscript("Speaker 1: We need to finish the backend API this week. Speaker 2: I will work on the database schema. Speaker 3: The UI design should be completed by Friday.");
        transcript.setKeyPoints(toJson(List.of("Backend API needs completion", "Database schema design started", "UI design deadline set to Friday")));
        transcript.setSentimentLabel("Neutral-Positive");
        transcript.setConflictDetected(false);
        transcript.setCatchupSummary("The team aligned on backend, database, and UI milestones.");
        transcriptRepository.save(transcript);

        Decision decision1 = new Decision();
        decision1.setMeetingId(savedMeeting.getId());
        decision1.setDecisionText("MySQL will be used for relational data");
        decisionRepository.save(decision1);

        Decision decision2 = new Decision();
        decision2.setMeetingId(savedMeeting.getId());
        decision2.setDecisionText("Launch readiness review set for April 10");
        decisionRepository.save(decision2);

        ActionItem item1 = new ActionItem();
        item1.setMeetingId(savedMeeting.getId());
        item1.setTask("Backend API development");
        item1.setAssignedTo("Rahul");
        item1.setDeadline("Monday");
        item1.setStatus("OPEN");
        actionItemRepository.save(item1);

        ActionItem item2 = new ActionItem();
        item2.setMeetingId(savedMeeting.getId());
        item2.setTask("UI design");
        item2.setAssignedTo("Arun");
        item2.setDeadline("Friday");
        item2.setStatus("OPEN");
        actionItemRepository.save(item2);

        Analytics analytics = new Analytics();
        analytics.setMeetingId(savedMeeting.getId());
        analytics.setProductivePercent(65.0);
        analytics.setOffTopicPercent(20.0);
        analytics.setSilentPercent(15.0);
        analytics.setProductivityScore(82.0);
        analyticsRepository.save(analytics);
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }
}
