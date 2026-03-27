-- Confidentiality Enforcement Layer - Database Migration
-- Section 16 POSH Act Compliance

CREATE TABLE IF NOT EXISTS confidentiality_declarations (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL,
  case_id CHAR(36) NOT NULL,
  declaration_text TEXT NOT NULL,
  signed_at DATETIME NULL,
  expires_at DATETIME NOT NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  digital_signature VARCHAR(512) NULL,
  status ENUM('pending', 'signed', 'expired', 'revoked') DEFAULT 'pending',
  revoked_at DATETIME NULL,
  revoked_by CHAR(36) NULL,
  revoke_reason TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_case (user_id, case_id),
  INDEX idx_status (status),
  INDEX idx_expires (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS confidentiality_access_logs (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  case_id CHAR(36) NOT NULL,
  event_type ENUM(
    'case_viewed', 'case_detail_accessed', 'document_viewed',
    'document_downloaded', 'identity_accessed', 'report_exported',
    'screenshot_attempted', 'unauthorized_access', 'declaration_signed',
    'declaration_revoked', 'breach_detected', 'data_masked', 'data_unmasked'
  ) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id CHAR(36) NULL,
  access_level ENUM('full', 'masked', 'restricted', 'none') NOT NULL,
  was_authorized BOOLEAN NOT NULL DEFAULT TRUE,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  metadata JSON NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_case (case_id),
  INDEX idx_event (event_type),
  INDEX idx_unauthorized (was_authorized),
  INDEX idx_timestamp (timestamp)
);

CREATE TABLE IF NOT EXISTS breach_alerts (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  case_id CHAR(36) NOT NULL,
  triggered_by_user_id CHAR(36) NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  status ENUM('detected', 'investigating', 'confirmed', 'resolved', 'false_alarm') DEFAULT 'detected',
  description TEXT NOT NULL,
  evidence JSON NULL,
  investigated_by CHAR(36) NULL,
  investigation_notes TEXT NULL,
  resolved_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_case (case_id),
  INDEX idx_severity (severity),
  INDEX idx_status (status),
  INDEX idx_triggered_by (triggered_by_user_id)
);

CREATE TABLE IF NOT EXISTS case_role_assignments (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL,
  case_id CHAR(36) NOT NULL,
  role ENUM('complainant', 'respondent', 'icc_member', 'external_member', 'admin', 'legal_viewer', 'presiding_officer') NOT NULL,
  assigned_by CHAR(36) NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE INDEX idx_user_case_role (user_id, case_id, role),
  INDEX idx_case_active (case_id, is_active),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
