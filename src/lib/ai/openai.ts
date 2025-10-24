import OpenAI from "openai";
import type { GeneratedQuestion, QuizGenerationConfig } from "@/types";

// Initialize OpenAI client
const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("Missing OpenAI API key. Please check your .env file.");
}

const openai = new OpenAI({
  apiKey,
  dangerouslyAllowBrowser: true, // Note: For production, use a backend proxy
});

// Rate limiting configuration
const RATE_LIMIT = {
  MAX_REQUESTS_PER_MINUTE: 20,
  requests: [] as number[],
};

// Retry configuration
const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  INITIAL_DELAY: 1000, // 1 second
  MAX_DELAY: 10000, // 10 seconds
};

/**
 * Rate limiting helper
 */
async function checkRateLimit(): Promise<void> {
  const now = Date.now();
  const oneMinuteAgo = now - 60000;

  // Remove requests older than 1 minute
  RATE_LIMIT.requests = RATE_LIMIT.requests.filter(
    (time) => time > oneMinuteAgo
  );

  // Check if we've exceeded the rate limit
  if (RATE_LIMIT.requests.length >= RATE_LIMIT.MAX_REQUESTS_PER_MINUTE) {
    const oldestRequest = RATE_LIMIT.requests[0];
    const waitTime = 60000 - (now - oldestRequest);
    throw new Error(
      `Rate limit exceeded. Please wait ${Math.ceil(waitTime / 1000)} seconds.`
    );
  }

  // Record this request
  RATE_LIMIT.requests.push(now);
}

/**
 * Retry helper with exponential backoff
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  attempt = 0
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (attempt >= RETRY_CONFIG.MAX_RETRIES) {
      throw error;
    }

    // Check if it's a retryable error
    const errorMessage = error instanceof Error ? error.message : String(error);
    const isRetryable =
      errorMessage.includes("rate_limit") ||
      errorMessage.includes("timeout") ||
      errorMessage.includes("network") ||
      errorMessage.includes("503") ||
      errorMessage.includes("429");

    if (!isRetryable) {
      throw error;
    }

    // Calculate delay with exponential backoff
    const delay = Math.min(
      RETRY_CONFIG.INITIAL_DELAY * Math.pow(2, attempt),
      RETRY_CONFIG.MAX_DELAY
    );

    console.log(
      `Retry attempt ${attempt + 1}/${
        RETRY_CONFIG.MAX_RETRIES
      } after ${delay}ms`
    );

    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryWithBackoff(fn, attempt + 1);
  }
}

/**
 * Generate quiz questions using OpenAI GPT-4
 */
export async function generateQuizQuestions(
  config: QuizGenerationConfig,
  materialTexts: string[]
): Promise<GeneratedQuestion[]> {
  await checkRateLimit();

  const systemPrompt = buildSystemPrompt(config);
  const userPrompt = buildUserPrompt(config, materialTexts);

  return retryWithBackoff(async () => {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      const parsed = JSON.parse(content);

      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error("Invalid response format: missing questions array");
      }

      return validateAndFormatQuestions(parsed.questions, config);
    } catch (error) {
      console.error("Error generating quiz questions:", error);

      if (error instanceof Error) {
        // Provide more specific error messages
        if (error.message.includes("quota")) {
          throw new Error(
            "API quota exceeded. Please check your OpenAI account."
          );
        }
        if (error.message.includes("invalid_api_key")) {
          throw new Error(
            "Invalid OpenAI API key. Please check your configuration."
          );
        }
        throw error;
      }

      throw new Error("Failed to generate quiz questions. Please try again.");
    }
  });
}

/**
 * Analyze study material and extract topics
 */
export async function analyzeMaterial(text: string): Promise<{
  topics: string[];
  summary: string;
  difficulty: "easy" | "medium" | "hard";
}> {
  await checkRateLimit();

  return retryWithBackoff(async () => {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          {
            role: "system",
            content:
              "You are an educational content analyzer. Extract key topics, provide a brief summary, and assess the difficulty level of the material.",
          },
          {
            role: "user",
            content: `Analyze this educational material and return a JSON object with:
1. topics: An array of key topics covered (5-10 topics)
2. summary: A brief summary (2-3 sentences)
3. difficulty: Overall difficulty level (easy/medium/hard)

Material:
${text.slice(0, 3000)}`, // Limit text to avoid token limits
          },
        ],
        temperature: 0.5,
        max_tokens: 1000,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      return JSON.parse(content);
    } catch (error) {
      console.error("Error analyzing material:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Failed to analyze material");
    }
  });
}

