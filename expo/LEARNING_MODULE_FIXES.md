# Learning Module Fixes - Implementation Summary

## Issues Fixed

### 1. Bottom Tab Bar Visibility Issue
**Problem**: When clicking on the Awareness/Learning tab, the bottom tabs remained visible, creating a double navigation UI.

**Solution**: 
- Modified `app/(tabs)/(learning)/_layout.tsx` to disable the header completely
- The learning module now uses its own internal tab system without conflicting with the bottom navigation

### 2. Static/Dummy Data in All Tabs
**Problem**: Policy, Learning, Quiz, and Certificate tabs all showed hardcoded static data instead of dynamic content from the database.

**Solution**:
- Created comprehensive database schema in `backend/db/learning-schema.sql` with the following tables:
  - `training_policies` - Stores POSH and Safety policies
  - `training_videos` - Stores training video information
  - `quiz_questions` - Stores quiz questions for both training types
  - `quiz_attempts` - Records user quiz attempts
  - `training_certificates` - Stores issued certificates
  - `user_video_progress` - Tracks video watching progress
  - `user_training_progress` - Overall training progress tracking

- Created seed data in `backend/db/learning-seed-data.sql` with:
  - POSH and Safety policy content
  - Training video links
  - 10 quiz questions for each training type (POSH and Safety)

- Updated all backend procedures to fetch from database:
  - `backend/trpc/routes/learning/get-policy/route.ts` - Now fetches policies from DB
  - `backend/trpc/routes/learning/get-learning-content/route.ts` - Fetches video data
  - `backend/trpc/routes/learning/get-quiz-questions/route.ts` - Fetches questions from DB
  - `backend/trpc/routes/learning/submit-quiz/route.ts` - Stores quiz results in DB
  - `backend/trpc/routes/learning/get-certificates/route.ts` - Fetches user certificates

### 3. Quiz Data Not Storing in Database
**Problem**: On completion of quiz, data was not being stored in the database.

**Solution**:
- Updated `submit-quiz` procedure to:
  - Store quiz attempt in `quiz_attempts` table with all details
  - Generate and store certificate in `training_certificates` table if passing score (≥70%)
  - Update user training progress in `user_training_progress` table
  - Return certificate ID and number for display

- Updated frontend quiz component to pass required parameters:
  - trainingType (posh/safety)
  - answers (question IDs to selected answer indices)
  - score, time taken, total questions, correct answers

### 4. Certificate Not Working Properly
**Problem**: Certificate tab wasn't displaying any certificates and had no backend integration.

**Solution**:
- Implemented certificate generation on successful quiz completion (score ≥ 70%)
- Certificate includes:
  - Unique certificate number format: `POSH-{timestamp}-{random}`
  - User information
  - Score achieved
  - Issue date and expiry date (1 year from issue)
  - Training type (POSH or Safety)

- Updated certificate display to:
  - Show all user's earned certificates
  - Display certificate details (issue date, score, training type)
  - Provide download and share options
  - Show empty state with requirements if no certificates exist

## Database Schema

### Tables Created

1. **training_policies**
   - Stores policy documents for POSH and Safety training
   - Versioned with effective dates and review cycles

2. **training_videos**
   - Links to training videos (YouTube, etc.)
   - Includes metadata like duration, thumbnail

3. **quiz_questions**
   - Stores questions with multiple-choice options
   - Includes correct answer and explanation
   - Differentiated by training type

4. **quiz_attempts**
   - Records every quiz attempt by users
   - Stores answers, score, time taken
   - Links to user and training type

5. **training_certificates**
   - Generated when user passes quiz (≥70%)
   - Unique certificate number
   - Expiry date tracking (1 year validity)

6. **user_video_progress**
   - Tracks which videos users have watched
   - Completion status

7. **user_training_progress**
   - Overall progress tracking per user per training type
   - Tracks policy read, video watched, quiz passed, certificate issued
   - Completion percentage

## Frontend Changes

### Updated Components

1. **Policy Tab** (`app/(tabs)/(learning)/tabs/policy.tsx`)
   - Now passes `trainingType` parameter to backend query
   - Displays dynamic content from database

2. **Learning Video Tab** (`app/(tabs)/(learning)/tabs/learning-video.tsx`)
   - Fetches video data based on training type
   - Displays correct video URL and metadata

3. **Quiz Tab** (`app/(tabs)/(learning)/tabs/quiz.tsx`)
   - Fetches questions dynamically based on training type
   - Submits quiz with all required parameters
   - Properly calculates and stores correct answers count

4. **Certification Tab** (`app/(tabs)/(learning)/tabs/certification.tsx`)
   - Fetches user's certificates from database
   - Displays earned certificates with details
   - Shows empty state when no certificates exist

5. **Learning Layout** (`app/(tabs)/(learning)/_layout.tsx`)
   - Disabled header to prevent double navigation UI
   - Learning module now manages its own navigation

## Installation Steps

To apply these fixes, execute the following SQL scripts in order:

1. Run the schema creation:
   ```bash
   mysql -u username -p database_name < backend/db/learning-schema.sql
   ```

2. Seed the initial data:
   ```bash
   mysql -u username -p database_name < backend/db/learning-seed-data.sql
   ```

## API Changes Summary

All learning APIs now require authentication (using `protectedProcedure` instead of `publicProcedure`) except for policies and questions.

### New/Updated Endpoints

1. `learning.getPolicy` - Gets policy content by training type
2. `learning.getLearningContent` - Gets video info by training type
3. `learning.getQuizQuestions` - Gets shuffled questions by training type
4. `learning.submitQuiz` - Stores attempt and generates certificate if passed
5. `learning.getCertificates` - Retrieves user's earned certificates

## Testing Checklist

- [ ] Database tables created successfully
- [ ] Seed data inserted without errors
- [ ] Policy tab shows correct content for POSH and Safety
- [ ] Video tab displays correct video information
- [ ] Quiz questions are randomized and display correctly
- [ ] Quiz submission stores data in database
- [ ] Certificate is generated when score ≥ 70%
- [ ] Certificate tab shows earned certificates
- [ ] Bottom navigation doesn't interfere with learning module tabs
- [ ] Data persists across app sessions

## Notes

- Certificate validity is set to 1 year from issue date
- Pass threshold is 70% for both POSH and Safety training
- Quiz questions are randomized on each attempt
- All user progress is tracked in the database
- Fallback static data is provided if database queries fail
