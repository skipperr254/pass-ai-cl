// ============================================================================
// Database Types - Mirror Supabase schema
// ============================================================================

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      subjects: {
        Row: Subject;
        Insert: Omit<Subject, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Subject, "id" | "created_at">>;
      };
      materials: {
        Row: Material;
        Insert: Omit<Material, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Material, "id" | "created_at">>;
      };
      quizzes: {
        Row: Quiz;
        Insert: Omit<Quiz, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Quiz, "id" | "created_at">>;
      };
      questions: {
        Row: Question;
        Insert: Omit<Question, "id" | "created_at">;
        Update: Partial<Omit<Question, "id" | "created_at">>;
      };
      quiz_attempts: {
        Row: QuizAttempt;
        Insert: Omit<QuizAttempt, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<QuizAttempt, "id" | "created_at">>;
      };
      user_responses: {
        Row: UserResponse;
        Insert: Omit<UserResponse, "id" | "created_at">;
        Update: Partial<Omit<UserResponse, "id" | "created_at">>;
      };
      study_gardens: {
        Row: StudyGarden;
        Insert: Omit<StudyGarden, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<StudyGarden, "id" | "created_at">>;
      };
      progress_tracking: {
        Row: ProgressTracking;
        Insert: Omit<ProgressTracking, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<ProgressTracking, "id" | "created_at">>;
      };
      mood_checks: {
        Row: MoodCheck;
        Insert: Omit<MoodCheck, "id" | "created_at">;
        Update: Partial<Omit<MoodCheck, "id" | "created_at">>;
      };
    };
  };
}

// ============================================================================
// Core Entity Types
// ============================================================================

export interface Profile {
  id: string; // UUID, matches auth.users.id
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  color: string; // Hex color code
  icon: string | null; // Icon name or emoji
  exam_board: string | null; // e.g., "IB", "AP", "GCSE"
  teacher_notes: string | null; // Teacher's emphasis, preferred question types, etc.
  exam_date: string | null; // Target exam date for pass probability
  target_grade: string | null; // Target grade student is aiming for
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: string;
  subject_id: string;
  user_id: string;
  title: string;
  file_name: string | null;
  file_type: string | null; // "pdf", "docx", "pptx", "txt", "image", "manual"
  file_size: number | null; // In bytes
  file_url: string | null; // Supabase Storage URL
  extracted_text: string; // OCR/extracted content
  word_count: number;
  processing_status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
  updated_at: string;
}

