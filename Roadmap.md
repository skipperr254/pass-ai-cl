# Pass AI Development Roadmap

## Project Overview

Pass AI is a personalized study buddy app that helps students ace their exams through adaptive quizzes, AI-powered study planning, and gamified learning experiences.

**Tech Stack:**

- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS + ShadCN UI
- Backend: Supabase (Auth, Database, Storage)
- AI: OpenAI GPT-4 for quiz generation and content analysis
- OCR: Tesseract.js
- Hosting: Vercel

---

## Development Phases

### Phase 0: Project Foundation & Setup (Week 1)

**Goal:** Establish development environment, architecture, and infrastructure

#### 0.1 Environment Setup

- [x] Initialize React + Vite project
- [x] Configure Tailwind CSS
- [x] Setup ShadCN UI
- [ ] Install core dependencies (React Router, Zustand/React Query, etc.)
- [ ] Setup ESLint and Prettier for code quality
- [ ] Configure TypeScript strict mode

#### 0.2 Supabase Configuration

- [x] Create Supabase project (existing, empty)
- [ ] Design and implement database schema
  - Users table (profiles)
  - Subjects table
  - Materials table
  - Quizzes table
  - Questions table
  - Quiz attempts table
  - User responses table
  - Study garden state table
  - Progress tracking tables
- [ ] Setup Row Level Security (RLS) policies
- [ ] Configure Storage buckets for materials
- [ ] Setup Supabase client in React app

#### 0.3 Project Architecture

- [ ] Define folder structure
  ```
  src/
    ├── components/       # Reusable UI components
    │   ├── ui/          # ShadCN components
    │   ├── auth/        # Auth-related components
    │   ├── subjects/    # Subject management
    │   ├── materials/   # Material upload/display
    │   ├── quiz/        # Quiz components
    │   └── garden/      # Study garden visualization
    ├── pages/           # Page components
    ├── hooks/           # Custom React hooks
    ├── lib/             # Utility functions
    │   ├── supabase.ts  # Supabase client
    │   ├── ai/          # AI integration
    │   ├── ocr/         # OCR processing
    │   └── utils/       # General utilities
    ├── types/           # TypeScript types/interfaces
    ├── stores/          # State management
    ├── services/        # API services
    └── constants/       # App constants
  ```
- [ ] Create base TypeScript types and interfaces
- [ ] Setup routing structure
- [ ] Implement state management strategy

#### 0.4 Design System

- [ ] Define color palette and theme
- [ ] Create design tokens (spacing, typography, colors)
- [ ] Implement dark/light theme toggle infrastructure
- [ ] Document component usage patterns

---

### Phase 0.5: Wireframes & UI/UX Design (1-2 Days)

**Goal:** Define user flows and screen layouts before development

#### 0.5.1 Core User Flows

- [ ] Map out complete user journey
- [ ] Define screen-to-screen navigation
- [ ] Identify key interaction points

#### 0.5.2 Wireframes for Key Screens

- [ ] Landing/Welcome page
- [ ] Sign-up/Sign-in pages
- [ ] Dashboard (main hub)
- [ ] Subject list view
- [ ] Subject creation modal/form
- [ ] Subject detail page
- [ ] Material upload interface
- [ ] Material list/library view
- [ ] Quiz generation configuration
- [ ] Quiz taking interface
- [ ] Mood check modal
- [ ] Quiz results page
- [ ] Study plan page
- [ ] Progress/Analytics dashboard
- [ ] User profile page

#### 0.5.3 Design Decisions

- [ ] Choose color scheme (calming, educational)
- [ ] Select typography (readability-focused)
- [ ] Define spacing system
- [ ] Plan responsive breakpoints
- [ ] Design empty states
- [ ] Plan loading states
- [ ] Design error states

#### 0.5.4 Study Garden Concepts

- [ ] Sketch plant growth stages
- [ ] Define visual metaphors
- [ ] Plan animation transitions

---

### Phase 1: Authentication & User Management (Week 1-2)

**Goal:** Secure user authentication and profile management

#### 1.1 Auth UI

- [ ] Create landing/welcome page
- [ ] Build sign-up page with form validation
- [ ] Build sign-in page
- [ ] Implement password reset flow
- [ ] Create protected route wrapper
- [ ] Add loading states and error handling

