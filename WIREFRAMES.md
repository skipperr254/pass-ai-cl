# Pass AI - Wireframes & UI/UX Design

## Design Philosophy

**Core Principles:**

- 🎯 **Minimalist & Clean:** Reduce cognitive load, focus on learning
- 🌱 **Encouraging & Positive:** Growth-oriented, gamified without being childish
- 📱 **Mobile-First:** Responsive design that works everywhere
- 🎨 **Modern & Student-Friendly:** Appeal to Gen Z/Alpha students
- ♿ **Accessible:** WCAG 2.1 AA compliant

---

## Color Palette

### Primary Colors

```
Primary (Growth/Success):
  - Green-500: #10B981 (emerald)
  - Green-600: #059669 (darker shade for hover)

Secondary (Focus/Action):
  - Blue-500: #3B82F6
  - Blue-600: #2563EB

Accent (Energy/Attention):
  - Purple-500: #8B5CF6
  - Orange-500: #F59E0B (warnings/alerts)
```

### Neutral Colors

```
Background (Light Mode):
  - White: #FFFFFF
  - Gray-50: #F9FAFB
  - Gray-100: #F3F4F6

Background (Dark Mode):
  - Gray-900: #111827
  - Gray-800: #1F2937
  - Gray-700: #374151

Text:
  - Primary: Gray-900 / Gray-50
  - Secondary: Gray-600 / Gray-400
  - Tertiary: Gray-500 / Gray-500
```

### Semantic Colors

```
Success: Green-500
Error: Red-500
Warning: Orange-500
Info: Blue-500
```

---

## Typography

### Font Stack

```
Primary: Inter (clean, modern, excellent readability)
Monospace: JetBrains Mono (code snippets, if needed)
```

### Scale

```
Display: 48px/3rem (font-bold)
H1: 36px/2.25rem (font-bold)
H2: 30px/1.875rem (font-semibold)
H3: 24px/1.5rem (font-semibold)
H4: 20px/1.25rem (font-medium)
Body: 16px/1rem (font-normal)
Small: 14px/0.875rem (font-normal)
Tiny: 12px/0.75rem (font-normal)
```

---

## Spacing System

Using Tailwind's 8px base unit system:

```
0.5 = 2px   (tight spacing)
1   = 4px   (very small)
2   = 8px   (small)
3   = 12px  (medium-small)
4   = 16px  (medium)
6   = 24px  (large)
8   = 32px  (very large)
12  = 48px  (extra large)
16  = 64px  (huge)
```

---

## Screen Wireframes

### 1. Landing/Welcome Page (Pre-Auth)

```
┌─────────────────────────────────────────────────────────┐
│  [Logo] Pass AI                      [Sign In] [Sign Up] │
├─────────────────────────────────────────────────────────┤
│                                                           │
│              Ace Your Exams with AI                       │
│         Your Personalized Study Companion                 │
│                                                           │
│              [Get Started - It's Free]                    │
│                                                           │
│         ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│         │ Upload  │  │AI Quiz  │  │ Track   │           │
│         │Materials│  │Generate │  │Progress │           │
│         └─────────┘  └─────────┘  └─────────┘           │
│                                                           │
│  "Generate targeted quizzes from your study materials"    │
│  "Track your progress with gamified study gardens"       │
│  "Get personalized study plans to maximize success"      │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

**Features:**

- Hero section with clear value proposition
- Three key features highlighted
- Prominent CTA button
- Clean, minimalist design
- Optional: Background with subtle plant/growth imagery

---

### 2. Sign Up / Sign In Pages

```
┌─────────────────────────────────────────────────────────┐
│                    [Logo] Pass AI                         │
│                                                           │
│                   Create Your Account                     │
│                                                           │
│              ┌─────────────────────────────┐             │
│              │ Email                       │             │
│              └─────────────────────────────┘             │
│                                                           │
│              ┌─────────────────────────────┐             │
│              │ Password                    │             │
│              └─────────────────────────────┘             │
│                                                           │
│              ┌─────────────────────────────┐             │
│              │ Confirm Password            │             │
│              └─────────────────────────────┘             │
│                                                           │
│              [        Sign Up        ]                    │
│                                                           │
│          Already have an account? [Sign In]               │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

**Features:**

- Centered card layout
- Form validation (inline errors)
- Password strength indicator
- Toggle password visibility
- Social auth options (future)
- Link to opposite page (Sign In ↔ Sign Up)
- Link to password reset

---