/**
 * Generate personalized study plan
 */
export async function generateStudyPlan(params: {
  subjectTitle: string;
  currentMastery: number;
  targetMastery: number;
  examDate: string | null;
  weakTopics: string[];
  teacherNotes?: string;
}): Promise<{
  focusAreas: Array<{ topic: string; priority: string; actions: string[] }>;
  weeklySchedule: Array<{
    date: string;
    tasks: Array<{ title: string; duration: number }>;
  }>;
  motivation: string;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content:
            "You are an expert educational planner. Create personalized study plans that are realistic, achievable, and motivating.",
        },
        {
          role: "user",
          content: `Create a study plan with the following details:
- Subject: ${params.subjectTitle}
- Current Mastery: ${params.currentMastery}%
- Target Mastery: ${params.targetMastery}%
- Exam Date: ${params.examDate || "Not specified"}
- Weak Topics: ${params.weakTopics.join(", ")}
${params.teacherNotes ? `- Teacher's Notes: ${params.teacherNotes}` : ""}

Return a JSON object with:
1. focusAreas: Array of {topic, priority (high/medium/low), actions: [action1, action2]}
2. weeklySchedule: 7-day schedule with {date, tasks: [{title, duration in minutes}]}
3. motivation: A brief motivational message`,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    return JSON.parse(content);
  } catch (error) {
    console.error("Error generating study plan:", error);
    throw new Error("Failed to generate study plan");
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

function buildSystemPrompt(config: QuizGenerationConfig): string {
  return `You are an expert educational assessment creator. Generate high-quality quiz questions based on the provided study materials.

Guidelines:
- Create ${config.num_questions} multiple-choice questions
- Difficulty: ${config.difficulty}
- Cognitive distribution: ${config.cognitive_mix.recall}% recall, ${
    config.cognitive_mix.understanding
  }% understanding, ${config.cognitive_mix.application}% application
- Each question must have exactly 4 options (A, B, C, D)
- Provide clear explanations for correct answers
- Reference the source material where applicable
${config.teacher_notes ? `- Teacher's emphasis: ${config.teacher_notes}` : ""}

Return a JSON object with this structure:
{
  "questions": [
    {
      "question_text": "Question here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer_index": 0,
      "explanation": "Explanation here",
      "source_reference": "Chapter/Section reference",
      "difficulty": "easy|medium|hard",
      "cognitive_type": "recall|understanding|application"
    }
  ]
}`;
}

function buildUserPrompt(
  config: QuizGenerationConfig,
  materialTexts: string[]
): string {
  const combinedText = materialTexts.join("\n\n---\n\n");
  const truncatedText = combinedText.slice(0, 10000); // Limit to avoid token limits

  return `Generate ${config.num_questions} quiz questions from this study material:

${truncatedText}

Ensure the questions align with the specified difficulty (${config.difficulty}) and cognitive distribution.`;
}

function validateAndFormatQuestions(
  questions: unknown[],
  config: QuizGenerationConfig
): GeneratedQuestion[] {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Invalid questions format");
  }

  return questions.slice(0, config.num_questions).map((q, index) => {
    // Type guard for question object
    if (typeof q !== "object" || q === null) {
      throw new Error(`Invalid question format at index ${index}`);
    }

    const question = q as Record<string, unknown>;

    // Validate required fields
    if (
      typeof question.question_text !== "string" ||
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      typeof question.correct_answer_index !== "number" ||
      typeof question.explanation !== "string"
    ) {
      throw new Error(`Invalid question format at index ${index}`);
    }

    return {
      question_text: question.question_text,
      options: question.options as string[],
      correct_answer_index: question.correct_answer_index,
      explanation: question.explanation,
      source_reference: (question.source_reference as string) || null,
      difficulty:
        (question.difficulty as "easy" | "medium" | "hard") ||
        config.difficulty,
      cognitive_type:
        (question.cognitive_type as
          | "recall"
          | "understanding"
          | "application") || "understanding",
    };
  });
}