#### 1.2 Auth Logic

- [ ] Integrate Supabase Auth
- [ ] Implement email/password authentication
- [ ] Setup persistent session handling
- [ ] Create auth context/hooks
- [ ] Add redirect logic after auth

#### 1.3 User Profile

- [ ] Create profile page
- [ ] Add profile edit functionality (name, avatar)
- [ ] Implement avatar upload to Supabase Storage
- [ ] Add profile data persistence

---

### Phase 2: Core Navigation & Dashboard (Week 2)

**Goal:** Main app navigation and dashboard overview

#### 2.1 Layout Components

- [ ] Create main app layout with sidebar/header
- [ ] Implement responsive navigation
- [ ] Add breadcrumb navigation
- [ ] Create empty states for all sections

#### 2.2 Dashboard

- [ ] Design dashboard page
- [ ] Display subjects overview
- [ ] Show recent activity
- [ ] Add quick action buttons
- [ ] Display overall progress metrics

---

### Phase 3: Subject Management (Week 2-3)

**Goal:** Complete CRUD operations for subjects

#### 3.1 Subject UI

- [ ] Create subjects list view
- [ ] Build subject creation form/modal
  - Title, description
  - Color/icon picker
  - Teacher's notes/emphasis (optional)
  - Exam board selection
- [ ] Implement subject edit functionality
- [ ] Add subject deletion with confirmation
- [ ] Create subject detail page

#### 3.2 Subject Logic

- [ ] Create Supabase queries for subjects
- [ ] Implement CRUD operations
- [ ] Add form validation
- [ ] Setup error handling and loading states

#### 3.3 Study Garden Initialization

- [ ] Design garden state model (seed/sprout/bloom)
- [ ] Initialize garden on subject creation
- [ ] Create visual representation components
- [ ] Display garden state on subject card/page

---

### Phase 4: Material Upload & Processing (Week 3-4)

**Goal:** Enable material uploads with text extraction

#### 4.1 Upload UI

- [ ] Create material upload page/modal
- [ ] Implement drag-and-drop file upload
- [ ] Add file type validation (PDF, DOCX, PPTX, TXT, images)
- [ ] Create upload progress indicators
- [ ] Build manual text input option
- [ ] Display uploaded materials list

#### 4.2 File Processing

- [ ] Integrate Tesseract.js for OCR
- [ ] Implement PDF text extraction
- [ ] Add DOCX text extraction (mammoth.js)
- [ ] Add PPTX text extraction
- [ ] Handle image OCR processing
- [ ] Create processing queue/status system

#### 4.3 Storage & Database

- [ ] Upload files to Supabase Storage
- [ ] Store extracted text in database
- [ ] Link materials to subjects
- [ ] Implement material metadata (filename, type, size, date)
- [ ] Add material deletion functionality

#### 4.4 Material Viewing

- [ ] Create material detail view
- [ ] Display extracted text with formatting
- [ ] Add search within material
- [ ] Show material source in quiz context

---

### Phase 5: AI Integration Setup (Week 4)

**Goal:** Integrate AI service for content analysis and quiz generation

#### 5.1 AI Service Configuration

- [x] Choose AI provider (OpenAI GPT-4)
- [ ] Setup API keys and environment variables
- [ ] Create AI service wrapper/client
- [ ] Implement rate limiting and error handling
- [ ] Add retry logic for failed requests

#### 5.2 Content Analysis

- [ ] Create AI prompt for material summarization
- [ ] Implement topic extraction from materials
- [ ] Generate difficulty assessment
- [ ] Store AI-generated metadata

---

### Phase 6: Quiz Generation (Week 5)

**Goal:** AI-powered quiz generation based on materials

#### 6.1 Quiz Generation UI

- [ ] Create quiz generation page/modal
- [ ] Add configuration options:
  - Number of questions
  - Difficulty level (easy/medium/hard)
  - Cognitive mix (recall/understanding/application)
  - Topic focus (if multiple materials)
- [ ] Show generation progress
- [ ] Display generated quiz preview

#### 6.2 Quiz Generation Logic

