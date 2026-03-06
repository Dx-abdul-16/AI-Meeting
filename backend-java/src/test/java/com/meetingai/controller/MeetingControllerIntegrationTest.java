package com.meetingai.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.meetingai.dto.MeetingDetailsResponse;
import com.meetingai.dto.MeetingUploadRequest;
import com.meetingai.security.CustomUserDetailsService;
import com.meetingai.security.JwtAuthenticationFilter;
import com.meetingai.security.JwtService;
import com.meetingai.service.MeetingService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MeetingController.class)
@AutoConfigureMockMvc(addFilters = false)
class MeetingControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private MeetingService meetingService;

    @MockBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void uploadJsonShouldReturnMeeting() throws Exception {
        when(meetingService.uploadAndAnalyze(ArgumentMatchers.any(MeetingUploadRequest.class)))
                .thenReturn(MeetingDetailsResponse.builder().id(1L).title("Sprint Planning").build());

        MeetingUploadRequest request = new MeetingUploadRequest();
        request.setTitle("Sprint Planning");
        request.setParticipants("Rahul,Arun");
        request.setMediaFilePath("C:/tmp/meeting.mp3");
        request.setSourceLanguage("en");
        request.setTargetLanguage("en");
        request.setAiProvider("gemini");

        mockMvc.perform(post("/api/meetings/upload")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Sprint Planning"));
    }

    @Test
    void uploadMultipartShouldAcceptAudioOrVideo() throws Exception {
        when(meetingService.uploadAndAnalyzeMedia(
                ArgumentMatchers.anyString(),
                ArgumentMatchers.anyString(),
                ArgumentMatchers.anyString(),
                ArgumentMatchers.anyString(),
                ArgumentMatchers.anyString(),
                ArgumentMatchers.any()))
                .thenReturn(MeetingDetailsResponse.builder().id(2L).title("Demo Review").build());

        MockMultipartFile media = new MockMultipartFile(
                "mediaFile",
                "demo.mp4",
                "video/mp4",
                "fake-binary".getBytes()
        );

        mockMvc.perform(multipart("/api/meetings/upload-media")
                        .file(media)
                        .param("title", "Demo Review")
                        .param("participants", "Team")
                        .param("sourceLanguage", "en")
                        .param("targetLanguage", "en")
                        .param("aiProvider", "gemini"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.title").value("Demo Review"));

        verify(meetingService).uploadAndAnalyzeMedia(
                ArgumentMatchers.eq("Demo Review"),
                ArgumentMatchers.eq("Team"),
                ArgumentMatchers.eq("en"),
                ArgumentMatchers.eq("en"),
                ArgumentMatchers.eq("gemini"),
                ArgumentMatchers.any()
        );
    }
}