export interface Quiz {
  id: string;
  subject_id: string;
  user_id: string;
  title: string;
  description: string | null;
  material_ids: string[]; // Array of material IDs used for generation
  difficulty: "easy" | "medium" | "hard" | "mixed";
  cognitive_mix: {
    recall: number; // Percentage (0-100)
    understanding: number;
    application: number;
  };
  total_questions: number;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_text: string;
  options: string[]; // Array of 4 options (A, B, C, D)
  correct_answer_index: number; // 0-3
  explanation: string;
  source_material_id: string | null;
  source_reference: string | null; // e.g., "Chapter 1, Page 12"
  difficulty: "easy" | "medium" | "hard";
  cognitive_type: "recall" | "understanding" | "application";
  order_index: number; // Question order in quiz
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  status: "in_progress" | "completed" | "abandoned";
  score: number | null; // Percentage (0-100)
  correct_count: number | null;
  total_questions: number;
  time_taken_seconds: number | null;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserResponse {
  id: string;
  attempt_id: string;
  question_id: string;
  user_id: string;
  selected_answer_index: number | null; // null if skipped/timed out
  is_correct: boolean;
  time_taken_seconds: number;
  created_at: string;
}

export interface StudyGarden {
  id: string;
  subject_id: string;
  user_id: string;
  plant_state: "seed" | "sprout" | "bloom" | "flourish";
  growth_points: number;
  health_percentage: number; // 0-100
  level: number;
  last_watered_at: string | null; // Last study activity
  created_at: string;
  updated_at: string;
}

export interface ProgressTracking {
  id: string;
  subject_id: string;
  user_id: string;
  topic: string; // e.g., "Algebra", "Quadratic Equations"
  mastery_probability: number; // 0-1 (Bayesian Knowledge Tracing)
  total_attempts: number;
  correct_attempts: number;
  last_practiced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MoodCheck {
  id: string;
  attempt_id: string;
  user_id: string;
  question_number: number; // Which question triggered the mood check
  mood: "needs_watering" | "sun_basking" | "needs_shade" | "growing_strong";
  mood_description: string | null; // Optional user note
  created_at: string;
}

// ============================================================================
// UI/Application Types
// ============================================================================

export interface SubjectWithGarden extends Subject {
  garden: StudyGarden | null;
  quiz_count?: number;
  material_count?: number;
  recent_activity?: RecentActivity[];
}

export interface QuizWithDetails extends Quiz {
  questions: Question[];
  subject: Subject;
  attempts_count?: number;
  average_score?: number;
}

export interface QuizAttemptWithDetails extends QuizAttempt {
  quiz: Quiz;
  subject: Subject;
  responses: UserResponse[];
  mood_checks: MoodCheck[];
}

export interface MaterialWithSubject extends Material {
  subject: Subject;
}

export interface RecentActivity {
  id: string;
  type:
    | "quiz_completed"
    | "material_added"
    | "garden_leveled"
    | "study_session";
  title: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface StudyPlan {
  subject_id: string;
  subject_title: string;
  exam_date: string | null;
  pass_probability: number; // 0-100
  current_mastery: number; // 0-100
  target_mastery: number; // 0-100
  focus_areas: FocusArea[];
  weekly_schedule: WeeklySchedule[];
  last_updated: string;
}

export interface FocusArea {
  topic: string;
  current_mastery: number;
  priority: "high" | "medium" | "low";
  recommended_actions: string[];
}

export interface WeeklySchedule {
  date: string;
  tasks: StudyTask[];
}

export interface StudyTask {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  completed: boolean;
  task_type: "review" | "quiz" | "practice" | "study";
}

// ============================================================================
// Quiz Generation Types
// ============================================================================

export interface QuizGenerationConfig {
  subject_id: string;
  title: string;
  material_ids: string[];
  num_questions: number;
  difficulty: "easy" | "medium" | "hard" | "mixed";
  cognitive_mix: {
    recall: number;
    understanding: number;
    application: number;
  };
  teacher_notes?: string;
}

export interface GeneratedQuestion {
  question_text: string;
  options: string[];
  correct_answer_index: number;
  explanation: string;
  source_reference: string | null;
  difficulty: "easy" | "medium" | "hard";
  cognitive_type: "recall" | "understanding" | "application";
}

// ============================================================================
// Analytics Types
// ============================================================================

export interface SubjectAnalytics {
  subject_id: string;
  overall_mastery: number;
  total_quizzes: number;
  total_time_spent_minutes: number;
  average_score: number;
  study_streak_days: number;
  topic_mastery: TopicMastery[];
  performance_over_time: PerformanceDataPoint[];
  mood_performance_correlation: MoodPerformanceData[];
  best_study_times: StudyTimeAnalysis[];
}

export interface TopicMastery {
  topic: string;
  mastery_percentage: number;
  trend: "improving" | "stable" | "declining";
}

export interface PerformanceDataPoint {
  date: string;
  score: number;
  quiz_title: string;
}

export interface MoodPerformanceData {
  mood: string;
  average_score: number;
  count: number;
}

export interface StudyTimeAnalysis {
  time_period: string; // e.g., "2-4 PM"
  average_score: number;
  session_count: number;
}

// ============================================================================
// Form Types
// ============================================================================

export interface SignUpForm {
  email: string;
  password: string;
  confirmPassword: string;
  fullName?: string;
}

export interface SignInForm {
  email: string;
  password: string;
}

export interface PasswordResetForm {
  email: string;
}

export interface SubjectForm {
  title: string;
  description?: string;
  color: string;
  icon?: string;
  exam_board?: string;
  teacher_notes?: string;
}

export interface MaterialUploadForm {
  title: string;
  files?: FileList;
  manual_text?: string;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  page_size: number;
  total: number;
  has_more: boolean;
}

// ============================================================================
// Theme Types
// ============================================================================

export type Theme = "light" | "dark" | "system";

// ============================================================================
// Utility Types
// ============================================================================

export type SortOrder = "asc" | "desc";

export type FilterOption = {
  label: string;
  value: string;
};

export type DateRange = {
  from: Date;
  to: Date;
};
