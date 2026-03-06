USE meeting_intelligence;

INSERT INTO users(name, email, role) VALUES
('Rahul', 'rahul@example.com', 'Backend Engineer'),
('Arun', 'arun@example.com', 'Frontend Engineer'),
('Priya', 'priya@example.com', 'Product Manager');

INSERT INTO meetings(meeting_id, title, date, participants, audio_file, summary, productivity_score, most_discussed_topics, speaker_participation, source_language, target_language)
VALUES
('meeting-001', 'Sprint Planning - Week 2', '2026-03-04', 'Rahul, Arun, Priya', '/audio/sprint-week2.mp3',
 'Team planned backend, database, and UI deliverables for current sprint.',
 82,
 '["Backend API","Database schema","UI design"]',
 '{"Rahul":40,"Arun":35,"Priya":25}',
 'en',
 'en');

INSERT INTO transcripts(meeting_id, transcript, key_points, sentiment_label, conflict_detected, catchup_summary)
VALUES
(1,
 'Speaker 1: We need to finish the backend API this week. Speaker 2: I will work on the database schema. Speaker 3: The UI design should be completed by Friday.',
 '["Backend API needs completion","Database schema design started","UI design deadline set to Friday"]',
 'Neutral-Positive',
 FALSE,
 'The team aligned on backend, database, and UI milestones.');

INSERT INTO decisions(meeting_id, decision_text) VALUES
(1, 'MySQL will be used for relational data'),
(1, 'Launch readiness review set for April 10');

INSERT INTO action_items(meeting_id, task, assigned_to, deadline, status) VALUES
(1, 'Backend API development', 'Rahul', 'Monday', 'OPEN'),
(1, 'UI design', 'Arun', 'Friday', 'OPEN');

INSERT INTO analytics(meeting_id, productive_percent, off_topic_percent, silent_percent, productivity_score)
VALUES
(1, 65, 20, 15, 82);
