# EthicsShield - Product Architecture Document

## Document Information
- **Product**: EthicsShield - POSH Compliance Management Platform
- **Version**: 1.0
- **Last Updated**: January 2025 (Database Schema Update: October 2024)
- **Audience**: Technical Teams, Architects, Developers
- **Document Type**: Architecture Documentation

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Architecture Overview](#2-architecture-overview)
3. [System Architecture](#3-system-architecture)
4. [Technology Stack](#4-technology-stack)
5. [Frontend Architecture](#5-frontend-architecture)
6. [Backend Architecture](#6-backend-architecture)
7. [Database Architecture](#7-database-architecture)
8. [Security Architecture](#8-security-architecture)
9. [Integration Architecture](#9-integration-architecture)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Performance & Scalability](#11-performance--scalability)
12. [Monitoring & Observability](#12-monitoring--observability)
13. [Disaster Recovery & Business Continuity](#13-disaster-recovery--business-continuity)
14. [Development Practices](#14-development-practices)
15. [Future Roadmap](#15-future-roadmap)

---

## 1. Executive Summary

### Purpose

EthicsShield is an enterprise-grade, cross-platform mobile and web application designed to ensure 100% compliance with India's Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013. The architecture prioritizes security, compliance, scalability, and cross-platform compatibility.

### Key Architectural Principles

1. **Security First** - End-to-end encryption, role-based access control, comprehensive audit logging
2. **Compliance by Design** - Built-in statutory SLA tracking, validation, and reporting
3. **Cross-Platform** - Single codebase for iOS, Android, and Web using React Native
4. **Type Safety** - Full TypeScript with strict type checking and tRPC for end-to-end type safety
5. **Scalability** - Designed to handle thousands of concurrent users and organizations
6. **Maintainability** - Clean architecture, separation of concerns, comprehensive documentation

### High-Level Architecture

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
│  │   Database   │  │   (S3/GCS)   │  │   (Planned)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Architecture Overview

### Architectural Style

**Monolithic with Modular Backend + Universal Frontend**

- **Frontend**: Universal React Native application (single codebase for iOS, Android, Web)
- **Backend**: Node.js monolith with modular service organization
- **Communication**: Type-safe RPC calls via tRPC
- **Data**: MySQL 8.0 relational database with JSON support and connection pooling

**Rationale:**
- Faster development and deployment for MVP
- Easier debugging and testing
- Simplified infrastructure
- Type safety across entire stack
- Clear migration path to microservices if needed

### Architectural Patterns

1. **Client-Server Architecture**
   - Clear separation between client and server
   - RESTful principles adapted to RPC

2. **Layered Architecture**
   - Presentation Layer (React Native)
   - API Layer (tRPC + Hono)
   - Business Logic Layer (Service modules)
   - Data Access Layer (Database client)

3. **Repository Pattern**
   - Data access abstraction
   - Centralized database queries
   - Easy to mock for testing

4. **Provider Pattern (Frontend)**
   - Context-based state management
   - Reusable state logic
   - Avoid prop drilling

5. **Command Query Responsibility Segregation (Light CQRS)**
   - Queries: Read operations (useQuery)
   - Mutations: Write operations (useMutation)
   - Clear separation in tRPC procedures

### Design Principles

**SOLID Principles:**
- **S**ingle Responsibility - Each module has one clear purpose
- **O**pen/Closed - Extensible without modifying existing code
- **L**iskov Substitution - Type safety ensures substitutability
- **I**nterface Segregation - tRPC procedures are focused
- **D**ependency Inversion - Depend on abstractions (types)

**Additional Principles:**
- **DRY (Don't Repeat Yourself)** - Reusable components and utilities
- **KISS (Keep It Simple, Stupid)** - Simple solutions over complex ones
- **YAGNI (You Aren't Gonna Need It)** - Build what's needed now
- **Convention over Configuration** - Expo and tRPC provide sensible defaults

---

## 3. System Architecture

### Component Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT TIER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────┐     │
│  │              React Native Application                  │     │
│  │                                                         │     │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │     │
│  │  │   Routes    │  │ Components  │  │  Providers  │   │     │
│  │  │ (Expo       │  │    (UI)     │  │  (Context)  │   │     │
│  │  │  Router)    │  │             │  │             │   │     │
│  │  └─────────────┘  └─────────────┘  └─────────────┘   │     │
│  │         │                 │                │           │     │
│  │  ┌──────┴─────────────────┴────────────────┴──────┐   │     │
│  │  │            React Query + tRPC Client           │   │     │
│  │  └────────────────────────┬────────────────────────┘   │     │
│  └───────────────────────────┼────────────────────────────┘     │
└────────────────────────────────┼───────────────────────────────┘
                                 │
                          HTTPS/WSS
                                 │
┌────────────────────────────────┼───────────────────────────────┐
│                        SERVER TIER                              │
├────────────────────────────────┼───────────────────────────────┤
│                                 │                                │
│  ┌──────────────────────────────┴─────────────────────────┐    │
│  │                   Hono Web Server                       │    │
│  │  ┌───────────────────────────────────────────────────┐ │    │
│  │  │             tRPC API Router                        │ │    │
│  │  │                                                     │ │    │
│  │  │  ┌──────────┐  ┌──────────┐  ┌──────────┐        │ │    │
│  │  │  │   Auth   │  │   POSH   │  │  Admin   │ ...    │ │    │
│  │  │  │  Routes  │  │  Routes  │  │  Routes  │        │ │    │
│  │  │  └──────────┘  └──────────┘  └──────────┘        │ │    │
│  │  └───────────────────────┬───────────────────────────┘ │    │
│  └──────────────────────────┼─────────────────────────────┘    │
│                              │                                  │
│  ┌───────────────────────────┼──────────────────────────────┐  │
│  │            Business Logic Services                        │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │  Complaint   │  │     ICC      │  │   Inquiry    │   │  │
│  │  │   Service    │  │   Service    │  │   Service    │   │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │    Action    │  │    Report    │  │ Notification │   │  │
│  │  │   Service    │  │   Service    │  │   Service    │   │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │
│  └───────────────────────────┬──────────────────────────────┘  │
│                               │                                 │
│  ┌────────────────────────────┼─────────────────────────────┐  │
│  │               Data Access Layer                          │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │   Database   │  │     File     │  │    Cache     │   │  │
│  │  │    Client    │  │    Client    │  │    Client    │   │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │
│  └────────────────────────────┬─────────────────────────────┘  │
└─────────────────────────────────┼────────────────────────────────┘
                                  │
┌─────────────────────────────────┼────────────────────────────────┐
│                          DATA TIER                               │
├─────────────────────────────────┼────────────────────────────────┤
│  ┌──────────────┐  ┌────────────┴──────┐  ┌──────────────┐     │
│  │  PostgreSQL  │  │   Object Storage  │  │    Redis     │     │
│  │   Database   │  │    (S3/GCS)       │  │    Cache     │     │
│  │              │  │                   │  │              │     │
│  │ - Complaints │  │ - Evidence Files  │  │ - Sessions   │     │
│  │ - Users      │  │ - Reports (PDF)   │  │ - OTP Codes  │     │
│  │ - ICC Data   │  │ - Certificates    │  │ - Rate Limit │     │
│  │ - Audit Logs │  │                   │  │              │     │
│  └──────────────┘  └───────────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

### System Context Diagram

```
                    ┌─────────────────┐
                    │   Complainants  │
                    │ (Employees,     │
                    │  Contractors)   │
                    └────────┬────────┘
                             │
                    ┌────────┴────────┐
                    │    Admins       │
                    │  (ICC Members,  │
                    │   HR, Legal)    │
                    └────────┬────────┘
                             │
                    ┌────────┴────────┐
                    │   Executives    │
                    │ (CEO, CHRO,     │
                    │    Legal)       │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        │      ┌─────────────┴────────────┐      │
        │      │                           │      │
        │      │    EthicsShield App      │      │
        │      │                           │      │
        │      │  - Complaint Management  │      │
        │      │  - ICC Management        │      │
        │      │  - Investigation         │      │
        │      │  - Compliance Tracking   │      │
        │      │  - Reporting             │      │
        │      │  - Learning Module       │      │
        │      │                           │      │
        │      └─────────────┬────────────┘      │
        │                    │                    │
        │                    │                    │
┌───────┴────────┐  ┌────────┴────────┐  ┌───────┴────────┐
│  Email Service │  │   SMS Gateway   │  │  File Storage  │
│   (SendGrid,   │  │   (Twilio)      │  │   (AWS S3)     │
│    AWS SES)    │  │                 │  │                │
└────────────────┘  └─────────────────┘  └────────────────┘
        │                    │                    │
        │                    │                    │
┌───────┴────────┐  ┌────────┴────────┐  ┌───────┴────────┐
│ Authentication │  │   Monitoring    │  │   Backup       │
│   (Auth0,      │  │   (Sentry,      │  │   Service      │
│  Clerk, Auth)  │  │   DataDog)      │  │                │
└────────────────┘  └─────────────────┘  └────────────────┘
```

---

## 4. Technology Stack

### Frontend Stack

**Core Framework:**
- **React Native** - v0.79.1 - Universal mobile framework
- **Expo** - v53.0.4 - Development platform and build tool
- **React** - v19.0.0 - UI library
- **React DOM** - v19.0.0 - Web rendering
- **TypeScript** - v5.8.3 - Type-safe JavaScript

**Routing:**
- **Expo Router** - v5.0.3 - File-based routing (Next.js style)

**State Management:**
- **@tanstack/react-query** - v5.90.5 - Server state management
- **@nkzw/create-context-hook** - v1.1.0 - Context-based local state
- **Zustand** - v5.0.2 - Optional global state (lightweight)

**API Communication:**
- **tRPC Client** - v11.6.0 - Type-safe API client
- **@trpc/react-query** - v11.6.0 - React Query integration

**UI Components:**
- **Lucide React Native** - v0.475.0 - Icon library
- **React Native SVG** - v15.11.2 - SVG support
- **Expo Blur** - v14.1.4 - Blur effects
- **Expo Linear Gradient** - v14.1.4 - Gradient backgrounds

**Storage:**
- **@react-native-async-storage/async-storage** - v2.1.2 - Persistent storage

**Forms & Validation:**
- **Zod** - v4.1.12 - Schema validation

**Navigation:**
- **@react-navigation/native** - v7.1.6 - Navigation primitives
- **React Native Screens** - v4.10.0 - Native screen components
- **React Native Gesture Handler** - v2.24.0 - Touch gestures

**Platform-Specific:**
- **React Native Web** - v0.20.0 - Web platform support
- **React Native Safe Area Context** - v5.3.0 - Safe area handling

### Backend Stack

**Core Framework:**
- **Node.js** - v20+ - JavaScript runtime
- **Hono** - v4.10.1 - Lightweight web framework
- **TypeScript** - v5.8.3 - Type safety

**API Layer:**
- **tRPC Server** - v11.6.0 - Type-safe RPC framework
- **@hono/trpc-server** - v0.4.0 - tRPC adapter for Hono

**Serialization:**
- **SuperJSON** - v2.2.2 - Extended JSON serialization

**Validation:**
- **Zod** - v4.1.12 - Runtime type validation (shared with frontend)

**Development:**
- **Bun** - Fast JavaScript runtime and package manager
- **ESLint** - v9.31.0 - Code linting
- **Expo ESLint Config** - v9.2.0 - Preconfigured rules

### Database Stack

**Primary Database:**
- **MySQL** - v8.0+ - Relational database
  - **Storage Engine:** InnoDB (ACID compliance)
  - **Character Set:** utf8mb4_unicode_ci
  - **Features:**
    - UUID() function for primary keys
    - JSON data type support
    - Full-text search indexes
    - Foreign key constraints
    - CHECK constraints
    - Views for complex queries

**Database Client:**
- **mysql2** - v3.x - Fast MySQL client for Node.js
  - Promise-based API
  - Prepared statements (SQL injection prevention)
  - Connection pooling
  - Transaction support

**Security Library:**
- **bcryptjs** - v2.x - Password hashing
  - 12 salt rounds
  - One-way encryption
  - Brute force protection

**Caching (Planned):**
- **Redis** - v7+ - In-memory cache
  - Session storage
  - OTP codes
  - Rate limiting
  - Query caching

### Infrastructure & DevOps

**Development:**
- **Expo Go** - v53 - Mobile app for testing
- **Expo Dev Client** - Custom development builds
- **Ngrok** - v4.1.0 - Tunneling for local development

**Build & Deployment:**
- **Expo Application Services (EAS)** - Cloud build and deployment (future)
- **Docker** - Containerization (future)

**Monitoring (Planned):**
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **DataDog** - APM and monitoring

**Version Control:**
- **Git** - Source control
- **GitHub/GitLab** - Repository hosting

### Third-Party Services

**Email (Planned):**
- **SendGrid** or **AWS SES** - Transactional emails

**SMS (Planned):**
- **Twilio** - SMS notifications

**File Storage (Planned):**
- **AWS S3** or **Google Cloud Storage** - Object storage

**Authentication (Current):**
- Custom JWT-based authentication
- **Future:** Auth0, Clerk, or Supabase Auth

### Development Tools

**Code Quality:**
- **TypeScript** - Static type checking
- **ESLint** - Linting
- **Prettier** (implied) - Code formatting

**Testing (Planned):**
- **Jest** - Unit testing
- **React Native Testing Library** - Component testing
- **Detox** - E2E testing

**API Testing:**
- **Postman** or **Insomnia** - Manual API testing
- **tRPC testing utilities** - Automated API testing

---

## 5. Frontend Architecture

### Project Structure

```
app/
├── (tabs)/                      # Tab-based routes
│   ├── _layout.tsx             # Tab navigator configuration
│   ├── (dashboard)/            # Dashboard tab stack
│   │   ├── _layout.tsx         # Stack navigator
│   │   └── dashboard.tsx       # Dashboard screen
│   ├── (report)/               # Report tab stack
│   │   ├── _layout.tsx
│   │   ├── report-start.tsx
│   │   ├── type.tsx
│   │   ├── details.tsx
│   │   ├── people.tsx
│   │   ├── evidence.tsx
│   │   ├── review.tsx
│   │   └── success.tsx
│   ├── (learning)/             # Learning tab stack
│   │   ├── _layout.tsx
│   │   ├── learning.tsx
│   │   └── tabs/               # Learning sub-tabs
│   ├── (certification)/
│   └── logout.tsx
├── (admin)/                    # Admin routes (outside tabs)
│   ├── _layout.tsx
│   ├── dashboard.tsx
│   ├── ceo-dashboard.tsx
│   ├── chro-dashboard.tsx
│   ├── legal-dashboard.tsx
│   ├── cases.tsx
│   ├── case-detail.tsx
│   ├── complaints-detail.tsx
│   └── ...
├── _layout.tsx                 # Root layout
├── index.tsx                   # Landing page (/)
├── welcome.tsx                 # Welcome screen
├── admin-login.tsx             # Admin login (modal)
├── success.tsx                 # Success confirmation
└── +not-found.tsx              # 404 page

components/
├── ui/                         # Reusable UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Modal.tsx
│   ├── Tabs.tsx
│   ├── Toast.tsx
│   ├── Skeleton.tsx
│   ├── Tooltip.tsx
│   ├── Badge.tsx
│   ├── Progress.tsx
│   ├── Stepper.tsx
│   ├── Breadcrumbs.tsx
│   ├── LanguageSwitcher.tsx
│   └── index.ts                # Barrel export
├── auth/                       # Authentication components
│   ├── EmployeeAuthModal.tsx
│   └── OTPAuthModal.tsx
├── upload/                     # File upload components
│   └── SecureFileUpload.tsx
└── layout/                     # Layout components
    └── StickyFooterLayout.tsx

contexts/
├── ThemeContext.tsx            # Theme provider
└── LanguageContext.tsx         # Language provider

lib/
├── trpc.ts                     # tRPC client configuration
├── encryption.ts               # Client-side encryption utilities
└── fileUtils.ts                # File handling utilities

constants/
├── colors.ts                   # Color palette
├── translations.ts             # Multi-language strings
├── complaintCategories.ts      # Complaint types
└── adminRoles.ts               # Admin role definitions

theme.ts                        # Theme configuration
```

### Routing Architecture

**File-Based Routing (Expo Router v5)**

Expo Router uses Next.js-style file-based routing:

- **File = Route**: Each `.tsx` file in `app/` becomes a route
- **Folders = Path segments**: `app/welcome.tsx` → `/welcome`
- **(parentheses) = Route groups**: Don't affect URL, organize code
- **[brackets] = Dynamic routes**: `[id].tsx` captures parameter
- **_layout.tsx = Nested layout**: Wraps child routes

**Examples:**
```
app/index.tsx              → /
app/welcome.tsx            → /welcome
app/(tabs)/dashboard.tsx   → /dashboard (tabs present)
app/(admin)/cases.tsx      → /cases (no tabs, full screen)
app/[id].tsx               → /:id (dynamic)
```

**Navigation:**
```typescript
import { router } from 'expo-router';

// Navigate
router.push('/welcome');
router.replace('/dashboard');
router.back();

// With params
router.push(`/cases/${id}`);

// Access params
import { useLocalSearchParams } from 'expo-router';
const { id } = useLocalSearchParams();
```

### State Management Architecture

**Three-Tier State Strategy:**

1. **Server State** - React Query
   - Data from backend (complaints, users, ICC)
   - Automatic caching and invalidation
   - Optimistic updates

2. **Local State** - useState
   - Component-specific state (form inputs, toggles)
   - Short-lived, not shared

3. **Shared State** - Context API + createContextHook
   - User authentication
   - App settings
   - Current language
   - Theme

**State Flow:**

```
┌─────────────────────────────────────────────────────────┐
│                  Component Tree                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │   React Query Provider (Server State)             │ │
│  │   ┌───────────────────────────────────────────┐   │ │
│  │   │ Language Provider (Shared State)          │   │ │
│  │   │ ┌─────────────────────────────────────┐   │   │ │
│  │   │ │ Theme Provider (Shared State)       │   │   │ │
│  │   │ │ ┌───────────────────────────────┐   │   │   │ │
│  │   │ │ │   Components with useState    │   │   │   │ │
│  │   │ │ │      (Local State)            │   │   │   │ │
│  │   │ │ └───────────────────────────────┘   │   │   │ │
│  │   │ └─────────────────────────────────────┘   │   │ │
│  │   └───────────────────────────────────────────┘   │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

**Example: createContextHook Usage**

```typescript
// contexts/LanguageContext.tsx
import createContextHook from '@nkzw/create-context-hook';
import { useState } from 'react';

export const [LanguageProvider, useLanguage] = createContextHook(() => {
  const [language, setLanguage] = useState<'en' | 'hi' | 'te'>('en');
  
  return { language, setLanguage };
});

// In app/_layout.tsx
<ReactQueryProvider>
  <LanguageProvider>
    <ThemeProvider>
      <Slot />
    </ThemeProvider>
  </LanguageProvider>
</ReactQueryProvider>

// In any component
const { language, setLanguage } = useLanguage();
```

### Component Architecture

**Component Hierarchy:**

```
Atoms (Basic UI elements)
  ↓
Molecules (Combinations of atoms)
  ↓
Organisms (Sections of UI)
  ↓
Templates (Page layouts)
  ↓
Pages (Actual routes)
```

**Example:**
```
Button (Atom)
  ↓
Input (Atom)
  ↓
FormField (Molecule) = Input + Label + Error
  ↓
ComplaintForm (Organism) = Multiple FormFields + Button
  ↓
StickyFooterLayout (Template) = Header + Content + Footer
  ↓
ReportDetailsPage (Page) = Layout + Form + Navigation
```

**Component Design Principles:**

1. **Single Responsibility** - One component, one job
2. **Composability** - Build complex from simple
3. **Reusability** - DRY principle
4. **TypeScript** - Full type safety
5. **Accessibility** - testID, accessibilityLabel
6. **Platform-Aware** - Adapt to iOS/Android/Web

**Example Component:**

```typescript
// components/ui/Button.tsx
import { TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'destructive';
  disabled?: boolean;
  testID?: string;
};

export function Button({ 
  title, 
  onPress, 
  variant = 'primary', 
  disabled = false,
  testID 
}: ButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      style={[
        styles.button,
        styles[variant],
        disabled && styles.disabled
      ]}
      accessible
      accessibilityLabel={title}
      accessibilityRole="button"
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    ...Platform.select({
      web: { cursor: 'pointer' },
      default: {}
    })
  },
  primary: {
    backgroundColor: '#007AFF',
  },
  secondary: {
    backgroundColor: '#8E8E93',
  },
  destructive: {
    backgroundColor: '#FF3B30',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  }
});
```

### Cross-Platform Considerations

**Platform Detection:**

```typescript
import { Platform } from 'react-native';

if (Platform.OS === 'web') {
  // Web-specific code
} else if (Platform.OS === 'ios') {
  // iOS-specific code
} else {
  // Android-specific code
}

const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      web: { maxWidth: 1200, margin: 'auto' },
      ios: { paddingTop: 20 },
      android: { elevation: 5 },
    })
  }
});
```

**Responsive Design:**

```typescript
import { useWindowDimensions } from 'react-native';

function ResponsiveComponent() {
  const { width } = useWindowDimensions();
  
  const isSmall = width < 768;
  const isMedium = width >= 768 && width < 1024;
  const isLarge = width >= 1024;
  
  return (
    <View style={isSmall ? styles.mobile : styles.desktop}>
      {/* Content */}
    </View>
  );
}
```

**Web-Specific Features:**

```typescript
// Drag and drop (web only)
if (Platform.OS === 'web') {
  <div
    onDrop={handleDrop}
    onDragOver={handleDragOver}
  >
    {/* Drop zone */}
  </div>
}

// Client-side encryption (web only)
if (Platform.OS === 'web') {
  const encryptedData = await encryptFile(file);
} else {
  // Upload file directly, server-side encryption
}
```

---

## 6. Backend Architecture

### Project Structure

```
backend/
├── hono.ts                     # Main Hono server entry point
├── trpc/
│   ├── create-context.ts       # tRPC context creation
│   ├── app-router.ts           # Main tRPC router
│   └── routes/                 # Route modules
│       ├── auth/               # Authentication routes
│       │   ├── employee-login/
│       │   │   └── route.ts
│       │   ├── verify-2fa/
│       │   │   └── route.ts
│       │   ├── send-otp/
│       │   │   └── route.ts
│       │   ├── verify-otp/
│       │   │   └── route.ts
│       │   └── forgot-password/
│       │       └── route.ts
│       ├── posh/               # POSH complaint management
│       │   ├── create-complaint/
│       │   │   └── route.ts
│       │   ├── list-complaints/
│       │   │   └── route.ts
│       │   ├── get-complaint/
│       │   │   └── route.ts
│       │   ├── acknowledge-complaint/
│       │   │   └── route.ts
│       │   ├── start-inquiry/
│       │   │   └── route.ts
│       │   ├── update-inquiry-findings/
│       │   │   └── route.ts
│       │   ├── take-action/
│       │   │   └── route.ts
│       │   ├── get-sla-dashboard/
│       │   │   └── route.ts
│       │   ├── update-investigation-report/
│       │   │   └── route.ts
│       │   └── generate-investigation-report/
│       │       └── route.ts
│       ├── complaints/         # General complaints
│       │   ├── create/
│       │   ├── list/
│       │   ├── get/
│       │   ├── update-preferences/
│       │   ├── send-message/
│       │   └── generate-pdf/
│       ├── files/              # File management
│       │   └── upload/
│       ├── learning/           # Learning module
│       │   ├── get-policy/
│       │   ├── get-learning-content/
│       │   ├── get-quiz-questions/
│       │   ├── submit-quiz/
│       │   ├── get-certificates/
│       │   ├── generate-certificate/
│       │   └── admin/
│       │       ├── update-policy/
│       │       ├── update-video/
│       │       ├── manage-questions/
│       │       └── settings/
│       └── admin/              # Admin operations
│           ├── users/
│           │   ├── create/
│           │   ├── list/
│           │   └── update/
│           ├── audit/
│           │   └── log/
│           ├── cases/
│           │   ├── list/
│           │   ├── assign/
│           │   └── update-status/
│           └── dashboard/
│               ├── ceo/
│               ├── chro/
│               ├── legal/
│               ├── new-complaints/
│               ├── complaints-detail/
│               └── case-detail/
├── db/
│   ├── client.ts               # Database client setup
│   ├── schema.sql              # Database schema
│   ├── types.ts                # Database TypeScript types
│   ├── mock-data.sql           # Sample data for testing
│   └── POSH_IMPLEMENTATION.md  # POSH implementation docs
```

### tRPC Architecture

**Router Structure:**

```typescript
// backend/trpc/app-router.ts
import { router } from './trpc';
import { authRouter } from './routes/auth';
import { poshRouter } from './routes/posh';
import { adminRouter } from './routes/admin';
// ... other routers

export const appRouter = router({
  auth: authRouter,
  posh: poshRouter,
  admin: adminRouter,
  complaints: complaintsRouter,
  files: filesRouter,
  learning: learningRouter,
});

export type AppRouter = typeof appRouter;
```

**Procedure Types:**

1. **Public Procedure** - No authentication required
   ```typescript
   export const sendOTPProcedure = publicProcedure
     .input(z.object({ phone: z.string() }))
     .mutation(async ({ input }) => {
       // Send OTP
     });
   ```

2. **Protected Procedure** - Authentication required
   ```typescript
   export const createComplaintProcedure = protectedProcedure
     .input(complaintSchema)
     .mutation(async ({ ctx, input }) => {
       const userId = ctx.user.id; // User from context
       // Create complaint
     });
   ```

3. **Admin Procedure** - Admin role required
   ```typescript
   export const listAllComplaintsProcedure = adminProcedure
     .input(filterSchema)
     .query(async ({ ctx, input }) => {
       // List all complaints (admin only)
     });
   ```

**Context:**

```typescript
// backend/trpc/create-context.ts
export const createContext = async ({ req }: { req: Request }) => {
  // Extract token from header
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  
  // Verify and decode token
  const user = token ? await verifyToken(token) : null;
  
  return {
    user,
    db: databaseClient,
    req,
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;
```

### Repository Pattern

**MySQLRepository Class:**

Centralized data access layer with type-safe operations:

```typescript
// backend/db/mysql-repository.ts
export class MySQLRepository {
  private async logAudit(data: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
    // Centralized audit logging
  }

  async createComplaint(data: Omit<Complaint, 'id' | 'created_at' | 'updated_at'>): Promise<Complaint> {
    const mysql = getMySQL();

    // Use transaction for consistency
    return mysql.transaction(async (conn) => {
      // Insert complaint
      await conn.execute(
        `INSERT INTO complaints (id, complaint_id, organization_id, ...)
         VALUES (UUID(), ?, ?, ...)`,
        [data.complaint_id, data.organization_id, ...]
      );

      // Get created complaint
      const [complaints] = await conn.query(
        `SELECT * FROM complaints WHERE id = LAST_INSERT_ID()`
      );
      const complaint = complaints[0];

      // Create timeline entry
      await conn.execute(
        `INSERT INTO complaint_timeline (id, complaint_id, event_type, description)
         VALUES (UUID(), ?, 'complaint_filed', ?)`,
        [complaint.id, `Complaint filed via ${data.filing_mode}`]
      );

      // Audit log
      await this.logAudit({
        action_type: 'complaint_created',
        table_name: 'complaints',
        record_id: complaint.id,
        new_value: { complaint_id: complaint.complaint_id },
        is_sensitive_data: true,
      });

      return complaint;
    });
  }

  async generateComplaintId(location: string, year: number): Promise<string> {
    const mysql = getMySQL();
    const [result] = await mysql.query(
      `SELECT COUNT(*) as count FROM complaints WHERE YEAR(filing_date) = ?`,
      [year]
    );
    const count = result[0].count + 1;
    return `POSH/${location.toUpperCase()}/${year}/${String(count).padStart(4, '0')}`;
  }
  
  // More methods: get, list, update, delete...
}
```

### Database Layer

**MySQL Client Pattern:**

```typescript
// backend/db/mysql-client.ts
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

class MySQLClient {
  private pool: mysql.Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: parseInt(process.env.MYSQL_PORT || '3306'),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      connectionLimit: 100, // Connection pool size
      queueLimit: 0,
      waitForConnections: true,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    });
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const [rows] = await this.pool.execute(sql, params);
    return rows as T[];
  }

  async execute(sql: string, params?: any[]): Promise<void> {
    await this.pool.execute(sql, params);
  }

  async transaction<T>(callback: (conn: mysql.PoolConnection) => Promise<T>): Promise<T> {
    const connection = await this.pool.getConnection();
    await connection.beginTransaction();
    try {
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }
}

export const mysqlClient = new MySQLClient();

// Usage in repository
const result = await mysql.query(
  'SELECT * FROM complaints WHERE id = ?',
  [complaintId]
);
```

**Type Safety:**

```typescript
// db/types.ts
export type Complaint = {
  id: string;
  complaint_id: string;
  organization_id: string;
  filing_date: Date;
  incident_date: Date;
  incident_location: string;
  description: string;
  status: ComplaintStatus;
  // ... more fields
};

export type ComplaintStatus = 
  | 'submitted'
  | 'acknowledged'
  | 'under_inquiry'
  | 'inquiry_completed'
  | 'action_recommended'
  | 'action_taken'
  | 'closed'
  | 'dismissed'
  | 'withdrawn';
```

### Error Handling

**Structured Error Responses:**

```typescript
import { TRPCError } from '@trpc/server';

// In route
if (!complaint) {
  throw new TRPCError({
    code: 'NOT_FOUND',
    message: 'Complaint not found',
  });
}

if (!ctx.user) {
  throw new TRPCError({
    code: 'UNAUTHORIZED',
    message: 'You must be logged in',
  });
}

if (ctx.user.role !== 'admin') {
  throw new TRPCError({
    code: 'FORBIDDEN',
    message: 'Admin access required',
  });
}

// Validation error (automatic from Zod)
const schema = z.object({
  email: z.string().email(),
});
// If validation fails, tRPC throws 'BAD_REQUEST' automatically
```

**Error Codes:**
- `BAD_REQUEST` - Invalid input (400)
- `UNAUTHORIZED` - Not authenticated (401)
- `FORBIDDEN` - Insufficient permissions (403)
- `NOT_FOUND` - Resource not found (404)
- `INTERNAL_SERVER_ERROR` - Server error (500)

---

## 7. Database Architecture

### Database Technology

**Primary Database:** MySQL 8.0+
- **Storage Engine:** InnoDB (ACID compliance, foreign key support)
- **Character Set:** utf8mb4_unicode_ci (full Unicode support)
- **Connection Pooling:** mysql2/promise with optimized settings
- **Connection Pool Size:** 100 concurrent connections (configurable)
- **Connection Timeout:** 10 seconds
- **Keep-Alive:** Enabled with 10-second initial delay

### Schema Overview

**17 Main Tables:**

1. **users** - Authentication and authorization
2. **organizations** - Organization master data
3. **icc_committees** - ICC composition and details
4. **icc_members** - Committee member records
5. **aggrieved_women** - Complainant information
6. **complaints** - Main complaint records
7. **complaint_timeline** - Event history
8. **inquiries** - Investigation details
9. **conciliation** - Conciliation records
10. **interim_relief** - Interim relief measures
11. **actions_taken** - Disciplinary actions
12. **false_complaint_actions** - Actions for false complaints
13. **annual_reports** - Section 21 annual reports
14. **awareness_programs** - Training records
15. **policy_displays** - Policy compliance tracking
16. **evidence_files** - File metadata
17. **audit_logs** - Comprehensive audit trail

### Entity Relationship Diagram

```
┌─────────────────┐
│     users       │
│   (Auth/Authz)  │
└────────┬────────┘
         │
         │
┌────────┴────────┐
│ organizations   │
└────────┬────────┘
         │
         ├──────────┬──────────┬──────────┐
         │          │          │          │
    ┌────┴────┐ ┌──┴────┐ ┌───┴──────┐ ┌┴────────────┐
    │   ICC   │ │ users │ │complaints│ │annual_      │
    │committees│ │  ref  │ │          │ │reports      │
    └────┬────┘ └───────┘ └────┬─────┘ └─────────────┘
         │                     │
    ┌────┴──────┐         ┌────┴────────┐
    │    ICC    │         │ aggrieved_  │
    │  members  │         │   women     │
    └───────────┘         └─────────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
    ┌────┴────┐          ┌─────┴───────┐     ┌──────┴──────┐
    │ inquiry │          │  timeline   │     │   evidence  │
    │         │          │             │     │    files    │
    └────┬────┘          └─────────────┘     └─────────────┘
         │
         ├──────────┬──────────┬──────────┐
         │          │          │          │
    ┌────┴────┐ ┌──┴────┐ ┌───┴──────┐ ┌┴────────────┐
    │ actions │ │interim│ │concilia- │ │false_actions│
    │  taken  │ │relief │ │   tion   │ │             │
    └─────────┘ └───────┘ └──────────┘ └─────────────┘
                    │
              ┌─────┴─────┐
              │audit_logs │
              │(All tables)│
              └───────────┘
```

### Key Constraints

**Statutory Compliance:**

```sql
-- Acknowledgment within 7 days
CONSTRAINT check_acknowledgment_deadline CHECK (
  acknowledgment_date IS NULL OR 
  acknowledgment_date <= filing_date + INTERVAL '7 days'
)

-- Inquiry completion within 90 days
CONSTRAINT check_inquiry_deadline CHECK (
  inquiry_end_date IS NULL OR 
  inquiry_end_date <= filing_date + INTERVAL '90 days'
)

-- Action implementation within 60 days
CONSTRAINT check_implementation_deadline CHECK (
  action_implementation_date IS NULL OR
  action_implementation_date <= action_recommended_date + INTERVAL '60 days'
)

-- ICC composition: minimum 4 members
-- (Enforced by function validate_icc_composition())

-- ICC composition: 50% women
-- (Enforced by function validate_icc_composition())

-- No monetary settlement in conciliation
CONSTRAINT check_no_monetary_settlement CHECK (
  settlement_terms IS NULL OR 
  LOWER(settlement_terms) NOT LIKE '%money%' AND 
  LOWER(settlement_terms) NOT LIKE '%monetary%' AND
  LOWER(settlement_terms) NOT LIKE '%compensation%'
)
```

**Data Integrity:**

```sql
-- Anonymous complaint XOR identified complaint
CONSTRAINT check_anonymous CHECK (
  (is_anonymous = TRUE AND aggrieved_woman_id IS NULL AND tracking_id IS NOT NULL) OR
  (is_anonymous = FALSE AND aggrieved_woman_id IS NOT NULL)
)

-- Minimum description length (100 words ~500 characters)
CONSTRAINT check_description_length CHECK (LENGTH(description) >= 100)

-- Presiding officer must be female and senior
CONSTRAINT check_presiding_officer CHECK (
  (member_type = 'presiding_officer' AND gender = 'female' AND is_senior_level = TRUE) OR
  (member_type != 'presiding_officer')
)
```

### Indexes

**Performance Optimization:**

```sql
-- Complaints table
CREATE INDEX idx_complaints_filing_date ON complaints(filing_date);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_organization ON complaints(organization_id);
CREATE INDEX idx_complaints_respondent ON complaints(respondent_name);
CREATE INDEX idx_complaints_tracking ON complaints(tracking_id) WHERE is_anonymous = TRUE;
CREATE INDEX idx_complaints_search ON complaints USING gin(to_tsvector('english', description));

-- Timeline table
CREATE INDEX idx_timeline_complaint ON complaint_timeline(complaint_id);
CREATE INDEX idx_timeline_event_date ON complaint_timeline(event_date);

-- Audit logs
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_table ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
```

### Views

**Common Query Views:**

```sql
-- Active complaints with SLA status
CREATE VIEW v_active_complaints_sla AS
SELECT 
  c.id,
  c.complaint_id,
  c.filing_date,
  c.status,
  EXTRACT(DAY FROM CURRENT_DATE - c.filing_date) AS days_since_filing,
  CASE 
    WHEN c.acknowledgment_date IS NULL AND EXTRACT(DAY FROM CURRENT_DATE - c.filing_date) > 7 
      THEN 'acknowledgment_overdue'
    WHEN c.inquiry_start_date IS NOT NULL AND c.inquiry_end_date IS NULL 
         AND EXTRACT(DAY FROM CURRENT_DATE - c.filing_date) > 90 
      THEN 'inquiry_overdue'
    WHEN c.status = 'action_recommended' 
      THEN 'action_pending'
    ELSE 'on_track'
  END AS sla_status
FROM complaints c
WHERE c.status NOT IN ('closed', 'withdrawn', 'dismissed');

-- ICC composition compliance
CREATE VIEW v_icc_compliance AS
SELECT 
  ic.id,
  ic.location_name,
  COUNT(im.id) AS total_members,
  COUNT(CASE WHEN im.gender = 'female' THEN 1 END) AS female_members,
  CASE 
    WHEN COUNT(im.id) >= 4 
         AND COUNT(CASE WHEN im.gender = 'female' THEN 1 END) >= (COUNT(im.id) / 2)
         AND COUNT(CASE WHEN im.member_type = 'presiding_officer' THEN 1 END) = 1
      THEN TRUE
    ELSE FALSE
  END AS is_compliant
FROM icc_committees ic
LEFT JOIN icc_members im ON ic.id = im.icc_id
GROUP BY ic.id;
```

### Stored Functions

```sql
-- Generate complaint ID
CREATE OR REPLACE FUNCTION generate_complaint_id(org_id UUID, location VARCHAR)
RETURNS VARCHAR AS $$
DECLARE
  year VARCHAR(4);
  count INTEGER;
  new_id VARCHAR(100);
BEGIN
  year := EXTRACT(YEAR FROM CURRENT_DATE)::VARCHAR;
  SELECT COUNT(*) + 1 INTO count 
  FROM complaints 
  WHERE organization_id = org_id 
    AND EXTRACT(YEAR FROM filing_date) = EXTRACT(YEAR FROM CURRENT_DATE);
  
  new_id := 'POSH/' || UPPER(location) || '/' || year || '/' || LPAD(count::VARCHAR, 4, '0');
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Validate ICC composition
CREATE OR REPLACE FUNCTION validate_icc_composition(icc_committee_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  total_members INTEGER;
  female_members INTEGER;
  presiding_officers INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_members FROM icc_members WHERE icc_id = icc_committee_id;
  SELECT COUNT(*) INTO female_members FROM icc_members WHERE icc_id = icc_committee_id AND gender = 'female';
  SELECT COUNT(*) INTO presiding_officers FROM icc_members WHERE icc_id = icc_committee_id AND member_type = 'presiding_officer';
  
  RETURN total_members >= 4 AND female_members >= (total_members / 2) AND presiding_officers = 1;
END;
$$ LANGUAGE plpgsql;
```

### Database Client Architecture

**Three-Layer Approach:**

1. **mysql-client.ts** - Low-level MySQL connection management
   - Connection pooling
   - Transaction support
   - Security utilities (password hashing, verification)
   - Batch operations
   - Health checks

2. **mysql-repository.ts** - Data access layer
   - Type-safe CRUD operations
   - Business logic validation
   - Audit logging integration
   - Complex query handlers

3. **client.ts** - Database lifecycle management
   - Initialization and shutdown
   - Connection pool monitoring
   - Health check endpoints

### Database Backup Strategy

**Backup Approach:**

1. **Full Backups** - Daily at 2 AM using mysqldump
2. **Incremental Backups** - Every 6 hours using binary logs
3. **Binary Log Backups** - Continuous for point-in-time recovery
4. **Retention Policy**:
   - Daily backups: 30 days
   - Weekly backups: 3 months
   - Monthly backups: 7 years (legal requirement)

**Point-in-Time Recovery:**
- Can restore to any point using binary logs
- MySQL binary log (binlog) based recovery
- Automated backup script with S3/cloud storage upload

**Backup Script:**
```bash
#!/bin/bash
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mysqldump posh_compliance | gzip > backup_$TIMESTAMP.sql.gz
# Upload to cloud storage
# Clean up old backups
```

---

## 8. Security Architecture

### Authentication & Authorization

**Authentication Flow:**

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ 1. Login Request (email + password)
       ├──────────────────────────────────────>
       │                                      ┌────────────┐
       │                                      │   Server   │
       │                                      └──────┬─────┘
       │                                             │ 2. Validate credentials
       │                                             │    (bcrypt password check)
       │                                             │
       │ 3. JWT Token + User Data                   │
       <────────────────────────────────────────────┤
       │                                             │
       │ 4. Store token (AsyncStorage/LocalStorage) │
       │                                             │
       │ 5. API Request with Bearer Token           │
       ├────────────────────────────────────���─>    │
       │                                             │
       │                                             │ 6. Verify JWT
       │                                             │ 7. Extract user from context
       │                                             │ 8. Check permissions
       │                                             │
       │ 9. Protected Data                           │
       <────────────────────────────────────────────┤
       │                                             │
```

**JWT Payload:**

```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "employee",
  "org_id": "org-uuid",
  "iat": 1704067200,
  "exp": 1704153600
}
```

**Role-Based Access Control (RBAC):**

```typescript
enum UserRole {
  EMPLOYEE = 'employee',
  CONTRACTOR = 'contractor',
  ADMIN = 'admin',
  ICC_MEMBER = 'icc_member',
  PRESIDING_OFFICER = 'presiding_officer',
  CEO = 'ceo',
  CHRO = 'chro',
  LEGAL = 'legal',
}

// Permissions matrix
const permissions = {
  [UserRole.EMPLOYEE]: ['file_complaint', 'view_own_complaints'],
  [UserRole.ICC_MEMBER]: ['view_assigned_cases', 'update_investigation'],
  [UserRole.ADMIN]: ['view_all_cases', 'manage_users', 'generate_reports'],
  [UserRole.CEO]: ['view_executive_dashboard', 'approve_actions'],
  // ...
};

// Middleware
const hasPermission = (ctx: Context, permission: string) => {
  const userPermissions = permissions[ctx.user.role];
  return userPermissions.includes(permission);
};
```

### Data Encryption

**Encryption at Rest:**

- **Database Encryption**: PostgreSQL Transparent Data Encryption (TDE)
- **Sensitive Fields**: Application-level encryption for PII
  - Email addresses
  - Phone numbers
  - Personal details in complaints

**Encryption in Transit:**

- **HTTPS/TLS 1.3** - All API communication
- **Certificate Pinning** - Mobile apps (production)

**File Encryption:**

```typescript
// Client-side (Web only)
async function encryptFile(file: File): Promise<EncryptedFile> {
  // Generate AES-GCM 256-bit key
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  
  // Generate random 12-byte IV
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  // Read file as ArrayBuffer
  const fileData = await file.arrayBuffer();
  
  // Encrypt
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    fileData
  );
  
  // Export key
  const exportedKey = await crypto.subtle.exportKey('jwk', key);
  
  return {
    ciphertext: arrayBufferToBase64(ciphertext),
    iv: arrayBufferToBase64(iv),
    key: JSON.stringify(exportedKey),
  };
}

// Mobile: Server-side encryption instead (WebCrypto not available)
```

### Input Validation & Sanitization

**Zod Schema Validation:**

```typescript
// Shared schema (frontend + backend)
export const complaintSchema = z.object({
  organization_id: z.string().uuid(),
  is_anonymous: z.boolean(),
  filing_mode: z.enum(['written', 'email', 'verbal', 'online']),
  incident_date: z.string().date(),
  incident_location: z.string().min(5),
  harassment_type: z.enum([
    'physical_contact',
    'demand_sexual_favours',
    'sexually_coloured_remarks',
    'showing_pornography',
    'other_unwelcome_physical_verbal_nonverbal_conduct'
  ]),
  description: z.string().min(100), // Minimum 100 characters
  respondent_name: z.string().min(2),
  severity: z.enum(['minor', 'moderate', 'major', 'severe']).optional(),
  // ...
});

// Frontend: Type-safe form
type ComplaintInput = z.infer<typeof complaintSchema>;

// Backend: Automatic validation
export const createComplaintProcedure = protectedProcedure
  .input(complaintSchema) // Zod validates automatically
  .mutation(async ({ ctx, input }) => {
    // input is validated and typed
  });
```

**SQL Injection Prevention:**

```typescript
// ✅ Correct: Parameterized query
await db.query(
  'SELECT * FROM complaints WHERE id = $1 AND user_id = $2',
  [complaintId, userId]
);

// ❌ Wrong: String concatenation (vulnerable)
await db.query(
  `SELECT * FROM complaints WHERE id = '${complaintId}'`
);
```

**XSS Prevention:**

- React Native automatically escapes JSX
- Explicit sanitization for `dangerouslySetInnerHTML` (avoid)
- Content Security Policy headers on web

### Audit Logging

**What's Logged:**

```typescript
interface AuditLog {
  id: string;
  user_id: string;
  action_type: string; // 'complaint_created', 'status_changed', etc.
  table_name: string;
  record_id: string;
  old_value: any; // JSONB
  new_value: any; // JSONB
  timestamp: Date;
  ip_address: string;
  user_agent: string;
  is_sensitive_data: boolean;
}

// Usage
await auditLog({
  action_type: 'complaint_viewed',
  table_name: 'complaints',
  record_id: complaintId,
  is_sensitive_data: true,
  user_id: ctx.user.id,
  ip_address: ctx.req.headers.get('x-forwarded-for'),
  user_agent: ctx.req.headers.get('user-agent'),
});
```

**Sensitive Operations Logged:**
- User login/logout
- Complaint filing
- Evidence file access
- Status changes
- Investigation report updates
- Data exports
- User creation/deletion

### Rate Limiting

**API Rate Limits:**

```typescript
// Planned: Redis-based rate limiting
const rateLimiter = {
  '/api/auth/send-otp': '10 requests per hour per IP',
  '/api/auth/verify-otp': '5 requests per 5 minutes per phone',
  '/api/complaints/create': '10 requests per hour per user',
  '/api/*': '1000 requests per hour per user',
};
```

### Security Headers

```typescript
// Hono middleware
app.use('*', async (c, next) => {
  await next();
  
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  c.header('Content-Security-Policy', "default-src 'self'");
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});
```

---

## 9. Integration Architecture

### Email Integration

**Service:** SendGrid or AWS SES

**Email Types:**

1. **Acknowledgment Email** - Sent when complaint is acknowledged
2. **Status Update Email** - Sent on every status change
3. **Action Taken Email** - Sent when action is implemented
4. **Password Reset Email** - Forgot password flow
5. **OTP Email** - Alternative to SMS OTP

**Template Example:**

```typescript
interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  text: string; // Plain text fallback
}

async function sendAcknowledgmentEmail(complaint: Complaint) {
  const template: EmailTemplate = {
    to: complaint.email,
    subject: `Complaint ${complaint.complaint_id} Acknowledged`,
    html: `
      <h1>Complaint Acknowledged</h1>
      <p>Dear ${complaint.name},</p>
      <p>Your complaint (ID: ${complaint.complaint_id}) has been acknowledged by our ICC.</p>
      <p><strong>What happens next:</strong></p>
      <ul>
        <li>Investigation will begin within 90 days</li>
        <li>You will receive regular updates</li>
        <li>You can track status anytime</li>
      </ul>
      <p>Track your complaint: <a href="${trackingUrl}">Click here</a></p>
    `,
    text: `Your complaint ${complaint.complaint_id} has been acknowledged...`,
  };
  
  await emailService.send(template);
}
```

### SMS Integration

**Service:** Twilio

**SMS Types:**

1. **OTP Code** - For authentication
2. **Acknowledgment SMS** - Complaint acknowledged
3. **Critical Status Update** - Urgent notifications

**Example:**

```typescript
async function sendOTP(phone: string): Promise<string> {
  const otp = generateOTP(); // 6-digit code
  
  await smsService.send({
    to: phone,
    body: `Your EthicsShield OTP is: ${otp}. Valid for 5 minutes. Do not share.`,
  });
  
  // Store in Redis with 5-minute expiry
  await redis.setex(`otp:${phone}`, 300, otp);
  
  return otp;
}
```

### File Storage Integration

**Service:** AWS S3 or Google Cloud Storage

**Storage Structure:**

```
s3://ethicsshield-evidence/
├── org-uuid-1/
│   ├── complaint-uuid-1/
│   │   ├── file-1-encrypted.bin
│   │   ├── file-1-metadata.json
│   │   ├── file-2-encrypted.bin
│   │   └── file-2-metadata.json
│   └── complaint-uuid-2/
│       └── ...
├── org-uuid-2/
└── reports/
    ├── annual-2024.pdf
    └── investigation-report-uuid-1.pdf
```

**Upload Flow:**

```typescript
async function uploadEvidence(
  file: File,
  complaintId: string,
  encryptionData: EncryptedFile
): Promise<string> {
  const key = `${orgId}/${complaintId}/${uuidv4()}.bin`;
  
  // Upload encrypted file
  await s3.putObject({
    Bucket: 'ethicsshield-evidence',
    Key: key,
    Body: Buffer.from(encryptionData.ciphertext, 'base64'),
    ContentType: 'application/octet-stream',
    Metadata: {
      originalName: file.name,
      originalType: file.type,
      encryptedBy: 'client',
    },
  });
  
  // Store metadata in database
  await db.query(`
    INSERT INTO evidence_files (complaint_id, file_name, storage_path, encryption_key_id)
    VALUES ($1, $2, $3, $4)
  `, [complaintId, file.name, key, encryptionData.key]);
  
  return key;
}
```

### PDF Generation

**Library:** PDFKit or Puppeteer

**Report Types:**

1. **Complaint Summary** - For complainant
2. **Investigation Report** - For ICC
3. **Annual Report** - For District Officer
4. **Certificate** - Training certificates

**Example:**

```typescript
import PDFDocument from 'pdfkit';

async function generateInvestigationReport(
  complaintId: string
): Promise<Buffer> {
  const data = await getInvestigationReportData(complaintId);
  
  const doc = new PDFDocument();
  const buffers: Buffer[] = [];
  
  doc.on('data', buffers.push.bind(buffers));
  
  // Header
  doc.fontSize(20).text('Investigation Report', { align: 'center' });
  doc.moveDown();
  
  // Case Information
  doc.fontSize(14).text('A. Case Information');
  doc.fontSize(10).text(`Case ID: ${data.caseInformation.caseId}`);
  doc.text(`Filing Date: ${data.caseInformation.filingDate}`);
  doc.moveDown();
  
  // ... More sections
  
  doc.end();
  
  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(buffers)));
  });
}
```

---

## 10. Deployment Architecture

### Environment Setup

**Environments:**

1. **Development** - Local development
2. **Staging** - Pre-production testing
3. **Production** - Live environment

**Configuration:**

```env
# .env.development
DATABASE_URL=postgresql://localhost:5432/ethicsshield_dev
REDIS_URL=redis://localhost:6379
AWS_S3_BUCKET=ethicsshield-dev
SENDGRID_API_KEY=dev_key
NODE_ENV=development

# .env.production
DATABASE_URL=postgresql://prod-db.example.com:5432/ethicsshield
REDIS_URL=redis://prod-redis.example.com:6379
AWS_S3_BUCKET=ethicsshield-prod
SENDGRID_API_KEY=prod_key
NODE_ENV=production
```

### Deployment Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      CDN (CloudFlare)                       │
│                    Static Assets, Cache                     │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────────┐
│                   Load Balancer (ALB)                       │
│                   SSL Termination                           │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
┌────────┴─────┐  ┌──────┴──────┐  ┌────┴─────────┐
│  Web Server  │  │ Web Server  │  │ Web Server   │
│   (Node.js   │  │  (Node.js   │  │  (Node.js    │
│    + Hono)   │  │   + Hono)   │  │   + Hono)    │
│              │  │             │  │              │
│ Container 1  │  │ Container 2 │  │ Container 3  │
└────────┬─────┘  └──────┬──────┘  └────┬─────────┘
         │               │               │
         └───────────────┼───────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
┌────────┴─────┐  ┌──────┴──────┐  ┌────┴─────────┐
│  PostgreSQL  │  │    Redis    │  │   AWS S3     │
│   (Primary)  │  │    Cache    │  │ File Storage │
└────────┬─────┘  └─────────────┘  └──────────────┘
         │
┌────────┴─────┐
│  PostgreSQL  │
│  (Replica)   │
│   Read-only  │
└──────────────┘
```

### Containerization

**Dockerfile:**

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

# Stage 2: Production
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

**Docker Compose (Development):**

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/ethicsshield
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
  
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ethicsshield
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/db/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "5432:5432"
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### CI/CD Pipeline

**GitHub Actions Workflow:**

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun test
      - run: bun run lint
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: docker/build-push-action@v4
        with:
          push: true
          tags: ethicsshield:${{ github.sha }}
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        run: |
          kubectl set image deployment/ethicsshield \
            app=ethicsshield:${{ github.sha }}
          kubectl rollout status deployment/ethicsshield
```

---

## 11. Performance & Scalability

### Performance Targets

**Response Times:**
- **P50**: < 100ms
- **P95**: < 500ms
- **P99**: < 1000ms

**Throughput:**
- **API**: 1000 requests/second
- **Concurrent Users**: 10,000+
- **Database**: 5000 transactions/second

### Optimization Strategies

**1. Database Optimization:**

```sql
-- Indexes for common queries
CREATE INDEX CONCURRENTLY idx_complaints_status_date 
  ON complaints(status, filing_date DESC);

-- Partial index for active cases
CREATE INDEX idx_active_complaints 
  ON complaints(status) 
  WHERE status NOT IN ('closed', 'withdrawn', 'dismissed');

-- Full-text search
CREATE INDEX idx_complaints_fulltext 
  ON complaints 
  USING gin(to_tsvector('english', description));
```

**2. Caching Strategy:**

```typescript
// Redis caching
async function getComplaint(id: string): Promise<Complaint> {
  // Check cache
  const cached = await redis.get(`complaint:${id}`);
  if (cached) return JSON.parse(cached);
  
  // Query database
  const complaint = await db.query(/* ... */);
  
  // Cache for 5 minutes
  await redis.setex(`complaint:${id}`, 300, JSON.stringify(complaint));
  
  return complaint;
}

// Cache invalidation
async function updateComplaintStatus(id: string, status: string) {
  await db.query(/* UPDATE */);
  
  // Invalidate cache
  await redis.del(`complaint:${id}`);
}
```

**3. Query Optimization:**

```typescript
// ✅ Select only needed columns
SELECT id, complaint_id, status, filing_date 
FROM complaints 
WHERE organization_id = $1;

// ❌ Avoid SELECT *
SELECT * FROM complaints WHERE organization_id = $1;

// ✅ Pagination
SELECT * FROM complaints 
WHERE organization_id = $1 
ORDER BY filing_date DESC 
LIMIT 50 OFFSET 0;

// ✅ JOINs with indexes
SELECT c.*, u.name as complainant_name
FROM complaints c
JOIN aggrieved_women u ON c.aggrieved_woman_id = u.id
WHERE c.organization_id = $1;
```

**4. React Query Caching:**

```typescript
// Automatic caching and refetching
const { data, isLoading } = trpc.posh.listComplaints.useQuery(
  { organization_id: orgId },
  {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
  }
);

// Optimistic updates
const updateMutation = trpc.posh.updateStatus.useMutation({
  onMutate: async (newData) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries(['complaints']);
    
    // Snapshot previous value
    const previous = queryClient.getQueryData(['complaints']);
    
    // Optimistically update
    queryClient.setQueryData(['complaints'], (old) => ({
      ...old,
      status: newData.status,
    }));
    
    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    queryClient.setQueryData(['complaints'], context.previous);
  },
  onSettled: () => {
    // Refetch after mutation
    queryClient.invalidateQueries(['complaints']);
  },
});
```

**5. Code Splitting:**

```typescript
// Lazy load admin routes
const AdminDashboard = lazy(() => import('./admin/dashboard'));
const Cases = lazy(() => import('./admin/cases'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/cases" element={<Cases />} />
      </Routes>
    </Suspense>
  );
}
```

### Horizontal Scaling

**Load Balancing:**

```
User → Load Balancer → [Server 1, Server 2, Server 3, ...]
```

**Stateless Servers:**
- No session data stored on servers
- JWT tokens for authentication
- All state in database or Redis
- Any server can handle any request

**Database Scaling:**

```
┌──────────────┐
│   Primary    │ ← Writes
│  (Read/Write)│
└───────┬──────┘
        │ Replication
        ├──────────┬──────────┬──────────┐
┌───────┴──┐ ┌─────┴────┐ ┌───┴───────┐ ┌───┴───────┐
│ Replica 1│ │Replica 2 │ │ Replica 3 │ │ Replica 4 │
│ (Read)   │ │ (Read)   │ │  (Read)   │ │  (Read)   │
└──────────┘ └──────────┘ └───────────┘ └───────────┘
```

---

## 12. Monitoring & Observability

### Logging

**Log Levels:**

```typescript
enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context: {
    userId?: string;
    requestId?: string;
    endpoint?: string;
    duration?: number;
  };
  metadata?: any;
}

// Structured logging
logger.info('Complaint created', {
  complaint_id: 'POSH/HYD/2025/0001',
  user_id: userId,
  duration: 150,
});
```

**Log Aggregation:**
- Ship logs to ELK Stack (Elasticsearch, Logstash, Kibana)
- Or use DataDog, Splunk, CloudWatch

### Error Tracking

**Sentry Integration:**

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1, // 10% of transactions
});

// Automatic error capture
app.use(Sentry.Handlers.errorHandler());

// Manual error tracking
try {
  await createComplaint(data);
} catch (error) {
  Sentry.captureException(error, {
    user: { id: userId },
    tags: { feature: 'complaint_creation' },
  });
  throw error;
}
```

### Application Performance Monitoring

**Metrics to Track:**

1. **Response Time** - API endpoint latency
2. **Throughput** - Requests per second
3. **Error Rate** - % of failed requests
4. **Database Query Time** - Slow query detection
5. **Memory Usage** - Heap size, GC pauses
6. **CPU Usage** - Server load

**Custom Metrics:**

```typescript
// Prometheus metrics
const complaintCreationCounter = new Counter({
  name: 'complaints_created_total',
  help: 'Total number of complaints created',
  labelNames: ['organization', 'category'],
});

complaintCreationCounter.inc({ organization: orgId, category: 'posh' });

const complaintProcessingDuration = new Histogram({
  name: 'complaint_processing_duration_seconds',
  help: 'Time to process complaint',
  buckets: [0.1, 0.5, 1, 2, 5],
});

complaintProcessingDuration.observe(duration);
```

### Health Checks

```typescript
app.get('/health', async (c) => {
  const checks = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkS3(),
  ]);
  
  const isHealthy = checks.every((check) => check.status === 'ok');
  
  return c.json({
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    checks,
  }, isHealthy ? 200 : 503);
});

async function checkDatabase() {
  try {
    await db.query('SELECT 1');
    return { service: 'database', status: 'ok' };
  } catch (error) {
    return { service: 'database', status: 'error', message: error.message };
  }
}
```

---

## 13. Disaster Recovery & Business Continuity

### Backup Strategy

**Database Backups:**
- **Full backup**: Daily at 2 AM
- **Incremental**: Every 6 hours
- **WAL archiving**: Continuous
- **Retention**: 30 days daily, 3 months weekly, 7 years monthly

**Backup Script:**

```bash
#!/bin/bash
# backup.sh
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR=/backups
DB_NAME=ethicsshield

# Full backup
pg_dump $DB_NAME | gzip > $BACKUP_DIR/full_$TIMESTAMP.sql.gz

# Upload to S3
aws s3 cp $BACKUP_DIR/full_$TIMESTAMP.sql.gz \
  s3://ethicsshield-backups/database/

# Clean up old backups (> 30 days)
find $BACKUP_DIR -name "full_*.sql.gz" -mtime +30 -delete
```

### Disaster Recovery Plan

**RTO (Recovery Time Objective):** 4 hours  
**RPO (Recovery Point Objective):** 15 minutes

**Recovery Steps:**

1. **Declare Disaster** - Incident commander assessment
2. **Activate DR Site** - Spin up standby environment
3. **Restore Database** - From latest backup
4. **Update DNS** - Point to DR site
5. **Verify Functionality** - Run smoke tests
6. **Notify Users** - Communication plan
7. **Post-Mortem** - Document lessons learned

### High Availability Setup

**Multi-Region Deployment:**

```
Region 1 (Primary)          Region 2 (Standby)
┌─────────────────┐        ┌─────────────────┐
│  Load Balancer  │        │  Load Balancer  │
├─────────────────┤        ├─────────────────┤
│   App Servers   │        │   App Servers   │
│    (Active)     │        │   (Standby)     │
├─────────────────┤        ├─────────────────┤
│   PostgreSQL    │──────> │   PostgreSQL    │
│    (Primary)    │ Async  │    (Replica)    │
│                 │ Repl   │                 │
└─────────────────┘        └─────────────────┘
```

---

## 14. Development Practices

### Code Quality

**TypeScript Strict Mode:**

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

**ESLint Configuration:**

```json
{
  "extends": ["expo", "plugin:@typescript-eslint/recommended"],
  "rules": {
    "no-console": ["warn", { "allow": ["warn", "error"] }],
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn"
  }
}
```

### Testing Strategy

**Unit Tests (Jest):**

```typescript
// services/ComplaintService.test.ts
describe('ComplaintService', () => {
  it('should generate complaint ID in correct format', () => {
    const id = generateComplaintId('HYD', 2025);
    expect(id).toMatch(/^POSH\/HYD\/2025\/\d{4}$/);
  });
  
  it('should validate minimum description length', () => {
    expect(() => {
      validateComplaint({ description: 'Too short' });
    }).toThrow('Description must be at least 100 words');
  });
});
```

**Integration Tests:**

```typescript
// routes/posh/create-complaint.test.ts
describe('POST /api/trpc/posh.createComplaint', () => {
  it('should create complaint with valid data', async () => {
    const response = await trpcClient.posh.createComplaint.mutate(validData);
    
    expect(response.success).toBe(true);
    expect(response.complaint_id).toBeDefined();
  });
  
  it('should reject complaint with short description', async () => {
    await expect(
      trpcClient.posh.createComplaint.mutate(invalidData)
    ).rejects.toThrow();
  });
});
```

**E2E Tests (Detox):**

```typescript
// e2e/complaintFlow.test.ts
describe('Complaint Filing Flow', () => {
  it('should allow employee to file complaint', async () => {
    await element(by.id('login-button')).tap();
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password');
    await element(by.id('submit-login')).tap();
    
    await element(by.id('report-new-button')).tap();
    // ... fill form
    await element(by.id('submit-complaint')).tap();
    
    await expect(element(by.text('Complaint submitted'))).toBeVisible();
  });
});
```

### Version Control

**Git Workflow:**

```
main (production)
 ↑
develop
 ↑
feature/add-sms-notifications
feature/improve-dashboard
bugfix/fix-file-upload
```

**Commit Convention:**

```
feat: Add SMS notification support
fix: Fix file upload encryption on Safari
docs: Update API documentation
refactor: Simplify complaint validation logic
test: Add unit tests for ICC composition validation
chore: Update dependencies
```

### Documentation

**Code Documentation:**

```typescript
/**
 * Creates a new POSH complaint in the system.
 * 
 * @param data - Complaint input data validated against complaintSchema
 * @returns Created complaint with generated ID
 * @throws {TRPCError} NOT_FOUND if organization doesn't exist
 * @throws {TRPCError} BAD_REQUEST if validation fails
 * 
 * @example
 * ```ts
 * const complaint = await createComplaint({
 *   organization_id: 'uuid',
 *   incident_date: '2025-01-15',
 *   description: 'Detailed description...',
 *   // ... other fields
 * });
 * ```
 */
export async function createComplaint(
  data: ComplaintInput
): Promise<Complaint> {
  // Implementation
}
```

---

## 15. Future Roadmap

### Phase 2 (3-6 months)

**AI-Powered Features:**
- Sentiment analysis of complaints
- Pattern detection for proactive intervention
- Risk scoring for departments/individuals
- Automated report summarization

**Enhanced Analytics:**
- Predictive modeling for complaint trends
- What-if scenario analysis
- Benchmark comparison (industry averages)
- Real-time dashboards

**Integration Enhancements:**
- Microsoft Teams/Slack notifications
- Google Workspace integration
- Zoom/Teams for virtual hearings
- HRMS integration (Workday, SAP SuccessFactors)

### Phase 3 (6-12 months)

**Mobile Native Features:**
- Biometric authentication (Face ID, Touch ID)
- Voice-to-text for complaints
- In-app video recording for statements
- Push notifications for critical updates

**Extended Compliance:**
- Multi-country support (global workforce)
- Industry-specific compliance modules
- Other workplace laws (Equal Employment, Anti-Discrimination)

**Whistleblower Protection:**
- Extended anonymous communication
- Retaliation tracking and prevention
- Legal protection features

**Microservices Migration:**
- Break monolith into microservices
- Event-driven architecture
- Message queues (RabbitMQ, Kafka)
- Service mesh (Istio)

### Phase 4 (12+ months)

**Advanced Security:**
- Hardware Security Module (HSM) for key storage
- Blockchain-based audit trail for immutability
- Zero-knowledge proof for file verification
- Quantum-resistant encryption

**Global Scale:**
- Multi-region active-active deployment
- CDN for static assets
- Edge computing for faster response times
- 99.99% uptime SLA

**Gamification:**
- Training completion badges
- Department safety scores
- Recognition for safe environments
- Employee engagement tracking

---

## Appendix A: Technology Decisions

### Why React Native?

**Pros:**
✅ Single codebase for iOS, Android, Web  
✅ Large ecosystem and community  
✅ Hot reloading for faster development  
✅ Near-native performance  
✅ Strong TypeScript support  

**Cons:**
❌ Some native modules not supported on web  
❌ Larger app size than native  
❌ Occasional platform-specific bugs  

**Decision:** Chosen for cross-platform reach with limited resources.

### Why Expo?

**Pros:**
✅ Streamlined development workflow  
✅ Over-the-air updates (OTA)  
✅ Built-in modules (camera, location, etc.)  
✅ Expo Go for instant testing  
✅ Managed build service (EAS)  

**Cons:**
❌ Limited to Expo Go supported modules (v53)  
❌ Larger app size  
❌ Less control than bare React Native  

**Decision:** Rapid development and deployment outweigh limitations.

### Why tRPC?

**Pros:**
✅ End-to-end type safety  
✅ No code generation required  
✅ Automatic validation with Zod  
✅ Lightweight and fast  
✅ React Query integration  

**Cons:**
❌ TypeScript-only (not a con for us)  
❌ Smaller ecosystem than GraphQL  
❌ Requires shared TypeScript project  

**Decision:** Type safety and developer experience are critical.

### Why MySQL?

**Pros:**
✅ Robust and proven reliability  
✅ ACID compliance with InnoDB  
✅ Excellent performance for read-heavy workloads  
✅ Strong community and ecosystem  
✅ Native JSON support (MySQL 8.0+)  
✅ Full-text search capabilities  
✅ Easy replication and scaling  
✅ Widely adopted with extensive documentation  
✅ Strong tooling and management interfaces  

**Cons:**
❌ Less advanced than PostgreSQL for some features  
❌ JSON support not as mature as PostgreSQL's JSONB  
❌ Some limitations in complex query optimization  

**Decision:** MySQL provides excellent performance, reliability, and maturity for compliance-critical applications. The combination of InnoDB storage engine, connection pooling, and proper indexing meets all performance and security requirements.

---

## Appendix B: Glossary

**API** - Application Programming Interface  
**CRUD** - Create, Read, Update, Delete  
**E2E** - End-to-End  
**ICC** - Internal Complaints Committee  
**JWT** - JSON Web Token  
**ORM** - Object-Relational Mapping  
**POSH** - Prevention of Sexual Harassment  
**RBAC** - Role-Based Access Control  
**RPC** - Remote Procedure Call  
**SLA** - Service Level Agreement (Statutory deadlines)  
**SQL** - Structured Query Language  
**TLS** - Transport Layer Security  
**UUID** - Universally Unique Identifier  

---

## Document End

**EthicsShield - Product Architecture Document v1.0**

For latest updates: https://docs.ethicsshield.com/architecture

**EthicsShield - Where Ethics Meet Technology**