- [ ] Design AI prompts for quiz generation
- [ ] Include teacher layer in context
- [ ] Generate MCQ questions with:
  - Question text
  - 4 options (A-D)
  - Correct answer index
  - Explanation
  - Source material reference
  - Difficulty level
  - Cognitive type
- [ ] Validate generated questions
- [ ] Store quiz in database

#### 6.3 Quiz Management

- [ ] List all quizzes for a subject
- [ ] Edit quiz questions
- [ ] Delete quizzes
- [ ] Duplicate/clone quizzes
- [ ] Tag/categorize quizzes

---

### Phase 7: Quiz Taking Experience (Week 6)

**Goal:** Interactive quiz interface with mood tracking

#### 7.1 Quiz UI

- [ ] Create quiz start page (overview)
- [ ] Build question display component
- [ ] Implement MCQ radio button interface
- [ ] Add progress indicator (question X of Y)
- [ ] Create timer display (5 min per question)
- [ ] Add navigation (next, previous, skip)
- [ ] Implement answer selection and saving

#### 7.2 Quiz Logic

- [ ] Track quiz attempt in database
- [ ] Save user responses in real-time
- [ ] Implement timer with timeout handling
- [ ] Calculate score and time taken
- [ ] Handle quiz pause/resume
- [ ] Implement quiz submission

#### 7.3 Mood Check Feature

- [x] Design mood check modal (plant metaphors)
  - "Needs watering" (tired/unmotivated)
  - "Sun basking" (energized)
  - "Needs shade" (overwhelmed)
  - "Growing strong" (confident)
- [x] Trigger mood check mid-quiz (at middle question: even numbers at half, odd numbers at ceil)
- [x] Store mood data in mood_checks table with attempt_id, user_id, question_number, mood, timestamp
- [x] Add skip option for mood check
- [x] **Note:** MVP shows mood check but doesn't adapt questions yet (hook for future)

#### 7.4 Source Display

- [ ] Show material source for each question
- [ ] Add "View in context" link
- [ ] Highlight relevant section from material

---

### Phase 8: Quiz Results & Feedback (Week 7)

**Goal:** Detailed feedback and remediation

#### 8.1 Results UI

- [ ] Create results summary page
- [ ] Display score, accuracy, time taken
- [ ] Show correct/incorrect answers
- [ ] Add explanations for each question
- [ ] Highlight wrong answers with remediation
- [ ] Link to source material sections
- [ ] Show question-by-question breakdown

#### 8.2 Feedback Analysis

- [ ] Identify strengths and weaknesses
- [ ] Generate topic-level performance
- [ ] Create remediation suggestions
- [ ] Calculate growth points earned
- [ ] Display mood-performance correlation

#### 8.3 Growth Points System

- [ ] Define growth point calculation:
  - Base points from accuracy
  - Bonus for streaks
  - Resilience bonus (recovering from errors)
  - Mood bonus
- [ ] Award points to user
- [ ] Update study garden based on points
- [ ] Show level-up animations

---

### Phase 9: Study Garden Gamification (Week 7-8) ✅

**Goal:** Visual gamification system

**Status:** Complete - Core garden system implemented with growth points, plant evolution, health tracking, achievements, and dedicated gardens page.

#### 9.1 Garden Visualization

- [x] Design plant states (seed → sprout → bloom → flourish)
- [x] Create SVG/animated plant components (PlantVisualization with Lucide icons)
- [x] Implement health indicator (color-coded progress bar)
- [x] Add points display (on cards and detailed page)
- [x] Show growth progress bar (to next level with percentage)

#### 9.2 Garden Logic

- [x] Define point thresholds for state changes (seed<100, sprout<300, bloom<600, flourish 600+)
- [x] Implement state transitions (automatic based on growth points)
- [x] Calculate health based on activity (100% baseline, 5% decay per day of inactivity)
- [x] Add decay mechanism (inactivity penalty via last_watered_at tracking)
- [x] Store garden state per subject (study_gardens table with all metrics)

#### 9.3 Garden Interactions

