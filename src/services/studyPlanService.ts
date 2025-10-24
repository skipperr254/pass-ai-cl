import { supabase } from "@/lib/supabase";
import { getSubjectAnalytics } from "./analyticsService";

export interface StudyPlanData {
  subjectId: string;
  subjectTitle: string;
  examDate: string | null;
  targetGrade: string | null;
  daysUntilExam: number | null;

  // Readiness metrics
  passProbability: number; // 0-100
  readinessScore: number; // 0-100
  currentMastery: "beginner" | "intermediate" | "advanced" | "expert";

  // Performance data
  averageScore: number;
  totalAttempts: number;
  recentTrend: "improving" | "declining" | "stable" | "insufficient_data";
  currentStreak: number;

  // Recommendations
  focusAreas: FocusArea[];
  recommendedActions: RecommendedAction[];
  weeklyGoal: string;

  lastUpdated: string;
}

export interface FocusArea {
  area: string;
  reason: string;
  priority: "high" | "medium" | "low";
}

export interface RecommendedAction {
  id: string;
  title: string;
  description: string;
  actionType: "quiz" | "review" | "practice" | "break";
  estimatedMinutes: number;
  priority: number; // 1 = highest
}

/**
 * Calculate pass probability based on current performance
 * Uses a simplified logistic model based on recent scores and mastery level
 */
function calculatePassProbability(
  averageScore: number,
  masteryLevel: string,
  recentTrend: string,
  totalAttempts: number,
  daysUntilExam: number | null
): number {
  // Base probability from average score
  let probability = averageScore;

  // Mastery level adjustment
  const masteryBonus: Record<string, number> = {
    beginner: -10,
    intermediate: 0,
    advanced: 10,
    expert: 15,
  };
  probability += masteryBonus[masteryLevel] || 0;

  // Trend adjustment
  const trendAdjustment: Record<string, number> = {
    improving: 8,
    stable: 0,
    declining: -8,
    insufficient_data: -5,
  };
  probability += trendAdjustment[recentTrend] || 0;

  // Attempt count confidence boost (more data = more reliable)
  if (totalAttempts >= 10) {
    probability += 5;
  } else if (totalAttempts >= 5) {
    probability += 2;
  } else if (totalAttempts < 3) {
    probability -= 10; // Not enough data penalty
  }

  // Time pressure adjustment
  if (daysUntilExam !== null) {
    if (daysUntilExam < 7 && averageScore < 70) {
      probability -= 15; // Cutting it close!
    } else if (daysUntilExam < 14 && averageScore < 60) {
      probability -= 10;
    } else if (daysUntilExam > 30 && averageScore > 60) {
      probability += 5; // Good preparation time
    }
  }

  // Clamp to 0-100 range
  return Math.max(0, Math.min(100, Math.round(probability)));
}

/**
 * Calculate overall readiness score (different from pass probability)
 * Combines multiple factors into a holistic readiness metric
 */
function calculateReadinessScore(
  averageScore: number,
  totalAttempts: number,
  currentStreak: number,
  daysUntilExam: number | null
): number {
  // Base from average score (60% weight)
  let readiness = averageScore * 0.6;

  // Practice volume bonus (20% weight)
  const practiceScore = Math.min(100, (totalAttempts / 20) * 100); // 20+ attempts = max
  readiness += practiceScore * 0.2;

  // Consistency bonus from streak (10% weight)
  const streakScore = Math.min(100, (currentStreak / 14) * 100); // 14 day streak = max
  readiness += streakScore * 0.1;

  // Time management (10% weight)
  let timeScore = 50; // neutral by default
  if (daysUntilExam !== null) {
    if (daysUntilExam > 30) {
      timeScore = 80; // Plenty of time
    } else if (daysUntilExam > 14) {
      timeScore = 60; // Moderate time
    } else if (daysUntilExam > 7) {
      timeScore = 40; // Getting close
    } else {
      timeScore = 20; // Very close!
    }
  }
  readiness += timeScore * 0.1;

  return Math.round(readiness);
}

/**
 * Identify focus areas based on performance
 */
