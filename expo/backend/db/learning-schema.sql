-- Learning Module Tables for POSH and Safety Training

-- Policies (POSH and Safety)
CREATE TABLE IF NOT EXISTS training_policies (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    training_type ENUM('posh', 'safety') NOT NULL,
    title VARCHAR(500) NOT NULL,
    content LONGTEXT NOT NULL,
    language VARCHAR(2) NOT NULL DEFAULT 'en',
    version VARCHAR(50) NOT NULL,
    effective_date DATE NOT NULL,
    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    next_review_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_policies_type (training_type),
    INDEX idx_policies_active (is_active),
    INDEX idx_policies_version (version),
    INDEX idx_policies_language (language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Training Videos
CREATE TABLE IF NOT EXISTS training_videos (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    training_type ENUM('posh', 'safety') NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    video_url VARCHAR(1000) NOT NULL,
    duration_minutes INT,
    thumbnail_url VARCHAR(1000),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_videos_type (training_type),
    INDEX idx_videos_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quiz Questions
CREATE TABLE IF NOT EXISTS quiz_questions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    training_type ENUM('posh', 'safety') NOT NULL,
    language VARCHAR(2) NOT NULL DEFAULT 'en',
    question TEXT NOT NULL,
    options JSON NOT NULL COMMENT 'Array of option strings',
    correct_answer INT NOT NULL COMMENT 'Index of correct answer (0-based)',
    explanation TEXT,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_questions_type (training_type),
    INDEX idx_questions_active (is_active),
    INDEX idx_questions_difficulty (difficulty),
    INDEX idx_questions_language (language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Video Progress
CREATE TABLE IF NOT EXISTS user_video_progress (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    video_id CHAR(36) NOT NULL,
    training_type ENUM('posh', 'safety') NOT NULL,
    watched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed BOOLEAN DEFAULT TRUE,
    
    CONSTRAINT fk_video_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_video_progress_video FOREIGN KEY (video_id) REFERENCES training_videos(id) ON DELETE CASCADE,
    INDEX idx_video_progress_user (user_id),
    INDEX idx_video_progress_video (video_id),
    INDEX idx_video_progress_type (training_type),
    UNIQUE KEY unique_user_video (user_id, video_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quiz Attempts
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    training_type ENUM('posh', 'safety') NOT NULL,
    answers JSON NOT NULL COMMENT 'Map of question_id to selected_answer_index',
    score INT NOT NULL COMMENT 'Score as percentage (0-100)',
    time_taken INT NOT NULL COMMENT 'Time taken in seconds',
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    passed BOOLEAN NOT NULL,
    attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_quiz_attempt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_quiz_attempts_user (user_id),
    INDEX idx_quiz_attempts_type (training_type),
    INDEX idx_quiz_attempts_date (attempted_at),
    INDEX idx_quiz_attempts_passed (passed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Certificates
CREATE TABLE IF NOT EXISTS training_certificates (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    certificate_number VARCHAR(100) UNIQUE NOT NULL,
    user_id CHAR(36) NOT NULL,
    training_type ENUM('posh', 'safety') NOT NULL,
    quiz_attempt_id CHAR(36) NOT NULL,
    score INT NOT NULL,
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATE COMMENT 'Certificate validity expiration',
    certificate_url VARCHAR(1000) COMMENT 'PDF certificate URL',
    is_active BOOLEAN DEFAULT TRUE,
    
    CONSTRAINT fk_certificate_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_certificate_quiz FOREIGN KEY (quiz_attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    INDEX idx_certificates_user (user_id),
    INDEX idx_certificates_type (training_type),
    INDEX idx_certificates_number (certificate_number),
    INDEX idx_certificates_issued (issued_at),
    INDEX idx_certificates_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Training Progress (Overall)
CREATE TABLE IF NOT EXISTS user_training_progress (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    training_type ENUM('posh', 'safety') NOT NULL,
    policy_read BOOLEAN DEFAULT FALSE,
    policy_read_at TIMESTAMP NULL,
    video_watched BOOLEAN DEFAULT FALSE,
    video_watched_at TIMESTAMP NULL,
    quiz_passed BOOLEAN DEFAULT FALSE,
    quiz_passed_at TIMESTAMP NULL,
    certificate_issued BOOLEAN DEFAULT FALSE,
    certificate_issued_at TIMESTAMP NULL,
    completion_percentage INT DEFAULT 0,
    last_accessed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_training_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_training_progress_user (user_id),
    INDEX idx_training_progress_type (training_type),
    INDEX idx_training_progress_completion (completion_percentage),
    UNIQUE KEY unique_user_training (user_id, training_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