- [x] Display all subject gardens on dedicated page (/gardens route)
- [x] Add achievement badges (8 achievements: First Sprout, Growing Fast, Academic Bloom, Full Flourish, Point Master, Healthy Garden, Multitasker, Dedicated Learner)
- [x] Show overall stats (total points, active gardens, average health)
- [x] Enable navigation to subject details from garden cards
- [ ] Add "water plant" action (study session) - _Deferred for future enhancement_
- [ ] Show garden history/timeline - _Deferred for future enhancement_

---

### Phase 10: Progress Tracking & Analytics (Week 8-9) ✅

**Goal:** Comprehensive learning analytics

**Status:** Complete - Implemented analytics service with performance tracking, mood correlation, streak calculation, and comprehensive analytics dashboard per subject.

#### 10.1 Progress Tracking Model

- [x] Track mastery probability per subject (simple mastery level: beginner/intermediate/advanced/expert based on recent performance)
- [x] Calculate performance trends over time (improving/declining/stable based on last 5-10 attempts)
- [x] Implement streak tracking (consecutive days with quiz activity, current and longest streaks)
- [ ] Implement Bayesian Knowledge Tracing (BKT) model - _Deferred: Too complex for MVP, simple mastery calculation sufficient_
- [ ] Add spaced repetition decay - _Deferred: Requires more sophisticated topic tracking_
- [ ] Calculate skill retention over time - _Deferred: Needs longer-term data collection_

#### 10.2 Analytics Dashboard

- [x] Create analytics page per subject (SubjectAnalyticsPage at /subjects/:subjectId/analytics)
- [x] Display performance trends (line chart of scores over last 20 attempts with mood indicators)
- [x] Add mood-performance correlation graphs (average scores grouped by mood state)
- [x] Show quiz history timeline (detailed attempt list with scores, time, mood, difficulty)
- [x] Display overall performance stats (average score, best score, total attempts, mastery level, recent trend)
- [x] Add navigation from SubjectCard dropdown menu ("View Analytics")
- [ ] Show topic mastery heatmap - _Deferred: Requires topic tagging on questions (not implemented in MVP)_
- [ ] Display best study times analysis - _Deferred: Needs more granular timestamp analysis_

#### 10.3 Reports

- [x] Display streaks and milestones (current streak, longest streak, perfect scores count on dashboard)
- [x] Show weekly summary stats on dashboard (total attempts, avg score, time spent)
- [x] Calculate and display total study time (in minutes across all quizzes)
- [x] Track perfect scores across all attempts
- [ ] Generate weekly performance reports - _Deferred: Not critical for MVP_
- [ ] Create PDF export functionality - _Deferred: Not critical for MVP_
- [ ] Add email report delivery option - _Deferred: Not critical for MVP_

---

### Phase 11: Study Planning (Week 9-10)

**Goal:** Personalized study plans with pass probability

#### 11.1 Study Plan Generation

- [ ] Design AI prompts for plan generation
- [ ] Input exam date
- [ ] Calculate current mastery scores
- [ ] Identify weak areas needing focus
- [ ] Generate day-by-day study schedule
- [ ] Calculate pass probability (logistic regression on mastery)

#### 11.2 Study Plan UI

- [ ] Create study plan page
- [ ] Display pass probability prominently
- [ ] Show recommended focus areas
- [ ] Add calendar view of study schedule
- [ ] Implement task checklist
- [ ] Add daily study reminders

#### 11.3 Plan Updates

- [ ] Refresh plan after each quiz
- [ ] Show improvement metrics
- [ ] Update pass probability
- [ ] Adjust schedule based on progress
- [ ] Add motivational messages

---

### Phase 12: Additional Features (Week 10-11)

**Goal:** Search, filters, and UX enhancements

#### 12.1 Search & Filters

- [ ] Add global search (materials, quizzes)
- [ ] Implement filter by subject
- [ ] Filter quizzes by difficulty, date, performance
- [ ] Search within materials

#### 12.2 UX Enhancements

- [ ] Add loading skeletons
- [ ] Implement toast notifications
- [ ] Add confirmation dialogs
- [ ] Create onboarding tutorial
- [ ] Add keyboard shortcuts
- [ ] Implement undo/redo where applicable

#### 12.3 Performance Optimizations

- [ ] Implement lazy loading
- [ ] Add pagination for long lists
- [ ] Optimize image loading
- [ ] Add caching strategies
- [ ] Implement code splitting

---