function identifyFocusAreas(
  averageScore: number,
  masteryLevel: string,
  recentTrend: string,
  totalAttempts: number
): FocusArea[] {
  const focusAreas: FocusArea[] = [];

  // Low score focus
  if (averageScore < 60) {
    focusAreas.push({
      area: "Core Understanding",
      reason: `Current average of ${averageScore}% needs improvement. Focus on fundamentals.`,
      priority: "high",
    });
  }

  // Declining trend focus
  if (recentTrend === "declining") {
    focusAreas.push({
      area: "Recent Performance",
      reason:
        "Scores are declining. Review recent quiz mistakes and revisit challenging topics.",
      priority: "high",
    });
  }

  // Low attempt count
  if (totalAttempts < 5) {
    focusAreas.push({
      area: "Practice Volume",
      reason:
        "More practice needed. Take additional quizzes to build confidence.",
      priority: "medium",
    });
  }

  // Beginner mastery
  if (masteryLevel === "beginner") {
    focusAreas.push({
      area: "Foundational Skills",
      reason:
        "Build strong foundations with regular study sessions and quizzes.",
      priority: "high",
    });
  }

  // Good performance, maintain momentum
  if (averageScore >= 80 && recentTrend === "stable") {
    focusAreas.push({
      area: "Maintain Excellence",
      reason: "Strong performance! Keep up regular practice to stay sharp.",
      priority: "low",
    });
  }

  return focusAreas;
}

/**
 * Generate recommended actions based on current state
 */
function generateRecommendedActions(
  averageScore: number,
  masteryLevel: string,
  recentTrend: string,
  totalAttempts: number,
  currentStreak: number,
  daysUntilExam: number | null
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  // Quiz recommendations
  if (totalAttempts < 3) {
    actions.push({
      id: "take-first-quiz",
      title: "Take Your First Quiz",
      description: "Build a baseline by completing a quiz on this subject.",
      actionType: "quiz",
      estimatedMinutes: 25,
      priority: 1,
    });
  } else if (averageScore < 60) {
    actions.push({
      id: "practice-quiz",
      title: "Practice Quiz",
      description:
        "Focus on improving weak areas with a targeted practice quiz.",
      actionType: "quiz",
      estimatedMinutes: 30,
      priority: 1,
    });
  } else if (recentTrend === "improving") {
    actions.push({
      id: "challenge-quiz",
      title: "Challenge Yourself",
      description:
        "You're improving! Try a harder quiz to test your knowledge.",
      actionType: "quiz",
      estimatedMinutes: 30,
      priority: 2,
    });
  }

  // Review recommendations
  if (recentTrend === "declining") {
    actions.push({
      id: "review-mistakes",
      title: "Review Past Mistakes",
      description:
        "Go back through your recent quiz results and learn from errors.",
      actionType: "review",
      estimatedMinutes: 20,
      priority: 1,
    });
  }

  if (masteryLevel === "beginner" || averageScore < 70) {
    actions.push({
      id: "review-materials",
      title: "Review Study Materials",
      description:
        "Strengthen your understanding by re-reading your study materials.",
      actionType: "review",
      estimatedMinutes: 45,
      priority: 2,
    });
  }

  // Streak maintenance
  if (currentStreak > 0 && currentStreak < 7) {
    actions.push({
      id: "maintain-streak",
      title: "Maintain Your Streak",
      description: `Keep your ${currentStreak}-day streak going! Complete a quick study session.`,
      actionType: "practice",
      estimatedMinutes: 15,
      priority: 3,
    });
  }

  // Exam urgency
  if (daysUntilExam !== null && daysUntilExam <= 7) {
    actions.push({
      id: "final-review",
      title: "Final Review Sprint",
      description: `Exam in ${daysUntilExam} days! Focus on high-priority topics.`,
      actionType: "review",
      estimatedMinutes: 60,
      priority: 1,
    });
  }

  // Break reminder for high performers
  if (currentStreak >= 7 && averageScore >= 85) {
    actions.push({
      id: "rest-day",
      title: "Rest & Consolidate",
      description:
        "You're doing great! Take a light day to let knowledge settle.",
      actionType: "break",
      estimatedMinutes: 0,
      priority: 4,
    });
  }

  // Sort by priority
  return actions.sort((a, b) => a.priority - b.priority);
}

/**
 * Generate weekly study goal based on performance and timeline
 */
function generateWeeklyGoal(
  averageScore: number,
  daysUntilExam: number | null,
  currentStreak: number
): string {
  if (daysUntilExam !== null && daysUntilExam <= 7) {
    return `Complete 1 quiz per day until exam (${daysUntilExam} days left)`;
  }

  if (averageScore < 60) {
    return "Complete 3 quizzes and review all incorrect answers";
  }

  if (averageScore < 75) {
    return "Complete 2 quizzes and maintain 80%+ average";
  }

  if (currentStreak < 3) {
    return "Study 4 days this week to build consistency";
  }

  if (averageScore >= 85) {
    return "Maintain excellence: 2 quizzes + review challenging topics";
  }

  return "Complete 2 quizzes and review study materials";
}