### 3. Dashboard (Main Hub)

```
┌──────────────────────────────────────────────────────────────┐
│ [☰] Pass AI    [Search...]              [🔔] [👤] [Theme]   │
├────────┬─────────────────────────────────────────────────────┤
│        │                                                      │
│ 📚 Dashboard                                                 │
│        │  Welcome back, [Name]! 👋                           │
│ 📖 Subjects                                                  │
│        │  ┌──────────────────────────────────────┐           │
│ 📝 Quizzes                                                   │
│        │  │  My Subjects         [+ New Subject] │           │
│ 📊 Analytics                                                 │
│        │  │                                      │           │
│ 🌱 Garden                                                    │
│        │  │  ┌───────────┐  ┌───────────┐       │           │
│ 📅 Study Plan                                                │
│        │  │  │ Math - IB  │  │ Physics   │       │           │
│ ⚙️  Settings                                                 │
│        │  │  │  [🌱💯]    │  │  [🌿 85]  │       │           │
│        │  │  │  8 Quizzes │  │  5 Quizzes│       │           │
│        │  │  └───────────┘  └───────────┘       │           │
│        │  │                                      │           │
│        │  └──────────────────────────────────────┘           │
│        │                                                      │
│        │  ┌────────────────────────────────────┐             │
│        │  │  Recent Activity                   │             │
│        │  │  • Completed "Algebra Quiz" - 85%  │             │
│        │  │  • Added material to Physics       │             │
│        │  │  • Math garden leveled up! 🎉     │             │
│        │  └────────────────────────────────────┘             │
│        │                                                      │
│        │  ┌─────────────────┐  ┌──────────────┐             │
│        │  │  Study Streak   │  │  Pass Chance │             │
│        │  │    🔥 5 days    │  │    78%       │             │
│        │  └─────────────────┘  └──────────────┘             │
│        │                                                      │
└────────┴──────────────────────────────────────────────────────┘
```

**Features:**

- Collapsible sidebar navigation
- Subject cards with garden state preview
- Recent activity feed
- Key metrics (streak, pass chance)
- Quick actions
- Responsive (sidebar collapses on mobile)

---

### 4. Subject Detail Page

```
┌──────────────────────────────────────────────────────────────┐
│ [☰] Pass AI    [Search...]              [🔔] [👤] [Theme]   │
├────────┬─────────────────────────────────────────────────────┤
│        │                                                      │
│        │  Dashboard > Math - IB                              │
│        │                                                      │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │  Math - IB                    [Edit] [Delete]  │ │
│        │  │  International Baccalaureate                   │ │
│        │  │                                                │ │
│        │  │  ┌──────────────┐                              │ │
│        │  │  │   🌱→🌿→🌳    │   Pass Probability: 82%     │ │
│        │  │  │   Level 3     │   Growth Points: 450        │ │
│        │  │  │   Health: 95% │   Study Streak: 5 days     │ │
│        │  │  └──────────────┘                              │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  [📚 Materials] [📝 Quizzes] [📊 Analytics] [📅 Plan]│
│        │                                                      │
│        │  Materials (4)                    [+ Upload]        │
│        │  ┌──────────────────────────────────────────────┐  │
│        │  │ 📄 Chapter 1 - Algebra.pdf      Jan 15, 2025 │  │
│        │  │    3,245 words • Processed                    │  │
│        │  │    [View] [Generate Quiz]                     │  │
│        │  ├──────────────────────────────────────────────┤  │
│        │  │ 📄 Practice Problems.docx       Jan 18, 2025 │  │
│        │  │    1,892 words • Processed                    │  │
│        │  │    [View] [Generate Quiz]                     │  │
│        │  └──────────────────────────────────────────────┘  │
│        │                                                      │
│        │  Recent Quizzes (8)               [+ Generate Quiz] │
│        │  ┌──────────────────────────────────────────────┐  │
│        │  │ Algebra Fundamentals            85% • 12 mins │  │
│        │  │ Jan 20, 2025 • 20 questions                   │  │
│        │  │ [Review] [Retake]                             │  │
│        │  ├──────────────────────────────────────────────┤  │
│        │  │ Quadratic Equations             72% • 15 mins │  │
│        │  │ Jan 18, 2025 • 15 questions                   │  │
│        │  │ [Review] [Retake]                             │  │
│        │  └──────────────────────────────────────────────┘  │
│        │                                                      │
└────────┴──────────────────────────────────────────────────────┘
```

**Features:**

