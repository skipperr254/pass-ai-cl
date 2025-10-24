import { supabase } from "@/lib/supabase";

export interface SubjectAnalytics {
  subjectId: string;
  subjectTitle: string;
  totalQuizzes: number;
  totalAttempts: number;
  averageScore: number;
  bestScore: number;
  recentTrend: "improving" | "stable" | "declining" | "insufficient_data";
  masteryLevel: "beginner" | "intermediate" | "advanced" | "expert";
  lastActivityDate: string | null;
}

export interface PerformanceTrend {
  attemptId: string;
  quizTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
  mood?: string;
}

export interface MoodPerformance {
  mood: string;
  moodLabel: string;
  averageScore: number;
  attemptCount: number;
}

export interface QuizAttemptDetails {
  id: string;
  quizTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeTaken: number;
  completedAt: string;
  mood?: string;
  difficulty: string;
}

/**
 * Get comprehensive analytics for a specific subject
 */
export async function getSubjectAnalytics(
  userId: string,
  subjectId: string
): Promise<{ data: SubjectAnalytics | null; error: unknown }> {
  try {
    // Get subject details
    const { data: subject } = await supabase
      .from("subjects")
      .select("title")
      .eq("id", subjectId)
      .eq("user_id", userId)
      .single();

    if (!subject) {
      return { data: null, error: "Subject not found" };
    }

    // Get all quizzes for this subject
    const { data: quizzes } = await supabase
      .from("quizzes")
      .select("id")
      .eq("subject_id", subjectId)
      .eq("user_id", userId);

    const quizIds = quizzes?.map((q) => q.id) || [];

    if (quizIds.length === 0) {
      return {
        data: {
          subjectId,
          subjectTitle: subject.title,
          totalQuizzes: 0,
          totalAttempts: 0,
          averageScore: 0,
          bestScore: 0,
          recentTrend: "insufficient_data",
          masteryLevel: "beginner",
          lastActivityDate: null,
        },
        error: null,
      };
    }

    // Get all completed attempts for these quizzes
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select("id, score, completed_at")
      .in("quiz_id", quizIds)
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false });

    if (!attempts || attempts.length === 0) {
      return {
        data: {
          subjectId,
          subjectTitle: subject.title,
          totalQuizzes: quizIds.length,
          totalAttempts: 0,
          averageScore: 0,
          bestScore: 0,
          recentTrend: "insufficient_data",
          masteryLevel: "beginner",
          lastActivityDate: null,
        },
        error: null,
      };
    }

    // Calculate statistics
    const scores = attempts.map((a) => a.score || 0);
    const averageScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;
    const bestScore = Math.max(...scores);
    const lastActivityDate = attempts[0]?.completed_at || null;

    // Calculate recent trend (last 5 vs previous 5)
    let recentTrend: SubjectAnalytics["recentTrend"] = "insufficient_data";
    if (attempts.length >= 6) {
      const recent5 = attempts.slice(0, 5).map((a) => a.score || 0);
      const previous5 = attempts.slice(5, 10).map((a) => a.score || 0);
      const recentAvg = recent5.reduce((sum, s) => sum + s, 0) / recent5.length;
      const previousAvg =
        previous5.reduce((sum, s) => sum + s, 0) / previous5.length;

      if (recentAvg > previousAvg + 5) {
        recentTrend = "improving";
      } else if (recentAvg < previousAvg - 5) {
        recentTrend = "declining";
      } else {
        recentTrend = "stable";
      }
    } else if (attempts.length >= 3) {
      // For smaller datasets, just check if improving
      const recent = attempts.slice(0, 2).map((a) => a.score || 0);
      const older = attempts.slice(2, 4).map((a) => a.score || 0);
      const recentAvg = recent.reduce((sum, s) => sum + s, 0) / recent.length;
      const olderAvg = older.reduce((sum, s) => sum + s, 0) / older.length;

      if (recentAvg > olderAvg + 5) {
        recentTrend = "improving";
      } else if (recentAvg < olderAvg - 5) {
        recentTrend = "declining";
      } else {
        recentTrend = "stable";
      }
    }

    // Determine mastery level based on recent average
    let masteryLevel: SubjectAnalytics["masteryLevel"] = "beginner";
    const recentScores = attempts.slice(0, 5).map((a) => a.score || 0);
    const recentAverage =
      recentScores.reduce((sum, s) => sum + s, 0) / recentScores.length;

    if (recentAverage >= 90) {
      masteryLevel = "expert";
    } else if (recentAverage >= 75) {
      masteryLevel = "advanced";
    } else if (recentAverage >= 60) {
      masteryLevel = "intermediate";
    } else {
      masteryLevel = "beginner";
    }

    return {
      data: {
        subjectId,
        subjectTitle: subject.title,
        totalQuizzes: quizIds.length,
        totalAttempts: attempts.length,
        averageScore: Math.round(averageScore * 10) / 10,
        bestScore: Math.round(bestScore * 10) / 10,
        recentTrend,
        masteryLevel,
        lastActivityDate,
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching subject analytics:", error);
    return { data: null, error };
  }
}

