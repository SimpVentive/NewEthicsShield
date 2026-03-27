-- POSH Trainers Table
-- Stores external POSH trainers/consultants who can be assigned to ICC committees

CREATE TABLE IF NOT EXISTS posh_trainers (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Basic Information
    name VARCHAR(300) NOT NULL,
    email VARCHAR(300) UNIQUE NOT NULL,
    phone VARCHAR(20),
    alternate_phone VARCHAR(20),
    
    -- Demographics
    gender ENUM('female', 'male', 'other') NOT NULL,
    date_of_birth DATE,
    
    -- Location Details
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    country VARCHAR(100) DEFAULT 'India',
    
    -- Professional Details
    organization_name VARCHAR(300),
    designation VARCHAR(200),
    qualification TEXT,
    certifications JSON COMMENT 'Array of certification names/details',
    
    -- POSH Experience
    experience_years INT DEFAULT 0,
    total_trainings_conducted INT DEFAULT 0,
    total_cases_handled INT DEFAULT 0,
    specializations JSON COMMENT 'Array of specialization areas',
    industries_served JSON COMMENT 'Array of industry sectors',
    languages_known JSON COMMENT 'Array of languages',
    
    -- Availability
    is_available BOOLEAN DEFAULT TRUE,
    availability_status ENUM('available', 'busy', 'on_leave', 'inactive') DEFAULT 'available',
    preferred_regions JSON COMMENT 'Array of preferred work regions',
    
    -- Rating & Reviews
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    
    -- Compliance
    background_verified BOOLEAN DEFAULT FALSE,
    verification_date DATE,
    verified_by CHAR(36),
    
    -- Profile
    profile_photo_url VARCHAR(500),
    bio TEXT,
    linkedin_url VARCHAR(500),
    
    -- Status
    status ENUM('active', 'inactive', 'suspended', 'pending_verification') DEFAULT 'pending_verification',
    
    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by CHAR(36),
    
    -- Indexes
    INDEX idx_trainers_email (email),
    INDEX idx_trainers_phone (phone),
    INDEX idx_trainers_gender (gender),
    INDEX idx_trainers_state (state),
    INDEX idx_trainers_city (city),
    INDEX idx_trainers_experience (experience_years),
    INDEX idx_trainers_status (status),
    INDEX idx_trainers_available (is_available),
    INDEX idx_trainers_rating (average_rating),
    FULLTEXT INDEX idx_trainers_search (name, organization_name, bio, city, state)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trainer Assignments Table (links trainers to committees)
CREATE TABLE IF NOT EXISTS trainer_committee_assignments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    trainer_id CHAR(36) NOT NULL,
    icc_id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    
    role ENUM('external_member', 'trainer', 'consultant', 'advisor') NOT NULL,
    assignment_date DATE NOT NULL,
    end_date DATE,
    
    status ENUM('active', 'completed', 'terminated') DEFAULT 'active',
    
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_assignment_trainer FOREIGN KEY (trainer_id) REFERENCES posh_trainers(id) ON DELETE CASCADE,
    CONSTRAINT fk_assignment_icc FOREIGN KEY (icc_id) REFERENCES icc_committees(id) ON DELETE CASCADE,
    CONSTRAINT fk_assignment_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    
    INDEX idx_assignment_trainer (trainer_id),
    INDEX idx_assignment_icc (icc_id),
    INDEX idx_assignment_org (organization_id),
    INDEX idx_assignment_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trainer Reviews Table
CREATE TABLE IF NOT EXISTS trainer_reviews (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    trainer_id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    reviewer_id CHAR(36),
    
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_review_trainer FOREIGN KEY (trainer_id) REFERENCES posh_trainers(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    
    INDEX idx_review_trainer (trainer_id),
    INDEX idx_review_org (organization_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
