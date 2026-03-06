CREATE DATABASE IF NOT EXISTS meeting_intelligence;
USE meeting_intelligence;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  role VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meetings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  meeting_id VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  participants TEXT,
  audio_file VARCHAR(255),
  summary TEXT,
  productivity_score DOUBLE,
  most_discussed_topics TEXT,
  speaker_participation TEXT,
  source_language VARCHAR(20) DEFAULT 'en',
  target_language VARCHAR(20) DEFAULT 'en',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transcripts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  meeting_id BIGINT NOT NULL,
  transcript LONGTEXT NOT NULL,
  key_points LONGTEXT,
  sentiment_label VARCHAR(100),
  conflict_detected BOOLEAN DEFAULT FALSE,
  catchup_summary TEXT,
  CONSTRAINT fk_transcripts_meeting
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS action_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  meeting_id BIGINT NOT NULL,
  task TEXT NOT NULL,
  assigned_to VARCHAR(150),
  deadline VARCHAR(80),
  status VARCHAR(30) DEFAULT 'OPEN',
  CONSTRAINT fk_action_items_meeting
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS decisions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  meeting_id BIGINT NOT NULL,
  decision_text TEXT NOT NULL,
  CONSTRAINT fk_decisions_meeting
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS analytics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  meeting_id BIGINT NOT NULL,
  productive_percent DOUBLE,
  off_topic_percent DOUBLE,
  silent_percent DOUBLE,
  productivity_score DOUBLE,
  CONSTRAINT fk_analytics_meeting
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
);