/**
 * Calculate days until exam
 */
function calculateDaysUntilExam(examDate: string | null): number | null {
  if (!examDate) return null;

  const exam = new Date(examDate);
  const today = new Date();
  const diffTime = exam.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * Get study plan for a subject
 */
export async function getStudyPlan(
  userId: string,
  subjectId: string
): Promise<{ data: StudyPlanData | null; error: unknown }> {
  try {
    // Get subject details
    const { data: subject, error: subjectError } = await supabase
      .from("subjects")
      .select("title, exam_date, target_grade")
      .eq("id", subjectId)
      .eq("user_id", userId)
      .single();

    if (subjectError || !subject) {
      return { data: null, error: subjectError || "Subject not found" };
    }

    // Get analytics data
    const { data: analytics, error: analyticsError } =
      await getSubjectAnalytics(userId, subjectId);

    if (analyticsError || !analytics) {
      return {
        data: null,
        error: analyticsError || "Failed to load analytics",
      };
    }

    // Get overall statistics for streak
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select("completed_at")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: true });

    // Calculate streak (simplified - just count recent days)
    const currentStreak = calculateCurrentStreak(
      attempts?.map((a) => a.completed_at) || []
    );

    // Calculate metrics
    const daysUntilExam = calculateDaysUntilExam(subject.exam_date);
    const passProbability = calculatePassProbability(
      analytics.averageScore,
      analytics.masteryLevel,
      analytics.recentTrend,
      analytics.totalAttempts,
      daysUntilExam
    );
    const readinessScore = calculateReadinessScore(
      analytics.averageScore,
      analytics.totalAttempts,
      currentStreak,
      daysUntilExam
    );

    // Generate recommendations
    const focusAreas = identifyFocusAreas(
      analytics.averageScore,
      analytics.masteryLevel,
      analytics.recentTrend,
      analytics.totalAttempts
    );
    const recommendedActions = generateRecommendedActions(
      analytics.averageScore,
      analytics.masteryLevel,
      analytics.recentTrend,
      analytics.totalAttempts,
      currentStreak,
      daysUntilExam
    );
    const weeklyGoal = generateWeeklyGoal(
      analytics.averageScore,
      daysUntilExam,
      currentStreak
    );

    const studyPlan: StudyPlanData = {
      subjectId,
      subjectTitle: subject.title,
      examDate: subject.exam_date,
      targetGrade: subject.target_grade,
      daysUntilExam,
      passProbability,
      readinessScore,
      currentMastery: analytics.masteryLevel,
      averageScore: analytics.averageScore,
      totalAttempts: analytics.totalAttempts,
      recentTrend: analytics.recentTrend,
      currentStreak,
      focusAreas,
      recommendedActions,
      weeklyGoal,
      lastUpdated: new Date().toISOString(),
    };

    return { data: studyPlan, error: null };
  } catch (error) {
    console.error("Error generating study plan:", error);
    return { data: null, error };
  }
}

/**
 * Calculate current streak from completion dates
 */
function calculateCurrentStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;

  const uniqueDates = Array.from(
    new Set(completedDates.map((d) => d.split("T")[0]))
  ).sort();

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  const lastDate = uniqueDates[uniqueDates.length - 1];
  if (lastDate !== today && lastDate !== yesterday) {
    return 0; // Streak broken
  }

  let streak = 1;
  for (let i = uniqueDates.length - 1; i > 0; i--) {
    const current = new Date(uniqueDates[i]);
    const previous = new Date(uniqueDates[i - 1]);
    const diffDays = Math.floor(
      (current.getTime() - previous.getTime()) / 86400000
    );

    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Update subject exam date and target grade
 */
export async function updateSubjectExamInfo(
  subjectId: string,
  userId: string,
  examDate: string | null,
  targetGrade: string | null
): Promise<{ success: boolean; error: unknown }> {
  try {
    const { error } = await supabase
      .from("subjects")
      .update({
        exam_date: examDate,
        target_grade: targetGrade,
      })
      .eq("id", subjectId)
      .eq("user_id", userId);

    if (error) {
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Error updating exam info:", error);
    return { success: false, error };
  }
}