- Subject header with garden visualization
- Tab navigation (Materials, Quizzes, Analytics, Plan)
- List of materials with actions
- List of quizzes with quick stats
- Quick actions for each item

---

### 5. Material Upload Interface

```
┌─────────────────────────────────────────────────────────┐
│              Upload Study Material                        │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌───────────────────────────────────────────────────┐  │
│  │                                                     │  │
│  │              📁 Drag & Drop Files Here              │  │
│  │                      or                            │  │
│  │               [Browse Files]                       │  │
│  │                                                     │  │
│  │  Supported: PDF, DOCX, PPTX, TXT, Images (JPG,PNG)│  │
│  │                                                     │  │
│  └───────────────────────────────────────────────────┘  │
│                                                           │
│  Or paste text directly:                                 │
│  ┌───────────────────────────────────────────────────┐  │
│  │                                                     │  │
│  │  Paste your notes, textbook excerpts, etc...       │  │
│  │                                                     │  │
│  │                                                     │  │
│  └───────────────────────────────────────────────────┘  │
│                                                           │
│  Upload Queue:                                            │
│  ┌───────────────────────────────────────────────────┐  │
│  │ 📄 Chapter1.pdf         [████████░░] 85%    [×]   │  │
│  │ 📄 Notes.docx           [Processing...]      [×]   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                           │
│                        [Cancel] [Upload]                 │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

**Features:**

- Drag-and-drop zone
- File browser button
- Manual text paste option
- Upload progress indicators
- File type validation
- Queue management
- Processing status updates

---

### 6. Quiz Generation Configuration

```
┌─────────────────────────────────────────────────────────┐
│              Generate New Quiz                            │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  Quiz Name:                                               │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Algebra Fundamentals Quiz                          │  │
│  └───────────────────────────────────────────────────┘  │
│                                                           │
│  Select Materials:                                        │
│  ☑ Chapter 1 - Algebra.pdf                               │
│  ☑ Practice Problems.docx                                │
│  ☐ Chapter 2 - Geometry.pdf                              │
│                                                           │
│  Number of Questions:                                     │
│  [──●────────────] 15                                    │
│   5              50                                       │
│                                                           │
│  Difficulty:                                              │
│  ( ) Easy    (●) Medium    ( ) Hard    ( ) Mixed         │
│                                                           │
│  Cognitive Mix:                                           │
│  Recall:         [────●──] 40%                           │
│  Understanding:  [──●────] 30%                           │
│  Application:    [──●────] 30%                           │
│                                                           │
│  Teacher's Emphasis (Optional):                           │
│  Applied in quiz generation                               │
│  • Focus on application problems                         │
│  • IB-style questions                                    │
│                                                           │
│               [Cancel] [Generate Quiz]                    │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

**Features:**

- Quiz name input
- Material selection (checkboxes)
- Question count slider
- Difficulty radio buttons
- Cognitive mix sliders (adds to 100%)
- Teacher's emphasis display
- Generate button with loading state

---

### 7. Quiz Taking Interface

```
┌──────────────────────────────────────────────────────────────┐
│  Algebra Fundamentals Quiz        ⏱ 4:23    [Pause] [Quit]   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Question 8 of 15                    [●●●●●●●●○○○○○○○]       │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ What is the solution to the equation 2x + 5 = 13?      │  │
│  │                                                         │  │
│  │ ( ) A. x = 3                                           │  │
│  │ (●) B. x = 4                                           │  │
│  │ ( ) C. x = 5                                           │  │
│  │ ( ) D. x = 6                                           │  │
│  │                                                         │  │
│  │ 📖 Source: Chapter 1 - Algebra.pdf, Page 12            │  │
│  │    [View in context]                                   │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│                    [← Previous]    [Next →]                   │
│                                                               │
│  💡 Tip: Take your time. You have 5 minutes per question.    │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

**Features:**

- Timer display (per question)
- Progress indicator
- Question number
- Clear question display
- Radio buttons for MCQ
- Source material reference
- Navigation buttons
- Helpful tip section
- Pause/Quit options

---

### 8. Mood Check Modal (Mid-Quiz)

```
                  ┌─────────────────────────────┐
                  │  How's your study energy?   │
                  ├─────────────────────────────┤
                  │                             │
                  │   Select how you're feeling:│
                  │                             │
                  │   ┌───────────────────┐    │
                  │   │   🌱 Needs Water  │    │
                  │   │   (Tired/Low)     │    │
                  │   └───────────────────┘    │
                  │                             │
                  │   ┌───────────────────┐    │
                  │   │   ☀️ Sun Basking  │    │
                  │   │   (Energized)     │    │
                  │   └───────────────────┘    │
                  │                             │
                  │   ┌───────────────────┐    │
                  │   │   🌿 Needs Shade  │    │
                  │   │   (Overwhelmed)   │    │
                  │   └───────────────────┘    │
                  │                             │
                  │   ┌───────────────────┐    │
                  │   │   🌳 Growing Strong│    │
                  │   │   (Confident)     │    │
                  │   └───────────────────┘    │
                  │                             │
                  │      [Skip] [Continue]      │
                  │                             │
                  └─────────────────────────────┘
