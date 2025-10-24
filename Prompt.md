I want us to build Pass AI, a study buddy app that is aimed at helping students ace their upcoming tests for their different subjects. It will allow them to upload their subject materials, submit their teachers' emphasis, notes, styles and so on, use these to go on and generate targeted quiz that will be used to gauge the student's understanding of the subject and their pass chance, use that to go on and generate a study plan they can follow to increase their passing chance and help them follow that study plan to up their knowledge on the subject to increase their passing chance. So down the road, as they follow their study plan, we will tracking their progress and test how much they have progressed and update their passing chance. We will also be providing insightful and useful analytics and stats to the students to show them how much they are progressing, where they are at and where they need to be. Mid way through a quiz, we will check on their mood using plant metaphor, for example, needs watering or sun basking, which we can use to adapt the quiz based on how the user is feeling. For example, if they're not feeling it, or feel frustrated, sad or something like that, we can make the remaining questions easier, say by giving generally easier questions, or giving hint, or even if they are out of it completely, just tell them to pause, take a break and come back later. So, that's mood adaptation. The quiz can be of different types, like MCQ or short answer and so on. Bur for the MVP, we can keep them at MCQ. Also, for mood adaptation, for now, we can just show the option of selecting a mood and continue showing the questions were to show initially, we will add adaptation after the MVP is down. We will leave an open window in the code to easily integrate this in the future. We are also going to indicate from where a given question came from in the material and show it to the student. The app also maintains a virtual "study garden" per subject, tracking state (e.g., seed/sprout/bloom), points, and health visually to give a gamified experience for studying. Here are more details regarding the app. Not fleshed out completely but it's a nice place to start.

# PassAI App Requirements

## Overview

The focus is on creating a personalized, adaptive learning experience for students, emphasizing quizzes for feedback and improvement, material processing, teacher customization, mood adaptations, gamification, progress tracking, and study planning. Requirements are prioritized for an MVP using Supabase as the backend.

## Requirements

### Authentication & User Profiles

- Email/password sign-up and sign-in via Supabase Auth.
- Password reset flow.
- Persistent user session handling.
- Optional profile customization (name, avatar, etc.).

### Subject Management

- Users must be able to create, edit, and delete subjects (e.g., "Math - IB").
- Each subject has a title, description, color/icon, and creation date.
- View subject details, including related quizzes and uploaded material.
- For each subject, users can add a "teacher layer" including things like exam board (e.g., IB/AP/GCSE), emphasis (e.g., application over recall), and preferred question types (e.g., explain, justify). We can have a text area for this for now. We can have a text area for now when creating a subject as teacher's notes or emphasis to add all this, and of course give them a hint at what they can add here. Optional.
- The app will maintain a virtual "study garden" per subject, tracking state (e.g., seed/sprout/bloom), points, and health visually.

### Study Material Upload, Processing & Analysis

- Support uploads of multiple formats: DOCX, PDF, PPTX, TXT, images/scans (with OCR via Tesseract)
- Extract text from the materials(OCR for images and scanned PDFs).
- Send extracted text to Supabase for database Storage.
- Upload the material to Supabase bucket storage
- Allow manual text pasting as an alternative to uploads.
- Use AI to summarize or analyze study content.
- Generate topic summaries and quiz questions.

### Quiz Generation & Management

- Generate quizzes on-demand based on uploaded materials, teacher layer, and user-selected options (e.g., cognitive mix: recall/understanding/application; difficulty: easy/medium/hard; number of questions).
- Organize quizzes by subject.
- Save and edit generated quizzes.
- Each quiz consists of multiple-choice questions with options A–D, answer index, explanation, source in material, and other important stuff.

### Quiz Taking Experience

- Render quizzes interactively with progress indicators, question types (e.g., radios for MC), and source snippets.
- Implement a mid-quiz mood check (randomized 4 plant-based options, e.g., "Needs watering") to adapt remaining questions (e.g., easier difficulty, hints, or suggest breaks).
- Allow immediate or: show correct/incorrect, explanations, and ties to source materials.
- Save responses, mood data, and optional user feedback (e.g., "How did you feel?").
- Track performance (score, time taken, accuracy).
- Time questions, max 5 minutes per question. If five minutes are over, timeout.

### Feedback and Remediation

- After quizzes, provide detailed breakdowns: score, strengths/weaknesses, wrong answers with explanations and remediation suggestions (e.g., "Review this snippet").
- Use quizzes for iterative improvement: First quiz establishes baseline mastery; subsequent ones target weaknesses and re-test progress.
- Compute and award "growth points" based on accuracy, mood, streaks, and resilience (e.g., recovering from errors).

### Progress Tracking and Analytics

- Track skill mastery per topic using a Bayesian Knowledge Tracing (BKT)-like model (e.g., probability scores with decay for spaced repetition).
- Generate weekly reports on mood-performance correlations, best study times, and trends.
- Update study garden visually based on growth points (e.g., level up plant state on thresholds).

### Study Planning

- Generate personalized plans, focus areas, and pass probability (e.g., via logistic mapping of mastery scores).
- Allow input of exam dates; project progress using current data and decay models.
- Refresh plans after quizzes to show improvements (e.g., "Mastery up 15%, pass chance now 80%").

### Additional Features

- Provide search/filtering within materials and past quizzes.

### Reports & Insights

- Performance summaries.
- Graphical representation of quiz performance trends.
- Mood check or reflection section after quiz completion.

### User Interface & Experience

- Minimalist, modern, and student-friendly design.
- Dark/light theme toggle.
- Responsive across desktop, tablet, and mobile.
- Use ShadCN UI components for consistency and scalability.

## Non-Functional Requirements

These ensure the app is usable, secure, and scalable.

## Prioritization for MVP

- High: Authentication, subject setup, uploads, quiz generation/taking, basic feedback, study plans.
- Medium: Mood adaptations, advanced analytics, garden gamification.
- Low: Audio support, teacher-side features.

We will need to think hard about the user interface and user experience. How the user will be interacting and using the app to provide the smoothest and intuitive experience. We think about the screens we will have, the pages, what will be in them and how the users will interact with them and so on. We will want a clean minimalistic beautiful design that encourages people to come back and keep learning.

That's basically the app. If you have any questions you can ask or any clarifications you would want. Otherwise, I think we can start with generating a solid plan of how we can progress into bringing this project into life. Again, we will be using React and Supabase as our backend. I have setup a basic React app using Vite, added Tailwindcss and ShadCN. So we can start from there. There should be a focus on clean, maintaneable, scalable, modular code that follows best practices. It should be easy to add more features in the future because definitely more are coming. The development will be step by step, starting of with a plan, deciding on our design and layout, pages and so on. I have the React setup, let's go from there.