### Phase 13: Testing & Polish (Week 11-12)

**Goal:** Ensure quality and reliability

#### 13.1 Testing

- [ ] Write unit tests for utilities
- [ ] Add integration tests for critical flows
- [ ] Test authentication flows
- [ ] Test quiz generation and taking
- [ ] Test study plan generation
- [ ] Perform accessibility audit
- [ ] Test responsive design on devices

#### 13.2 Bug Fixes & Polish

- [ ] Fix reported bugs
- [ ] Improve error messages
- [ ] Add helpful tooltips
- [ ] Refine animations
- [ ] Optimize loading times
- [ ] Review and improve UX copy

#### 13.3 Documentation

- [ ] Write user guide
- [ ] Create developer documentation
- [ ] Document API endpoints
- [ ] Add inline code comments
- [ ] Create README with setup instructions

---

### Phase 14: Deployment & Launch (Week 12)

**Goal:** Deploy MVP to production

#### 14.1 Pre-Launch

- [ ] Setup production Supabase environment
- [ ] Configure environment variables
- [ ] Setup CI/CD pipeline
- [ ] Create backup strategy
- [ ] Setup error tracking (Sentry)
- [ ] Configure analytics (PostHog, etc.)

#### 14.2 Deployment

- [ ] Deploy frontend to hosting platform
- [ ] Configure custom domain
- [ ] Setup SSL certificates
- [ ] Test production environment
- [ ] Create monitoring dashboards

#### 14.3 Launch

- [ ] Soft launch with beta testers
- [ ] Gather initial feedback
- [ ] Fix critical issues
- [ ] Public launch

---

## Post-MVP Features (Future Phases)

### Phase 15: Advanced Mood Adaptation

- Implement actual quiz difficulty adaptation based on mood
- Add hint system for struggling students
- Create break reminder system
- Dynamic question reordering

### Phase 16: Advanced Analytics

- Machine learning predictions
- Peer comparison (anonymized)
- Learning style identification
- Time management insights

### Phase 17: Social Features

- Study groups
- Peer challenges
- Leaderboards (optional)
- Share study materials

### Phase 18: Additional Question Types

- Short answer questions
- Essay questions with AI grading
- Matching questions
- Fill-in-the-blank

### Phase 19: Mobile App

- React Native implementation
- Offline mode
- Push notifications
- Mobile-optimized UI

### Phase 20: Teacher Portal

- Teacher accounts
- Classroom management
- Assign quizzes to students
- Track class progress

---

## Development Principles

### Code Quality

- Write clean, modular, and reusable code
- Follow React and TypeScript best practices
- Use functional components and hooks
- Implement proper error boundaries
- Add comprehensive error handling

### Scalability

- Design for future feature additions
- Use composition over inheritance
- Keep components small and focused
- Implement proper separation of concerns
- Use TypeScript for type safety

### User Experience

- Prioritize intuitive interactions
- Minimize cognitive load
- Provide clear feedback
- Ensure responsive design
- Optimize performance

### Security

- Implement proper RLS in Supabase
- Validate all user inputs
- Sanitize data before display
- Use environment variables for secrets
- Follow OWASP best practices

---

## Success Metrics (MVP)

- User can create account and sign in
- User can create and manage subjects
- User can upload materials successfully
- User can generate quizzes from materials
- User can take quizzes with mood check
- User can view detailed results and feedback
- User can see study plan with pass probability
- User can track progress in study garden
- App is responsive and accessible
- No critical bugs in core flows

---

## Questions to Address

1. **AI Provider:** ✅ OpenAI GPT-4
2. **Supabase:** ✅ Project created (empty, ready for setup)
3. **Timeline:** ASAP for MVP - focus on rapid iteration
4. **Design:** ✅ Will create wireframes first (Phase 0.5)
5. **Deployment:** ✅ Vercel
6. **Budget:** No major constraints mentioned

---

## Next Immediate Steps

1. ✅ Questions answered
2. **Phase 0.5: Create wireframes for key screens (1-2 days)**
3. Install remaining dependencies
4. Setup Supabase database schema
5. Create folder structure and base files
6. Implement authentication flow
7. Begin iterative development

---

_This roadmap is a living document and will be updated as development progresses._
