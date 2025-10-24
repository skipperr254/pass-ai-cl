import { supabase } from "@/lib/supabase";
import { generateQuizQuestions } from "@/lib/ai/openai";
import type { Quiz, Question, Material, QuizGenerationConfig } from "@/types";

/**
 * Generate a quiz from materials using AI
 */
export async function generateQuiz(params: {
  subjectId: string;
  userId: string;
  materialIds: string[];
  config: QuizGenerationConfig;
  title?: string;
}): Promise<{ data: Quiz | null; error: Error | null }> {
  try {
    // 1. Fetch the materials
    const { data: materials, error: fetchError } = await supabase
      .from("materials")
      .select("*")
      .in("id", params.materialIds);

    if (fetchError || !materials || materials.length === 0) {
      return {
        data: null,
        error: new Error("Failed to fetch materials for quiz generation"),
      };
    }

    // 2. Extract text from materials
    const materialTexts = materials.map((m) => m.extracted_text || "");
    const hasEnoughText = materialTexts.some((text) => text.length > 50);

    if (!hasEnoughText) {
      return {
        data: null,
        error: new Error(
          "Insufficient text content in materials. Please upload materials with more content."
        ),
      };
    }

    // 3. Generate questions using AI
    const generatedQuestions = await generateQuizQuestions(
      params.config,
      materialTexts
    );

    if (generatedQuestions.length === 0) {
      return {
        data: null,
        error: new Error("No questions were generated. Please try again."),
      };
    }

    // 4. Create quiz record
    const quizData = {
      subject_id: params.subjectId,
      user_id: params.userId,
      title: params.title || generateQuizTitle(materials, params.config),
      description: null,
      material_ids: params.materialIds,
      total_questions: generatedQuestions.length,
      difficulty: params.config.difficulty,
      cognitive_mix: params.config.cognitive_mix,
    };

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert(quizData)
      .select()
      .single();

    if (quizError || !quiz) {
      return {
        data: null,
        error: new Error(`Failed to create quiz: ${quizError?.message}`),
      };
    }

    // 5. Create question records
    const questionsData = generatedQuestions.map((q, index) => ({
      quiz_id: quiz.id,
      source_material_id: params.materialIds[0], // Link to first material for now
      question_text: q.question_text,
      options: q.options,
      correct_answer_index: q.correct_answer_index,
      explanation: q.explanation,
      source_reference: q.source_reference,
      difficulty: q.difficulty,
      cognitive_type: q.cognitive_type,
      order_index: index,
    }));

    const { error: questionsError } = await supabase
      .from("questions")
      .insert(questionsData);

    if (questionsError) {
      // Clean up quiz if questions failed to insert
      await supabase.from("quizzes").delete().eq("id", quiz.id);
      return {
        data: null,
        error: new Error(
          `Failed to create questions: ${questionsError.message}`
        ),
      };
    }

    return { data: quiz as Quiz, error: null };
  } catch (error) {
    console.error("Error generating quiz:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to generate quiz"),
    };
  }
}

/**
 * Fetch all quizzes for a user, optionally filtered by subject
 */
export async function fetchQuizzes(
  userId: string,
  subjectId?: string
): Promise<{ data: Quiz[] | null; error: Error | null }> {
  try {
    let query = supabase
      .from("quizzes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (subjectId) {
      query = query.eq("subject_id", subjectId);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as Quiz[], error: null };
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to fetch quizzes"),
    };
  }
}

/**
 * Fetch a single quiz with its questions
 */
export async function fetchQuizWithQuestions(quizId: string): Promise<{
  data: (Quiz & { questions: Question[] }) | null;
  error: Error | null;
}> {
  try {
    // Fetch quiz
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("*")
      .eq("id", quizId)
      .single();

    if (quizError || !quiz) {
      return {
        data: null,
        error: new Error("Quiz not found"),
      };
    }

    // Fetch questions
    const { data: questions, error: questionsError } = await supabase
      .from("questions")
      .select("*")
      .eq("quiz_id", quizId)
      .order("order_index", { ascending: true });

    if (questionsError) {
      return {
        data: null,
        error: new Error("Failed to fetch quiz questions"),
      };
    }

    return {
      data: {
        ...(quiz as Quiz),
        questions: (questions || []) as Question[],
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching quiz with questions:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to fetch quiz with questions"),
    };
  }
}

/**
 * Delete a quiz and its associated questions
 */
export async function deleteQuiz(
  quizId: string
): Promise<{ error: Error | null }> {
  try {
    // Supabase will cascade delete questions due to foreign key
    const { error } = await supabase.from("quizzes").delete().eq("id", quizId);

    if (error) {
      return {
        error: new Error(`Failed to delete quiz: ${error.message}`),
      };
    }

    return { error: null };
  } catch (error) {
    console.error("Error deleting quiz:", error);
    return {
      error:
        error instanceof Error ? error : new Error("Failed to delete quiz"),
    };
  }
}

/**
 * Update quiz metadata
 */
export async function updateQuiz(
  quizId: string,
  updates: { title?: string }
): Promise<{ data: Quiz | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("quizzes")
      .update(updates)
      .eq("id", quizId)
      .select()
      .single();

    if (error) {
      return {
        data: null,
        error: new Error(`Failed to update quiz: ${error.message}`),
      };
    }

    return { data: data as Quiz, error: null };
  } catch (error) {
    console.error("Error updating quiz:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to update quiz"),
    };
  }
}

/**
 * Fetch quiz statistics for a subject
 */
export async function fetchQuizStats(
  userId: string,
  subjectId: string
): Promise<{
  data: {
    totalQuizzes: number;
    totalAttempts: number;
    averageScore: number;
    lastAttemptDate: string | null;
  } | null;
  error: Error | null;
}> {
  try {
    // Fetch all quizzes for subject
    const { data: quizzes, error: quizzesError } = await supabase
      .from("quizzes")
      .select("id")
      .eq("user_id", userId)
      .eq("subject_id", subjectId);

    if (quizzesError) {
      return { data: null, error: new Error(quizzesError.message) };
    }

    const quizIds = (quizzes || []).map((q) => q.id);

    if (quizIds.length === 0) {
      return {
        data: {
          totalQuizzes: 0,
          totalAttempts: 0,
          averageScore: 0,
          lastAttemptDate: null,
        },
        error: null,
      };
    }

    // Fetch attempts
    const { data: attempts, error: attemptsError } = await supabase
      .from("quiz_attempts")
      .select("score, completed_at")
      .in("quiz_id", quizIds)
      .eq("user_id", userId)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false });

    if (attemptsError) {
      return { data: null, error: new Error(attemptsError.message) };
    }

    const completedAttempts = attempts || [];
    const averageScore =
      completedAttempts.length > 0
        ? completedAttempts.reduce((sum, a) => sum + (a.score || 0), 0) /
          completedAttempts.length
        : 0;

    return {
      data: {
        totalQuizzes: quizzes.length,
        totalAttempts: completedAttempts.length,
        averageScore: Math.round(averageScore * 100) / 100,
        lastAttemptDate: completedAttempts[0]?.completed_at || null,
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching quiz stats:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to fetch quiz stats"),
    };
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Generate a quiz title from materials and config
 */
function generateQuizTitle(
  materials: Material[],
  config: QuizGenerationConfig
): string {
  const materialTitles = materials.map((m) => m.title).slice(0, 2);
  const titleBase =
    materialTitles.length === 1
      ? materialTitles[0]
      : `${materialTitles[0]} & ${materialTitles.length - 1} more`;

  const difficultyLabel =
    config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1);

  return `${difficultyLabel} Quiz - ${titleBase}`;
}
