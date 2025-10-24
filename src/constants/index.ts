// ============================================================================
// Application Constants
// ============================================================================

// Quiz Configuration
export const QUIZ_CONSTANTS = {
  MIN_QUESTIONS: 5,
  MAX_QUESTIONS: 50,
  DEFAULT_QUESTIONS: 15,
  QUESTION_TIME_LIMIT_SECONDS: 300, // 5 minutes
  OPTIONS_COUNT: 4, // MCQ A-D
  MOOD_CHECK_TRIGGER: {
    MIN_QUESTION: 5,
    MAX_QUESTION: 15,
  },
} as const;

// Study Garden Configuration
export const GARDEN_CONSTANTS = {
  PLANT_STATES: ["seed", "sprout", "bloom", "flourish"] as const,
  LEVEL_THRESHOLDS: {
    SEED: 0,
    SPROUT: 100,
    BLOOM: 300,
    FLOURISH: 600,
  },
  GROWTH_POINTS: {
    BASE_QUIZ: 20,
    PERFECT_SCORE_BONUS: 25,
    STREAK_MULTIPLIER: 1.2,
    MOOD_BONUS: 5,
  },
  HEALTH: {
    MAX: 100,
    DECAY_RATE_PER_DAY: 5,
    MIN_ACTIVE: 50,
  },
} as const;

// Material Processing
export const MATERIAL_CONSTANTS = {
  MAX_FILE_SIZE_MB: 25,
  MAX_FILE_SIZE_BYTES: 25 * 1024 * 1024,
  SUPPORTED_FILE_TYPES: {
    PDF: "application/pdf",
    DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    PPTX: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    TXT: "text/plain",
    PNG: "image/png",
    JPG: "image/jpeg",
    JPEG: "image/jpeg",
  },
  FILE_EXTENSIONS: [".pdf", ".docx", ".pptx", ".txt", ".png", ".jpg", ".jpeg"],
} as const;

// Mood Options
export const MOOD_OPTIONS = [
  {
    value: "needs_watering",
    label: "Needs Watering",
    emoji: "🌱",
    description: "Tired or unmotivated",
  },
  {
    value: "sun_basking",
    label: "Sun Basking",
    emoji: "☀️",
    description: "Energized and ready",
  },
  {
    value: "needs_shade",
    label: "Needs Shade",
    emoji: "🌿",
    description: "Feeling overwhelmed",
  },
  {
    value: "growing_strong",
    label: "Growing Strong",
    emoji: "🌳",
    description: "Confident and focused",
  },
] as const;

// Difficulty Levels
export const DIFFICULTY_LEVELS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "mixed", label: "Mixed" },
] as const;

// Cognitive Types
export const COGNITIVE_TYPES = [
  {
    value: "recall",
    label: "Recall",
    description: "Remember facts and concepts",
  },
  {
    value: "understanding",
    label: "Understanding",
    description: "Explain ideas and processes",
  },
  {
    value: "application",
    label: "Application",
    description: "Apply knowledge to solve problems",
  },
] as const;

// Exam Boards
export const EXAM_BOARDS = [
  { value: "ib", label: "International Baccalaureate (IB)" },
  { value: "ap", label: "Advanced Placement (AP)" },
  { value: "gcse", label: "GCSE" },
  { value: "a-level", label: "A-Level" },
  { value: "sat", label: "SAT" },
  { value: "act", label: "ACT" },
  { value: "other", label: "Other" },
] as const;

