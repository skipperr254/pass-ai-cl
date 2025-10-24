import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/layout/AppLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import MoodCheckModal from "@/components/quiz/MoodCheckModal";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { fetchQuizWithQuestions } from "@/services/quizService";
import {
  fetchQuizAttemptWithResponses,
  saveUserResponse,
  completeQuizAttempt,
  updateAttemptMood,
} from "@/services/attemptService";
import type { Quiz, Question, QuizAttempt, UserResponse } from "@/types";
import { toast } from "sonner";

export default function QuizTakingPage() {
  const { quizId, attemptId } = useParams<{
    quizId: string;
    attemptId: string;
  }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState<(Quiz & { questions: Question[] }) | null>(
    null
  );
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Map<string, number>>(new Map());
  const [questionStartTime, setQuestionStartTime] = useState<number>(
    Date.now()
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showMoodCheck, setShowMoodCheck] = useState(false);
  const [moodCheckTriggered, setMoodCheckTriggered] = useState(false);
  const [moodCheckQuestionNumber, setMoodCheckQuestionNumber] =
    useState<number>(0);

  // Load quiz and attempt data
  useEffect(() => {
    const loadData = async () => {
      if (!quizId || !attemptId || !user) return;

      setLoading(true);

      // Fetch quiz with questions
      const { data: quizData, error: quizError } = await fetchQuizWithQuestions(
        quizId
      );

      if (quizError || !quizData) {
        toast.error("Failed to load quiz");
        navigate("/quizzes");
        return;
      }

      setQuiz(quizData);

      // Fetch attempt with existing responses
      const { data: attemptData, error: attemptError } =
        await fetchQuizAttemptWithResponses(attemptId);

      if (attemptError || !attemptData) {
        toast.error("Failed to load quiz attempt");
        navigate(`/quiz/${quizId}`);
        return;
      }

      setAttempt(attemptData);

      // Load existing responses
      const responsesMap = new Map<string, number>();
      attemptData.responses.forEach((response: UserResponse) => {
        if (response.selected_answer_index !== null) {
          responsesMap.set(
            response.question_id,
            response.selected_answer_index
          );
        }
      });
      setResponses(responsesMap);

      setLoading(false);
    };

    loadData();
  }, [quizId, attemptId, user, navigate]);

  // Reset timer when question changes
  useEffect(() => {
    setQuestionStartTime(Date.now());
  }, [currentQuestionIndex]);

  // Handle answer selection
  const handleAnswerSelect = async (answerIndex: number) => {
    if (!quiz || !attempt || !user) return;

    const currentQuestion = quiz.questions[currentQuestionIndex];
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    // Update local state
    const newResponses = new Map(responses);
    newResponses.set(currentQuestion.id, answerIndex);
    setResponses(newResponses);

    // Save to database
    await saveUserResponse(
      attempt.id,
      currentQuestion.id,
      answerIndex,
      timeSpent,
      user.id,
      currentQuestion.correct_answer_index
    );
  };

  // Navigation functions
  const goToNextQuestion = () => {
    if (quiz && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const goToQuestion = (index: number) => {
    if (quiz && index >= 0 && index < quiz.questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  // Check if mood check should be triggered at the middle of the quiz
  useEffect(() => {
    if (!moodCheckTriggered && quiz) {
      const totalQuestions = quiz.questions.length;
      // Calculate middle point: if even, trigger at half (e.g., 10 questions -> after Q5)
      // If odd, trigger at ceil (e.g., 5 questions -> after Q3)
      const middlePoint = Math.ceil(totalQuestions / 2);

      // Trigger when reaching the middle question (0-indexed, so middlePoint - 1)
      if (currentQuestionIndex === middlePoint - 1) {
        setMoodCheckQuestionNumber(currentQuestionIndex + 1); // Store 1-indexed question number
        setShowMoodCheck(true);
        setMoodCheckTriggered(true);
      }
    }
  }, [currentQuestionIndex, moodCheckTriggered, quiz]);

  // Handle mood submission
  const handleMoodSubmit = async (mood: string) => {
    if (!attemptId || !user) return;

    try {
      await updateAttemptMood(
        attemptId,
        user.id,
        moodCheckQuestionNumber,
        mood
      );
    } catch (error) {
      console.error("Error updating mood:", error);
      // Don't show error to user, mood is optional
    }
  }; // Handle quiz submission
  const handleSubmit = async () => {
    if (!quiz || !attempt) return;

    // Check if all questions are answered
    const unansweredCount = quiz.questions.length - responses.size;
    if (unansweredCount > 0) {
      const confirmed = window.confirm(
        `You have ${unansweredCount} unanswered question${
          unansweredCount !== 1 ? "s" : ""
        }. Are you sure you want to submit?`
      );
      if (!confirmed) return;
    }

    setSubmitting(true);

    try {
      const { error } = await completeQuizAttempt(
        attempt.id,
        quiz.questions,
        responses
      );

      if (error) {
        throw error;
      }

      toast.success("Quiz submitted successfully!");
      navigate(`/quiz/${quizId}/results/${attemptId}`);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to submit quiz"
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!quiz || !attempt) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Quiz not found</CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={() => navigate("/quizzes")}>
                Back to Quizzes
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const selectedAnswer = responses.get(currentQuestion.id);
  const progressPercentage =
    ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const answeredCount = responses.size;

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress Header */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{quiz.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    Question {currentQuestionIndex + 1} of{" "}
                    {quiz.questions.length}
                  </p>
                </div>
                <Badge variant="outline">
                  {answeredCount}/{quiz.questions.length} answered
                </Badge>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <CardTitle className="text-xl flex-1">
                {currentQuestion.question_text}
              </CardTitle>
              <Badge
                variant="secondary"
                className={
                  currentQuestion.difficulty === "easy"
                    ? "bg-green-100 text-green-800"
                    : currentQuestion.difficulty === "medium"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }
              >
                {currentQuestion.difficulty}
              </Badge>
            </div>
            {currentQuestion.cognitive_type && (
              <CardDescription className="capitalize">
                {currentQuestion.cognitive_type} question
              </CardDescription>
            )}
          </CardHeader>

          <CardContent className="space-y-3">
            {/* Answer Options */}
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const optionLabel = String.fromCharCode(65 + index); // A, B, C, D

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex items-center justify-center w-6 h-6 rounded-full border-2 shrink-0 mt-0.5 ${
                        isSelected
                          ? "border-primary bg-primary text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <span className="text-sm font-medium">
                          {optionLabel}
                        </span>
                      )}
                    </div>
                    <span className="flex-1">{option}</span>
                  </div>
                </button>
              );
            })}

            {/* Source Reference */}
            {currentQuestion.source_reference && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <AlertCircle className="h-3 w-3" />
                  Source: {currentQuestion.source_reference}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            onClick={goToPreviousQuestion}
            disabled={currentQuestionIndex === 0}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentQuestionIndex === quiz.questions.length - 1 ? (
            <Button onClick={handleSubmit} disabled={submitting} size="lg">
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Quiz"
              )}
            </Button>
          ) : (
            <Button onClick={goToNextQuestion}>
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Question Navigator */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Question Navigator</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-10 gap-2">
              {quiz.questions.map((question, index) => {
                const isAnswered = responses.has(question.id);
                const isCurrent = index === currentQuestionIndex;

                return (
                  <button
                    key={question.id}
                    onClick={() => goToQuestion(index)}
                    className={`aspect-square rounded-lg border-2 font-medium text-sm transition-all ${
                      isCurrent
                        ? "border-primary bg-primary text-white"
                        : isAnswered
                        ? "border-green-200 bg-green-50 text-green-700 hover:border-green-300"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border-2 border-primary bg-primary"></div>
                <span>Current</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border-2 border-green-200 bg-green-50"></div>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border-2 border-gray-200"></div>
                <span>Unanswered</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mood Check Modal */}
      <MoodCheckModal
        isOpen={showMoodCheck}
        onClose={() => setShowMoodCheck(false)}
        onSubmit={handleMoodSubmit}
      />
    </AppLayout>
  );
}
