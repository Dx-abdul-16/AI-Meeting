package com.meetingai.dto;

import lombok.Data;

@Data
public class ActionItemDto {
    private String task;
    private String assignedTo;
    private String deadline;
    private String status;
}
