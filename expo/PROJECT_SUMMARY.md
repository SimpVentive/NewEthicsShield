# EthicsShield - Project Summary

## Overview

**Project Name:** EthicsShield Report Portal  
**Type:** Multi-tenant Compliance and Whistleblower Reporting System  
**Status:** Active Development  
**Last Updated:** January 2025

---

## What This Is

A comprehensive **multi-tenant compliance and whistleblower reporting system** built with:
- **Frontend**: React Native (Expo) with TypeScript - Cross-platform mobile app
- **Backend**: Hono server with tRPC API - Type-safe RPC communication
- **Database**: MySQL 8.0+ with multi-tenant architecture
- **State Management**: React Query + tRPC + Context API

---

## Core Capabilities

### 1. Complaint/Whistleblower System
- Anonymous complaint submission with tracking IDs
- Secure encrypted complaints (256-bit AES)
- Voice complaint recording with AI transcription
- Evidence upload to AWS S3 with encryption
- Real-time status tracking
- Secure mailbox for anonymous communication

### 2. POSH Compliance (Sexual Harassment of Women at Workplace Act, 2013)
- Complete case management lifecycle
- ICC (Internal Complaints Committee) management
- Statutory SLA tracking:
  - 7-day acknowledgment
  - 90-day inquiry completion
  - 60-day action implementation
- Investigation report builder (8 sections)
- Annual report generation (Section 21)
- Conciliation management (Section 10)
- Interim relief tracking (Section 12)
- Actions taken monitoring (Section 13)

### 3. Workplace Safety Module (20 OSHA-aligned Categories)

**Safety Categories:**
1. Fall Protection
2. Hazard Communication (HazCom)
3. Electrical Safety
4. Machine Guarding & LOTO
5. Personal Protective Equipment (PPE)
6. Scaffolding & Aerial Lift
7. Respiratory Protection
8. Fire Safety & Emergency Preparedness
9. Powered Industrial Trucks (Forklifts)
10. Ladders & Stairways
11. Cranes, Hoists & Rigging
12. Confined Space Entry
13. Ergonomics & Material Handling
14. Welding, Cutting & Hot Work
15. Bloodborne Pathogens
16. Noise & Hearing Conservation
17. Trenching & Excavation
18. General Housekeeping
19. Process Safety Management (PSM)
20. Cyber-Physical Safety

**Safety Features:**
- Multiple category selection
- Date picker with calendar UI
- Severity assessment (Low, Medium, High)
- Photo/video evidence upload
- People involved tracking (optional)
- GPS location capture
- Immediate actions documentation
- Witness information collection

### 4. Safety Analytics Dashboard
- **TRIR** (Total Recordable Incident Rate)
- **LTIR** (Lost Time Incident Rate)
- **DART** (Days Away, Restricted, or Transferred Rate)
- Trend analysis (month-over-month, year-over-year)
- Leading vs lagging indicators
- Department-level performance tracking
- Category-wise incident breakdown
- Goal setting and progress tracking

### 5. Investigation Workflow
- Incident detail modal with full information
- Investigator assignment (with SME support)
- Investigation deadline tracking
- Root cause analysis documentation
- Corrective actions planning
- Contributing factors identification
- Status updates
- Activity log with timestamps
- Automated notifications:
  - Department manager (on submission)
  - Investigator (on assignment)
  - Reminders (3 days before deadline)
  - Auto-calculate TRIR/LTIR (on closure)

### 6. Admin Portals

**Admin Portal:**
- Complaint management (POSH + Safety)
- User management
- Content management
- Training program management
- Quiz administration

**Executive Dashboards:**
- **CEO Dashboard**: High-level metrics, compliance rates, TRIR/LTIR/DART
- **CHRO Dashboard**: People analytics, department trends, training completion
- **Legal Dashboard**: Compliance tracking, SLA adherence, legal exposure
- **Safety Manager Dashboard**: Incident analytics, category trends, corrective actions

**Dev-Admin Portal:**
- Super admin dashboard
- Tenant management
- System analytics
- Billing management

### 7. Learning & Training Module

**Dual Training System:**
- **POSH Training**: Sexual harassment prevention
- **Safety Training**: Workplace safety by category

**Training Features:**
- Policy tab (view and acknowledge policies)
- Learning videos tab (educational content with progress tracking)
- Quiz tab (assessments with 70%+ passing requirement)
- Certification tab (download PDF certificates, validity tracking)
- Category-specific certifications (20 safety categories)
- Training history
- Multi-language support

