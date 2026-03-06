package com.ai.meeting.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import com.ai.meeting.service.MeetingService;
import com.ai.meeting.model.Meeting;

import java.util.List;

@RestController
@RequestMapping("/api/meetings")
@CrossOrigin
public class MeetingController {

    @Autowired
    private MeetingService service;

    @PostMapping
    public Meeting createMeeting(@RequestBody Meeting meeting){
        return service.saveMeeting(meeting);
    }

    @GetMapping
    public List<Meeting> getMeetings(){
        return service.getAllMeetings();
    }
}