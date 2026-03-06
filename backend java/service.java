package com.ai.meeting.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.ai.meeting.repository.MeetingRepository;
import com.ai.meeting.model.Meeting;

import java.util.List;

@Service
public class MeetingService {

    @Autowired
    private MeetingRepository repo;

    public Meeting saveMeeting(Meeting meeting){
        return repo.save(meeting);
    }

    public List<Meeting> getAllMeetings(){
        return repo.findAll();
    }
}