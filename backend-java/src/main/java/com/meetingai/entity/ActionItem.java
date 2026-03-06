package com.meetingai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "action_items")
public class ActionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "meeting_id", nullable = false)
    private Long meetingId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String task;

    @Column(name = "assigned_to")
    private String assignedTo;

    private String deadline;

    private String status;
}