/**
 * Get performance trends over time for a subject
 */
export async function getPerformanceTrends(
  userId: string,
  subjectId: string,
  limit = 20
): Promise<{ data: PerformanceTrend[] | null; error: unknown }> {
  try {
    // Get quizzes for this subject
    const { data: quizzes } = await supabase
      .from("quizzes")
      .select("id, title")
      .eq("subject_id", subjectId)
      .eq("user_id", userId);

    if (!quizzes || quizzes.length === 0) {
      return { data: [], error: null };
    }

    const quizMap = new Map(quizzes.map((q) => [q.id, q.title]));
    const quizIds = quizzes.map((q) => q.id);

    // Get completed attempts with mood data
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select(
        `
        id,
        quiz_id,
        score,
        correct_count,
        total_questions,
        completed_at
      `
      )
      .in("quiz_id", quizIds)
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(limit);

    if (!attempts) {
      return { data: [], error: null };
    }

    // Get mood data for these attempts
    const attemptIds = attempts.map((a) => a.id);
    const { data: moods } = await supabase
      .from("mood_checks")
      .select("attempt_id, mood")
      .in("attempt_id", attemptIds);

    const moodMap = new Map(moods?.map((m) => [m.attempt_id, m.mood]) || []);

    // Combine data
    const trends: PerformanceTrend[] = attempts.map((attempt) => ({
      attemptId: attempt.id,
      quizTitle: quizMap.get(attempt.quiz_id) || "Unknown Quiz",
      score: attempt.score || 0,
      correctCount: attempt.correct_count || 0,
      totalQuestions: attempt.total_questions,
      completedAt: attempt.completed_at,
      mood: moodMap.get(attempt.id),
    }));

    return { data: trends.reverse(), error: null }; // Reverse to show oldest first for chart
  } catch (error) {
    console.error("Error fetching performance trends:", error);
    return { data: null, error };
  }
}

/**
 * Get mood-performance correlation for a subject
 */
export async function getMoodPerformanceCorrelation(
  userId: string,
  subjectId: string
): Promise<{ data: MoodPerformance[] | null; error: unknown }> {
  try {
    // Get quizzes for this subject
    const { data: quizzes } = await supabase
      .from("quizzes")
      .select("id")
      .eq("subject_id", subjectId)
      .eq("user_id", userId);

    if (!quizzes || quizzes.length === 0) {
      return { data: [], error: null };
    }

    const quizIds = quizzes.map((q) => q.id);

    // Get completed attempts
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select("id, score")
      .in("quiz_id", quizIds)
      .eq("user_id", userId)
      .eq("status", "completed");

    if (!attempts || attempts.length === 0) {
      return { data: [], error: null };
    }

    // Get mood data
    const attemptIds = attempts.map((a) => a.id);
    const { data: moods } = await supabase
      .from("mood_checks")
      .select("attempt_id, mood")
      .in("attempt_id", attemptIds);

    if (!moods || moods.length === 0) {
      return { data: [], error: null };
    }

    // Create attempt score map
    const scoreMap = new Map(attempts.map((a) => [a.id, a.score || 0]));

    // Group by mood
    const moodGroups = new Map<
      string,
      { total: number; count: number; label: string }
    >();

    const moodLabels: Record<string, string> = {
      needs_watering: "Needs Watering 💧",
      sun_basking: "Sun Basking ☀️",
      needs_shade: "Needs Shade 🌥️",
      growing_strong: "Growing Strong 🌱",
    };

    moods.forEach((mood) => {
      const score = scoreMap.get(mood.attempt_id);
      if (score !== undefined) {
        const existing = moodGroups.get(mood.mood) || {
          total: 0,
          count: 0,
          label: moodLabels[mood.mood] || mood.mood,
        };
        moodGroups.set(mood.mood, {
          total: existing.total + score,
          count: existing.count + 1,
          label: existing.label,
        });
      }
    });

    // Calculate averages
    const moodPerformances: MoodPerformance[] = Array.from(
      moodGroups.entries()
    ).map(([mood, data]) => ({
      mood,
      moodLabel: data.label,
      averageScore: Math.round((data.total / data.count) * 10) / 10,
      attemptCount: data.count,
    }));

    return { data: moodPerformances, error: null };
  } catch (error) {
    console.error("Error fetching mood-performance correlation:", error);
    return { data: null, error };
  }
}

/**
 * Get detailed quiz attempt history for a subject
 */