```

**Features:**

- Appears at random mid-quiz point
- Four plant-based mood options
- Clear visual indicators (emojis)
- Skip option
- Non-intrusive design
- (MVP: doesn't adapt quiz, just stores data)

---

### 9. Quiz Results Page

```
┌──────────────────────────────────────────────────────────────┐
│ [☰] Pass AI    [Search...]              [🔔] [👤] [Theme]   │
├────────┬─────────────────────────────────────────────────────┤
│        │                                                      │
│        │  Algebra Fundamentals Quiz - Results                │
│        │                                                      │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │         🎉 Great Job!                          │ │
│        │  │                                                │ │
│        │  │            85%                                 │ │
│        │  │         (17/20 correct)                        │ │
│        │  │                                                │ │
│        │  │  ⏱ Time: 14 minutes 32 seconds                │ │
│        │  │  🌱 Growth Points: +45                         │ │
│        │  │  📈 Mastery: 78% → 82% (+4%)                   │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │  Performance Breakdown                         │ │
│        │  │                                                │ │
│        │  │  Strengths: ✅                                 │ │
│        │  │  • Linear equations (100%)                     │ │
│        │  │  • Factoring (90%)                             │ │
│        │  │                                                │ │
│        │  │  Areas to Review: ⚠️                           │ │
│        │  │  • Quadratic formula (60%)                     │ │
│        │  │  • Word problems (70%)                         │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  Question Review:                                   │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │ Q1: What is 2x + 5 = 13?                   ✓  │ │
│        │  │     Your answer: B (x = 4) ✓                  │ │
│        │  │     [View Explanation]                         │ │
│        │  ├────────────────────────────────────────────────┤ │
│        │  │ Q3: Solve x² - 5x + 6 = 0                  ✗  │ │
│        │  │     Your answer: C                            │ │
│        │  │     Correct answer: B (x = 2 or x = 3)        │ │
│        │  │     💡 Remediation: Review factoring methods  │ │
│        │  │     📖 Source: Chapter 1, Page 24             │ │
│        │  │     [View Explanation] [View in Material]     │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  [📅 Update Study Plan] [🔁 Retake Quiz] [📊 Analytics]│
│        │                                                      │
└────────┴──────────────────────────────────────────────────────┘
```

**Features:**

- Prominent score display
- Key metrics (time, growth points, mastery change)
- Performance breakdown (strengths/weaknesses)
- Question-by-question review
- Correct/incorrect indicators
- Explanations and remediation
- Links to source material
- Action buttons (study plan, retake, analytics)

---

### 10. Study Plan Page

```
┌──────────────────────────────────────────────────────────────┐
│ [☰] Pass AI    [Search...]              [🔔] [👤] [Theme]   │
├────────┬─────────────────────────────────────────────────────┤
│        │                                                      │
│        │  Math - IB Study Plan                               │
│        │                                                      │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │  Exam Date: March 15, 2025 (49 days away)     │ │
│        │  │                                                │ │
│        │  │       Pass Probability: 82%  📈               │ │
│        │  │       [███████████░░░░] Very Likely           │ │
│        │  │                                                │ │
│        │  │  Current Mastery: 78%                          │ │
│        │  │  Target Mastery: 90%                           │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  Focus Areas:                                       │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │ 🔴 High Priority                               │ │
│        │  │ • Quadratic equations (60% mastery)            │ │
│        │  │ • Word problems (70% mastery)                  │ │
│        │  │                                                │ │
│        │  │ 🟡 Medium Priority                             │ │
│        │  │ • Trigonometry (75% mastery)                   │ │
│        │  │ • Calculus basics (78% mastery)                │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  This Week's Plan:                                  │
│        │  ┌────────────────────────────────────────────────┐ │
│        │  │ Monday, Jan 22                                 │ │
│        │  │ ☑ Review quadratic formula (30 mins)           │ │
│        │  │ ☑ Take practice quiz (20 mins)                 │ │
│        │  │                                                │ │
│        │  │ Tuesday, Jan 23                                │ │
│        │  │ ☐ Study word problem strategies (30 mins)      │ │
│        │  │ ☐ Practice 10 word problems (30 mins)          │ │
│        │  │                                                │ │
│        │  │ Wednesday, Jan 24                              │ │
│        │  │ ☐ Review trigonometry identities (30 mins)     │ │
│        │  │ ☐ Take quiz on trig (20 mins)                  │ │
│        │  └────────────────────────────────────────────────┘ │
│        │                                                      │
│        │  💡 Study for 30 minutes daily to reach 90% mastery│
│        │                                                      │
│        │  [📊 View Progress] [🔄 Refresh Plan] [⚙️ Customize]│
│        │                                                      │
└────────┴──────────────────────────────────────────────────────┘
```

**Features:**

- Exam date countdown
- Pass probability with visual indicator
- Current vs target mastery
- Prioritized focus areas (color-coded)
- Weekly study schedule with checkboxes
- Daily tasks with time estimates
- Motivational insights
- Action buttons (progress, refresh, customize)

---

### 11. Progress/Analytics Dashboard

```
┌──────────────────────────────────────────────────────────────┐
│ [☰] Pass AI    [Search...]              [🔔] [👤] [Theme]   │
├────────┬─────────────────────────────────────────────────────┤
│        │                                                      │
│        │  Math - IB Analytics                                │
│        │                                                      │
│        │  ┌─────────────────────────────────────────────┐   │
│        │  │  Performance Over Time                      │   │
│        │  │                                             │   │
│        │  │  100%│         ╱──╲                         │   │
│        │  │      │      ╱─╯    ╲                        │   │
│        │  │   75%│   ╱─╯         ╲─╲                    │   │
│        │  │      │ ╱               ╲                    │   │
│        │  │   50%│╯                 ╲                   │   │
│        │  │      └──────────────────────────           │   │
│        │  │      Jan 1   Jan 8   Jan 15  Jan 22        │   │
│        │  └─────────────────────────────────────────────┘   │
│        │                                                      │
│        │  ┌─────────────────┐  ┌────────────────────┐       │
│        │  │ Topic Mastery   │  │  Study Activity    │       │
│        │  │                 │  │                    │       │
│        │  │ Algebra    ████░│  │  Mon  ████████     │       │
│        │  │ Geometry   ██░░░│  │  Tue  ███████      │       │
│        │  │ Trig       ███░░│  │  Wed  ████         │       │
│        │  │ Calculus   ███░░│  │  Thu  ████████     │       │
│        │  │ Statistics ████░│  │  Fri  ██████       │       │
│        │  └─────────────────┘  │  Sat  ████         │       │
│        │                       │  Sun  ██           │       │
│        │                       └────────────────────┘       │
│        │                                                      │
│        │  ┌──────────────────────────────────────────────┐  │
│        │  │ Mood vs Performance Correlation              │  │
│        │  │                                              │  │
│        │  │ 🌳 Growing Strong  → 88% avg score          │  │
│        │  │ ☀️ Sun Basking     → 85% avg score          │  │
│        │  │ 🌱 Needs Water     → 72% avg score          │  │
│        │  │ 🌿 Needs Shade     → 68% avg score          │  │
│        │  └──────────────────────────────────────────────┘  │
│        │                                                      │
│        │  ┌──────────────────────────────────────────────┐  │
│        │  │ Key Insights                                 │  │
│        │  │ • Best study time: 2-4 PM (avg 87% score)   │  │
│        │  │ • Study streak: 🔥 5 days                    │  │
│        │  │ • Total growth points: 450                   │  │
│        │  │ • Most improved: Algebra (+15%)              │  │
│        │  └──────────────────────────────────────────────┘  │
│        │                                                      │
└────────┴──────────────────────────────────────────────────────┘
```

**Features:**

- Performance trend line chart
- Topic mastery heatmap/bars
- Study activity calendar
- Mood-performance correlation
- Key insights and stats
- Best study times
- Streaks and achievements

---

### 12. Study Garden Visualization

```
┌────────────────────────────────────────────────────────┐
│  Math - IB Study Garden                                 │
├────────────────────────────────────────────────────────┤
│                                                         │
│              🌳                                         │
│            ╱    ╲                                       │
│           ╱      ╲                                      │
│          │  ◉ ◉  │                                      │
│          │   ︶   │      Level 3: Blooming Tree         │
│          │╲ ━━━ ╱│                                      │
│           ╲     ╱                                       │
│            ╲   ╱                                        │
│             │││                                         │
│             │││                                         │
│          ───┴┴┴───                                      │
│                                                         │
│  Health: ████████░░ 85%                                 │
│  Growth Points: 450 / 600                               │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Growth History                                   │  │
│  │                                                  │  │
│  │ Jan 22: +45 pts - Completed Algebra Quiz (85%)  │  │
│  │ Jan 20: +30 pts - Study session (30 mins)       │  │
│  │ Jan 19: Leveled up to 🌳 Blooming Tree!         │  │
│  │ Jan 18: +35 pts - Completed Geometry Quiz (82%) │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  Next Milestone: 🌲 Flourishing (600 pts)              │
│                                                         │
│  💡 Keep studying daily to maintain garden health!     │
│                                                         │
└────────────────────────────────────────────────────────┘
```

**Features:**

- Visual plant representation (grows with progress)
- Clear level indication
- Health bar
- Growth points progress
- Growth history/timeline
- Next milestone indicator
- Motivational message

---

## User Flows

### Flow 1: New User Onboarding

```
Landing Page → Sign Up → Email Verification →
Dashboard (empty state) → Create First Subject →
Upload First Material → Generate First Quiz →
Take Quiz → View Results → See Study Plan
```

### Flow 2: Taking a Quiz

```
Dashboard → Subject Detail → Select/Generate Quiz →
Quiz Start (overview) → Answer Questions →
Mood Check (mid-quiz) → Complete Quiz →
View Results → Update Study Plan
```

### Flow 3: Uploading Material

```
Subject Detail → Upload Material →
Select Files/Paste Text → Processing →
Material Added → Generate Quiz (optional)
```

### Flow 4: Checking Progress

```
Dashboard → Subject Detail → Analytics Tab →
View Charts/Stats → Study Garden →
Check Study Plan → Adjust Goals
```

---

## Responsive Design Breakpoints

```
Mobile:    < 640px  (sm)
Tablet:    640-1024px (md-lg)
Desktop:   > 1024px (xl+)
```

### Mobile Adaptations:

- Sidebar collapses to hamburger menu
- Cards stack vertically
- Touch-optimized buttons (min 44px)
- Simplified charts on small screens
- Bottom navigation bar for key sections

---

## Component Patterns

### Cards

- Rounded corners (border-radius: 8px)
- Subtle shadow (shadow-sm)
- Hover effects (shadow-md on hover)
- Padding: 16px or 24px

### Buttons

- Primary: Solid color, white text
- Secondary: Outline style
- Destructive: Red color
- Sizes: sm (32px), md (40px), lg (48px)
- Rounded (border-radius: 6px)

### Forms

- Labels above inputs
- Placeholder text (light gray)
- Validation messages below inputs
- Red borders for errors
- Green checkmarks for valid

### Modals

- Centered on screen
- Semi-transparent backdrop
- Close button (top-right)
- Max-width: 600px
- Padding: 24px

---

## Accessibility Considerations

- ✅ Keyboard navigation (Tab, Enter, Escape)
- ✅ Focus indicators (blue outline)
- ✅ Screen reader support (ARIA labels)
- ✅ Sufficient color contrast (4.5:1 minimum)
- ✅ Alternative text for images/icons
- ✅ Form labels properly associated
- ✅ Error messages announced
- ✅ Skip navigation links

---

## Animation Guidelines

### Subtle Animations:

- Page transitions: 200ms ease
- Button hovers: 150ms ease
- Modal open/close: 300ms ease
- Loading spinners: smooth rotation
- Success checkmarks: scale + fade-in

### Garden Growth:

- Level transitions: 800ms ease-out with bounce
- Health bar updates: 400ms ease
- Point additions: count-up animation (1s)

**Principle:** Animations should enhance, not distract. Keep them subtle and functional.

---

## Next Steps

1. ✅ Review and approve wireframes
2. [ ] Create high-fidelity mockups (optional, can skip for MVP)
3. [ ] Begin implementing components with ShadCN UI
4. [ ] Build out layouts and routing
5. [ ] Integrate with Supabase
6. [ ] Iterate based on user feedback

---

_These wireframes serve as the blueprint for our UI implementation. They prioritize usability, clarity, and the core learning experience._