### 8. Reports & Analytics

**Safety Reports:**
- Monthly Safety Summary
- Quarterly Safety Review
- Annual Safety Report
- Custom date range reports
- Department multi-select filtering
- Lag indicators (TRIR, LTIR, DART, incident counts)
- Lead indicators (training hours, audits, near misses)
- Trends and comparisons
- Export options: PDF, Excel, PowerPoint

**POSH Reports:**
- Annual Report (Section 21 - District Officer submission)
- Investigation reports (PDF generation)
- Committee composition reports
- Awareness program tracking

**Report Features:**
- Executive summary cards
- Comparison tables (current vs previous period)
- Trend visualizations
- Top 5 hazards/incident types
- Training completion by department
- AI-generated recommendations
- Saved reports library

---

## Technology Stack

### Frontend
- **React Native**: v0.79.1 - Cross-platform framework
- **Expo**: v53.0.4 - Development platform
- **React**: v19.0.0 - UI library
- **React DOM**: v19.0.0 - Web rendering
- **TypeScript**: v5.8.3 - Type safety
- **Expo Router**: v5.0.3 - File-based routing
- **React Query**: v5.90.5 - Server state management
- **tRPC Client**: v11.6.0 - Type-safe API client
- **@nkzw/create-context-hook**: v1.1.0 - Context-based state
- **Lucide React Native**: v0.475.0 - Icons
- **React Native SVG**: v15.11.2 - SVG support
- **Expo Blur**: v14.1.4 - Blur effects
- **Expo Linear Gradient**: v14.1.4 - Gradients

### Backend
- **Node.js**: v20+ - Runtime
- **Hono**: v4.10.1 - Web framework
- **tRPC Server**: v11.6.0 - API layer
- **TypeScript**: v5.8.3 - Type safety
- **SuperJSON**: v2.2.2 - Extended serialization
- **Zod**: v4.1.12 - Schema validation

### Database
- **MySQL**: v8.0+ - Primary database
- **mysql2**: v3.x - Database client
- **bcryptjs**: v2.x - Password hashing
- **Connection Pooling**: 100 concurrent connections
- **InnoDB**: Storage engine (ACID compliance)
- **utf8mb4_unicode_ci**: Character set

### Development Tools
- **Bun**: Fast runtime and package manager
- **ESLint**: v9.31.0 - Code linting
- **Ngrok**: v4.1.0 - Local tunneling

---

## Architecture

### System Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   iOS App    │  │ Android App  │  │  Web Browser │      │
│  │  (Expo Go)   │  │  (Expo Go)   │  │   (RN Web)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS / WebSocket
┌──────────────────────────┴──────────────────────────────────┐
│                   API Gateway Layer                          │
│              (tRPC over Hono Framework)                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                   Business Logic Layer                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Complaint    │  │     ICC      │  │   Inquiry    │      │
│  │ Management   │  │ Management   │  │  Management  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Actions    │  │   Reports    │  │  Analytics   │      │
│  │  Management  │  │  Generation  │  │   Engine     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                     Data Layer                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    MySQL     │  │ File Storage │  │  Redis Cache │      │
│  │   Database   │  │   (AWS S3)   │  │   (Planned)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Database Architecture
- **17+ Main Tables**: users, organizations, complaints, inquiries, evidence_files, audit_logs, etc.
- **20+ Indexes**: Performance optimization
- **15+ Constraints**: Data integrity and statutory compliance
- **3 Views**: Common queries (active complaints, ICC compliance, SLA dashboard)
- **Stored Functions**: Complaint ID generation, ICC validation

### Repository Pattern
- **mysql-client.ts**: Low-level connection management, pooling, transactions
- **mysql-repository.ts**: Data access layer with type-safe CRUD operations
- **client.ts**: Database lifecycle management

---

## Security Features

### Data Protection
- **256-bit AES Encryption** for sensitive data
- **Encrypted file storage** with key management
- **Chain of custody** for evidence
- **Access logging** for all file views
- **Anonymity protection** for anonymous complaints
- **Tracking IDs** for anonymous communication

### Authentication & Authorization
- **Multi-factor authentication** (2FA)
- **Role-based access control** (RBAC)
- **Session management** with timeout
- **Password policies** (complexity, expiration)
- **OTP-based authentication** for non-employees
- **JWT tokens** with secure signing

### Compliance
- **ISO 27001 certified** processes
- **GDPR-inspired** data handling
- **Audit logs** for all actions
- **Data retention policies**
- **Secure data deletion**