// Subject Colors (Tailwind-compatible)
export const SUBJECT_COLORS = [
  { name: "Red", value: "#EF4444", class: "bg-red-500" },
  { name: "Orange", value: "#F97316", class: "bg-orange-500" },
  { name: "Amber", value: "#F59E0B", class: "bg-amber-500" },
  { name: "Yellow", value: "#EAB308", class: "bg-yellow-500" },
  { name: "Lime", value: "#84CC16", class: "bg-lime-500" },
  { name: "Green", value: "#10B981", class: "bg-green-500" },
  { name: "Emerald", value: "#059669", class: "bg-emerald-600" },
  { name: "Teal", value: "#14B8A6", class: "bg-teal-500" },
  { name: "Cyan", value: "#06B6D4", class: "bg-cyan-500" },
  { name: "Sky", value: "#0EA5E9", class: "bg-sky-500" },
  { name: "Blue", value: "#3B82F6", class: "bg-blue-500" },
  { name: "Indigo", value: "#6366F1", class: "bg-indigo-500" },
  { name: "Violet", value: "#8B5CF6", class: "bg-violet-500" },
  { name: "Purple", value: "#A855F7", class: "bg-purple-500" },
  { name: "Fuchsia", value: "#D946EF", class: "bg-fuchsia-500" },
  { name: "Pink", value: "#EC4899", class: "bg-pink-500" },
  { name: "Rose", value: "#F43F5E", class: "bg-rose-500" },
] as const;

// Progress Tracking
export const PROGRESS_CONSTANTS = {
  MASTERY_THRESHOLDS: {
    BEGINNER: 0,
    LEARNING: 40,
    COMPETENT: 60,
    PROFICIENT: 80,
    EXPERT: 95,
  },
  BKT_PARAMETERS: {
    // Bayesian Knowledge Tracing defaults
    INITIAL_MASTERY: 0.3,
    LEARNING_RATE: 0.2,
    SLIP_RATE: 0.1,
    GUESS_RATE: 0.25,
    DECAY_FACTOR: 0.05, // Per day without practice
  },
} as const;

// Pass Probability Thresholds
export const PASS_PROBABILITY_LEVELS = [
  { min: 0, max: 30, label: "Low", color: "text-red-500" },
  { min: 30, max: 50, label: "Fair", color: "text-orange-500" },
  { min: 50, max: 70, label: "Good", color: "text-yellow-500" },
  { min: 70, max: 85, label: "Very Good", color: "text-green-500" },
  { min: 85, max: 100, label: "Excellent", color: "text-emerald-600" },
] as const;

// Time Intervals
export const TIME_INTERVALS = {
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
  MONTH: 30 * 24 * 60 * 60 * 1000,
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  THEME: "passai_theme",
  AUTH_TOKEN: "passai_auth_token",
  QUIZ_DRAFT: "passai_quiz_draft",
  ONBOARDING_COMPLETED: "passai_onboarding_completed",
} as const;

// API Rate Limits
export const API_LIMITS = {
  OPENAI_MAX_TOKENS: 4000,
  QUIZ_GENERATION_TIMEOUT_MS: 60000, // 1 minute
  MAX_CONCURRENT_UPLOADS: 3,
} as const;

// Routes
export const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up",
  RESET_PASSWORD: "/reset-password",
  DASHBOARD: "/dashboard",
  SUBJECTS: "/subjects",
  SUBJECT_DETAIL: "/subjects/:id",
  QUIZ_TAKE: "/quiz/:id/take",
  QUIZ_RESULTS: "/quiz/:id/results/:attemptId",
  ANALYTICS: "/subjects/:id/analytics",
  STUDY_PLAN: "/subjects/:id/study-plan",
  PROFILE: "/profile",
  SETTINGS: "/settings",
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Network error. Please check your connection.",
  AUTH_FAILED: "Authentication failed. Please try again.",
  INVALID_CREDENTIALS: "Invalid email or password.",
  FILE_TOO_LARGE: "File is too large. Maximum size is 25MB.",
  UNSUPPORTED_FILE_TYPE: "Unsupported file type.",
  PROCESSING_FAILED: "Failed to process the file. Please try again.",
  QUIZ_GENERATION_FAILED: "Failed to generate quiz. Please try again.",
  GENERIC_ERROR: "Something went wrong. Please try again.",
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  SUBJECT_CREATED: "Subject created successfully!",
  MATERIAL_UPLOADED: "Material uploaded successfully!",
  QUIZ_COMPLETED: "Quiz completed! Great job!",
  PROFILE_UPDATED: "Profile updated successfully!",
  SETTINGS_SAVED: "Settings saved successfully!",
} as const;
