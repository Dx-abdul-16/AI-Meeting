package com.ai.meeting.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection="meetings")
public class Meeting {

    @Id
    private String id;

    private String title;
    private String date;
    private List<String> participants;
    private String transcript;
    private String summary;
    private List<String> decisions;
    private List<String> actionItems;
    private int productivityScore;

    // getters and setters
}