---

## Key Routes

### User Routes
- `/` - Landing page
- `/welcome` - Welcome screen
- `/dashboard` - User dashboard
- `/report-start` - Start filing complaint/incident
- `/type` - Select complaint type (POSH/Safety)
- `/details` - Incident details
- `/people` - People involved
- `/evidence` - Evidence upload
- `/review` - Review submission
- `/success` - Confirmation page
- `/learning` - Training modules
- `/certification` - Certificates

### Admin Routes
- `/admin-login` - Admin authentication
- `/admin/dashboard` - Admin overview
- `/admin/ceo-dashboard` - CEO analytics
- `/admin/chro-dashboard` - CHRO analytics
- `/admin/legal-dashboard` - Legal compliance
- `/admin/cases` - Case management
- `/admin/case-detail` - Case investigation
- `/admin/complaints-detail` - Complaint details
- `/admin/users` - User management
- `/admin/communications` - Communications log
- `/admin/documents` - Document management
- `/admin/audit` - Audit trail
- `/admin/reports` - Report generation

---

## API Endpoints (tRPC)

### Authentication (`auth.*`)
- `employeeLogin` - Password authentication
- `sendOTP` - Send OTP to phone
- `verifyOTP` - Verify OTP code
- `verify2FA` - Two-factor auth
- `forgotPassword` - Password reset

### POSH Complaints (`posh.*`)
- `createComplaint` - Create POSH complaint
- `listComplaints` - List complaints
- `getComplaint` - Get complaint details
- `acknowledgeComplaint` - Acknowledge (7-day SLA)
- `startInquiry` - Start investigation
- `updateInquiryFindings` - Update findings
- `updateInvestigationReport` - Update report
- `generateInvestigationReport` - Generate PDF
- `takeAction` - Record action (60-day SLA)
- `getSLADashboard` - SLA metrics

### Safety Incidents (`complaints.*`)
- `create` - Create safety incident
- `list` - List incidents
- `get` - Get incident details
- `updatePreferences` - Update notification prefs
- `sendMessage` - Send secure message
- `generatePDF` - Generate report PDF

### Learning & Training (`learning.*`)
- `getPolicy` - Get POSH/Safety policy
- `getLearningContent` - Get training videos
- `getQuizQuestions` - Get quiz
- `submitQuiz` - Submit answers
- `getCertificates` - List certificates
- `generateCertificate` - Generate PDF cert

### Admin Operations (`admin.*`)
- `users.create` - Create user
- `users.list` - List users
- `users.update` - Update user
- `cases.list` - List all cases
- `cases.assign` - Assign investigator
- `cases.updateStatus` - Update status
- `dashboard.ceo` - CEO data
- `dashboard.chro` - CHRO data
- `dashboard.legal` - Legal data
- `dashboard.caseDetail` - Case details
- `dashboard.complaintsDetail` - Complaint details
- `dashboard.newComplaints` - New complaints
- `audit.log` - Audit trail
- `communications.listMessages` - Communications
- `documents.listDocuments` - Documents

### File Management (`files.*`)
- `upload` - Upload evidence files

---

## Multi-Language Support

**Supported Languages:**
1. **English** - Default
2. **Hindi (हिंदी)** - Complete translation
3. **Telugu (తెలుగు)** - Complete translation

**Translation Coverage:**
- All UI elements
- Form fields and labels
- Error messages
- Success notifications
- Email/SMS notifications
- PDF reports (optional)
- Help documentation

---

## Deployment Options

### Mobile Apps
- **iOS**: App Store (via EAS Build)
- **Android**: Google Play (via EAS Build)
- **Development**: Expo Go for instant testing

### Web
- **EAS Hosting**: Expo's hosting service
- **Vercel**: Automatic deployments from Git
- **Netlify**: Custom domain support

### Backend
- **Production**: Docker containers on cloud
- **Staging**: Pre-production testing
- **Development**: Local development server

---

## Recent Changes & Issues Resolved

### ✅ Resolved (2024-2025)
1. **React Version Upgrade**: 18.3.1 → 19.0.0
2. **tRPC Integration**: Fixed @/lib/trpc module resolution
3. **Metro Bundler**: Resolved bundling errors
4. **Safety Module**: Integrated 20 OSHA categories
5. **Training System**: Added dual POSH + Safety training
6. **Date Picker**: Implemented calendar UI for incidents
7. **Safety Analytics**: Added TRIR, LTIR, DART dashboards
8. **Investigation Workflow**: SME assignment and deadline tracking
9. **Evidence Upload**: Fixed file upload issues
10. **People Involved**: Fixed data capture and storage
11. **Category IDs**: Resolved unknown category/subcategory IDs
12. **Backend Integration**: Fixed data flow from frontend to database

