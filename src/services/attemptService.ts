import { supabase } from "@/lib/supabase";
import type { QuizAttempt, UserResponse, Question } from "@/types";

/**
 * Start a new quiz attempt
 */
export async function startQuizAttempt(
  quizId: string,
  userId: string,
  totalQuestions: number
): Promise<{ data: QuizAttempt | null; error: Error | null }> {
  try {
    const attemptData = {
      quiz_id: quizId,
      user_id: userId,
      total_questions: totalQuestions,
      status: "in_progress" as const,
      started_at: new Date().toISOString(),
      completed_at: null,
      score: null,
      correct_count: null,
      time_taken_seconds: null,
      mood_state: null,
    };

    const { data, error } = await supabase
      .from("quiz_attempts")
      .insert(attemptData)
      .select()
      .single();

    if (error) {
      return {
        data: null,
        error: new Error(`Failed to start quiz attempt: ${error.message}`),
      };
    }

    return { data: data as QuizAttempt, error: null };
  } catch (error) {
    console.error("Error starting quiz attempt:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to start quiz attempt"),
    };
  }
}

/**
 * Save a user's response to a question
 */
export async function saveUserResponse(
  attemptId: string,
  questionId: string,
  selectedAnswerIndex: number,
  timeSpentSeconds: number,
  userId: string,
  correctAnswerIndex: number
): Promise<{ error: Error | null }> {
  try {
    const isCorrect = selectedAnswerIndex === correctAnswerIndex;

    const responseData = {
      attempt_id: attemptId,
      question_id: questionId,
      user_id: userId,
      selected_answer_index: selectedAnswerIndex,
      is_correct: isCorrect,
      time_taken_seconds: timeSpentSeconds,
    };

    // Check if response already exists
    const { data: existing, error: fetchError } = await supabase
      .from("user_responses")
      .select("id")
      .eq("attempt_id", attemptId)
      .eq("question_id", questionId)
      .maybeSingle(); // Use maybeSingle() instead of single() to handle 0 or 1 rows

    // Ignore PGRST116 error (no rows found)
    if (fetchError && fetchError.code !== "PGRST116") {
      return { error: new Error(fetchError.message) };
    }

    if (existing) {
      // Update existing response
      const { error } = await supabase
        .from("user_responses")
        .update(responseData)
        .eq("id", existing.id);

      if (error) {
        return { error: new Error(error.message) };
      }
    } else {
      // Insert new response
      const { error } = await supabase
        .from("user_responses")
        .insert(responseData);

      if (error) {
        return { error: new Error(error.message) };
      }
    }

    return { error: null };
  } catch (error) {
    console.error("Error saving user response:", error);
    return {
      error:
        error instanceof Error ? error : new Error("Failed to save response"),
    };
  }
}

/**
 * Complete a quiz attempt and calculate score
 */
export async function completeQuizAttempt(
  attemptId: string,
  questions: Question[],
  responses: Map<string, number>
): Promise<{ data: QuizAttempt | null; error: Error | null }> {
  try {
    // Calculate score
    let correctCount = 0;
    questions.forEach((question) => {
      const userAnswer = responses.get(question.id);
      if (userAnswer === question.correct_answer_index) {
        correctCount++;
      }
    });

    const score = questions.length > 0 ? correctCount / questions.length : 0;

    // Get start time to calculate duration
    const { data: attempt } = await supabase
      .from("quiz_attempts")
      .select("started_at")
      .eq("id", attemptId)
      .single();

    const timeTaken = attempt?.started_at
      ? Math.floor((Date.now() - new Date(attempt.started_at).getTime()) / 1000)
      : 0;

    // Update attempt with completion data
    const { data, error } = await supabase
      .from("quiz_attempts")
      .update({
        status: "completed" as const,
        completed_at: new Date().toISOString(),
        score,
        correct_count: correctCount,
        time_taken_seconds: timeTaken,
      })
      .eq("id", attemptId)
      .select()
      .single();

    if (error) {
      return {
        data: null,
        error: new Error(`Failed to complete quiz: ${error.message}`),
      };
    }

    return { data: data as QuizAttempt, error: null };
  } catch (error) {
    console.error("Error completing quiz attempt:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to complete quiz attempt"),
    };
  }
}

/**
 * Update mood state for an attempt
 */
export async function updateAttemptMood(
  attemptId: string,
  userId: string,
  questionNumber: number,
  moodState: string
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from("mood_checks").insert({
      attempt_id: attemptId,
      user_id: userId,
      question_number: questionNumber,
      mood: moodState,
    });

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    console.error("Error updating mood:", error);
    return {
      error:
        error instanceof Error ? error : new Error("Failed to update mood"),
    };
  }
}

/**
 * Get quiz attempt with responses
 */
export async function fetchQuizAttemptWithResponses(
  attemptId: string
): Promise<{
  data: (QuizAttempt & { responses: UserResponse[] }) | null;
  error: Error | null;
}> {
  try {
    // Fetch attempt
    const { data: attempt, error: attemptError } = await supabase
      .from("quiz_attempts")
      .select("*")
      .eq("id", attemptId)
      .single();

    if (attemptError || !attempt) {
      return {
        data: null,
        error: new Error("Quiz attempt not found"),
      };
    }

    // Fetch responses
    const { data: responses, error: responsesError } = await supabase
      .from("user_responses")
      .select("*")
      .eq("attempt_id", attemptId);

    if (responsesError) {
      return {
        data: null,
        error: new Error("Failed to fetch responses"),
      };
    }

    return {
      data: {
        ...(attempt as QuizAttempt),
        responses: (responses || []) as UserResponse[],
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching quiz attempt:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to fetch quiz attempt"),
    };
  }
}

/**
 * Fetch all attempts for a quiz
 */
export async function fetchQuizAttempts(
  quizId: string,
  userId: string
): Promise<{ data: QuizAttempt[] | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("*")
      .eq("quiz_id", quizId)
      .eq("user_id", userId)
      .order("started_at", { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as QuizAttempt[], error: null };
  } catch (error) {
    console.error("Error fetching quiz attempts:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to fetch quiz attempts"),
    };
  }
}