export async function getQuizAttemptHistory(
  userId: string,
  subjectId: string,
  limit = 50
): Promise<{ data: QuizAttemptDetails[] | null; error: unknown }> {
  try {
    // Get quizzes for this subject
    const { data: quizzes } = await supabase
      .from("quizzes")
      .select("id, title, difficulty")
      .eq("subject_id", subjectId)
      .eq("user_id", userId);

    if (!quizzes || quizzes.length === 0) {
      return { data: [], error: null };
    }

    const quizMap = new Map(
      quizzes.map((q) => [q.id, { title: q.title, difficulty: q.difficulty }])
    );
    const quizIds = quizzes.map((q) => q.id);

    // Get completed attempts
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select(
        `
        id,
        quiz_id,
        score,
        correct_count,
        total_questions,
        time_taken_seconds,
        completed_at
      `
      )
      .in("quiz_id", quizIds)
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(limit);

    if (!attempts) {
      return { data: [], error: null };
    }

    // Get mood data
    const attemptIds = attempts.map((a) => a.id);
    const { data: moods } = await supabase
      .from("mood_checks")
      .select("attempt_id, mood")
      .in("attempt_id", attemptIds);

    const moodMap = new Map(moods?.map((m) => [m.attempt_id, m.mood]) || []);

    // Combine data
    const history: QuizAttemptDetails[] = attempts.map((attempt) => {
      const quizInfo = quizMap.get(attempt.quiz_id);
      return {
        id: attempt.id,
        quizTitle: quizInfo?.title || "Unknown Quiz",
        score: attempt.score || 0,
        correctCount: attempt.correct_count || 0,
        totalQuestions: attempt.total_questions,
        timeTaken: attempt.time_taken_seconds || 0,
        completedAt: attempt.completed_at,
        mood: moodMap.get(attempt.id),
        difficulty: quizInfo?.difficulty || "mixed",
      };
    });

    return { data: history, error: null };
  } catch (error) {
    console.error("Error fetching quiz attempt history:", error);
    return { data: null, error };
  }
}

/**
 * Get overall user statistics across all subjects
 */
export async function getOverallStatistics(userId: string): Promise<{
  data: {
    totalSubjects: number;
    totalQuizzes: number;
    totalAttempts: number;
    averageScore: number;
    totalTimeSpent: number; // in minutes
    currentStreak: number;
    longestStreak: number;
    perfectScores: number;
  } | null;
  error: unknown;
}> {
  try {
    // Get total subjects
    const { count: totalSubjects } = await supabase
      .from("subjects")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Get total quizzes
    const { count: totalQuizzes } = await supabase
      .from("quizzes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Get all completed attempts
    const { data: attempts, count: totalAttempts } = await supabase
      .from("quiz_attempts")
      .select(
        "score, time_taken_seconds, completed_at, total_questions, correct_count",
        { count: "exact" }
      )
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: true });

    if (!attempts || attempts.length === 0) {
      return {
        data: {
          totalSubjects: totalSubjects || 0,
          totalQuizzes: totalQuizzes || 0,
          totalAttempts: 0,
          averageScore: 0,
          totalTimeSpent: 0,
          currentStreak: 0,
          longestStreak: 0,
          perfectScores: 0,
        },
        error: null,
      };
    }

    // Calculate average score
    const scores = attempts.map((a) => a.score || 0);
    const averageScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;

    // Calculate total time spent (in minutes)
    const totalTimeSpent = Math.round(
      attempts.reduce((sum, a) => sum + (a.time_taken_seconds || 0), 0) / 60
    );

    // Count perfect scores
    const perfectScores = attempts.filter(
      (a) => a.correct_count === a.total_questions
    ).length;

    // Calculate streaks (consecutive days with quiz activity)
    const { currentStreak, longestStreak } = calculateStreaks(
      attempts.map((a) => a.completed_at)
    );

    return {
      data: {
        totalSubjects: totalSubjects || 0,
        totalQuizzes: totalQuizzes || 0,
        totalAttempts: totalAttempts || 0,
        averageScore: Math.round(averageScore * 10) / 10,
        totalTimeSpent,
        currentStreak,
        longestStreak,
        perfectScores,
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching overall statistics:", error);
    return { data: null, error };
  }
}

/**
 * Calculate current and longest streaks from completion dates
 */
function calculateStreaks(completedDates: string[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (completedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Get unique dates (YYYY-MM-DD)
  const uniqueDates = Array.from(
    new Set(completedDates.map((d) => d.split("T")[0]))
  ).sort();

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  // Check if current streak is active
  const lastDate = uniqueDates[uniqueDates.length - 1];
  const isStreakActive = lastDate === today || lastDate === yesterday;

  // Calculate longest and current streak
  for (let i = uniqueDates.length - 1; i > 0; i--) {
    const current = new Date(uniqueDates[i]);
    const previous = new Date(uniqueDates[i - 1]);
    const diffDays = Math.floor(
      (current.getTime() - previous.getTime()) / 86400000
    );

    if (diffDays === 1) {
      tempStreak++;
      if (i === uniqueDates.length - 1 && isStreakActive) {
        currentStreak = tempStreak;
      }
    } else {
      if (i === uniqueDates.length - 1 && isStreakActive) {
        currentStreak = tempStreak;
      }
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, tempStreak);
  if (currentStreak === 0 && isStreakActive) {
    currentStreak = 1;
  }

  return { currentStreak, longestStreak };
}