### 🔧 Current Architecture
- **React**: v19.0.0
- **React DOM**: v19.0.0
- **tRPC**: v11.6.0 (fully integrated)
- **Database**: MySQL 8.0+ with connection pooling
- **Multi-tenant**: Architecture in place (connection pooling enabled)

---

## Documentation

### Available Documentation
1. **[PRODUCT_FEATURES.md](./PRODUCT_FEATURES.md)** - Complete feature documentation
2. **[PRODUCT_MANUAL.md](./PRODUCT_MANUAL.md)** - Technical operations manual
3. **[PRODUCT_ARCHITECTURE.md](./PRODUCT_ARCHITECTURE.md)** - Architecture details
4. **[USER_GUIDE.md](./USER_GUIDE.md)** - End-user guide
5. **[SECURITY.md](./SECURITY.md)** - Security documentation
6. **[backend/db/MYSQL_DATABASE_DOCUMENTATION.md](./backend/db/MYSQL_DATABASE_DOCUMENTATION.md)** - Database schema
7. **[backend/db/POSH_IMPLEMENTATION.md](./backend/db/POSH_IMPLEMENTATION.md)** - POSH implementation details
8. **[TEST_CASES.md](./TEST_CASES.md)** - Test cases

---

## Key Statistics

### Code Metrics
- **Frontend Files**: 100+ components and screens
- **Backend Routes**: 50+ tRPC procedures
- **Database Tables**: 17+ tables
- **Safety Categories**: 20 OSHA-aligned categories
- **Languages**: 3 (English, Hindi, Telugu)
- **User Roles**: 8 roles (Employee, Admin, ICC Member, CEO, CHRO, Legal, etc.)

### Compliance Metrics
- **POSH Act Sections**: 8 sections covered (4, 9-14, 19, 21)
- **SLA Tracking**: 3 statutory deadlines (7, 90, 60 days)
- **Safety Metrics**: 3 key indicators (TRIR, LTIR, DART)
- **Training Types**: 2 (POSH + Safety)
- **Certification Types**: 21 (1 POSH + 20 Safety categories)

---

## Future Roadmap

### Phase 2 (3-6 months)
- AI-powered sentiment analysis
- Pattern detection for proactive intervention
- Predictive safety analytics
- Microsoft Teams/Slack integration
- Biometric authentication

### Phase 3 (6-12 months)
- Multi-country compliance support
- Industry-specific modules
- Voice-to-text for complaints
- In-app video recording
- Whistleblower protection features

### Phase 4 (12+ months)
- Blockchain-based audit trail
- Quantum-resistant encryption
- Multi-region active-active deployment
- 99.99% uptime SLA
- Gamification features

---

## Support & Contact

**Technical Support:**
- Email: support@ethicsshield.com
- Documentation: https://docs.ethicsshield.com
- GitHub Issues: For bug reports

**Business Inquiries:**
- Website: https://ethicsshield.com
- Phone: +91 40 1234 5678 (24/7 Helpline)

---

## License

Proprietary - All rights reserved

---

## Acknowledgments

**Built With:**
- React Native & Expo (Cross-platform framework)
- tRPC (Type-safe APIs)
- MySQL (Reliable database)
- Hono (Fast web framework)
- TypeScript (Type safety)

**Inspired By:**
- POSH Act 2013 (India)
- OSHA Standards (USA)
- ISO 27001 (Security)
- GDPR (Privacy)

---

## Version History

**v1.0.0** (January 2025)
- Initial production release
- Full POSH compliance module
- 20 OSHA-aligned safety categories
- Dual training system (POSH + Safety)
- Safety analytics (TRIR, LTIR, DART)
- Multi-tenant architecture
- Executive dashboards (CEO, CHRO, Legal, Safety)
- Investigation workflows with SME support
- Annual report generation (POSH + Safety)
- Multi-language support (3 languages)
- 256-bit encryption for sensitive data
- Complete audit trail

---

**EthicsShield - Where Ethics Meet Technology**

*Document Version: 1.0*  
*Last Updated: January 2025*  
*Prepared For: Internal Use & Stakeholder Updates*  
*Confidentiality: For Internal Use Only*
