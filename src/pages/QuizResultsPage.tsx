import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import {
  Trophy,
  Clock,
  Target,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  FileText,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { fetchQuizAttemptWithResponses } from "@/services/attemptService";
import { fetchQuizWithQuestions } from "@/services/quizService";
import {
  calculateGrowthPoints,
  awardGrowthPoints,
} from "@/services/gardenService";
import { supabase } from "@/lib/supabase";
import type { Quiz, Question, QuizAttempt, UserResponse } from "@/types";
import { toast } from "sonner";

export default function QuizResultsPage() {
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
  const [responses, setResponses] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [growthPointsEarned, setGrowthPointsEarned] = useState<number | null>(
    null
  );
  const [pointsAwarded, setPointsAwarded] = useState(false);

  // Award growth points to garden
  const awardGrowthPointsForQuiz = useCallback(
    async (
      quizData: Quiz & { questions: Question[] },
      attemptData: QuizAttempt
    ) => {
      if (!user) return;

      try {
        // Check if mood check was completed
        const { data: moodChecks } = await supabase
          .from("mood_checks")
          .select("id")
          .eq("attempt_id", attemptData.id)
          .limit(1);

        const hasMoodCheck = (moodChecks?.length || 0) > 0;

        // Calculate growth points
        const correctCount = attemptData.correct_count || 0;
        const totalQuestions = quizData.questions.length;
        const isPerfectScore = correctCount === totalQuestions;

        const points = calculateGrowthPoints(
          correctCount,
          totalQuestions,
          hasMoodCheck,
          isPerfectScore
        );

        setGrowthPointsEarned(points);

        // Award points to garden
        if (points > 0) {
          const { error } = await awardGrowthPoints(
            quizData.subject_id,
            user.id,
            points
          );

          if (error) {
            console.error("Error awarding growth points:", error);
          } else {
            setPointsAwarded(true);
          }
        }
      } catch (error) {
        console.error("Error in growth points calculation:", error);
      }
    },
    [user]
  );

  // Load quiz and attempt data
  useEffect(() => {
    const loadData = async () => {
      if (!quizId || !attemptId || !user) return;

      setLoading(true);

      try {
        // Fetch quiz with questions
        const { data: quizData, error: quizError } =
          await fetchQuizWithQuestions(quizId);

        if (quizError || !quizData) {
          toast.error("Failed to load quiz");
          navigate("/quizzes");
          return;
        }

        setQuiz(quizData);

        // Fetch attempt with responses
        const { data: attemptData, error: attemptError } =
          await fetchQuizAttemptWithResponses(attemptId);

        if (attemptError || !attemptData) {
          toast.error("Failed to load quiz results");
          navigate(`/quiz/${quizId}`);
          return;
        }

        setAttempt(attemptData);
        setResponses(attemptData.responses || []);

        // Award growth points if not already awarded
        if (
          quizData &&
          attemptData &&
          user &&
          attemptData.status === "completed" &&
          !pointsAwarded
        ) {
          await awardGrowthPointsForQuiz(quizData, attemptData);
        }
      } catch (error) {
        console.error("Error loading quiz results:", error);
        toast.error("Failed to load quiz results");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [
    quizId,
    attemptId,
    user,
    navigate,
    pointsAwarded,
    awardGrowthPointsForQuiz,
  ]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading results...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!quiz || !attempt) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Quiz results not found.</p>
          <Button onClick={() => navigate("/quizzes")} className="mt-4">
            Back to Quizzes
          </Button>
        </div>
      </AppLayout>
    );
  }

  // Calculate stats
  const totalQuestions = quiz.questions.length;
  const scorePercentage = ((attempt.correct_count || 0) / totalQuestions) * 100;
  const correctCount = attempt.correct_count || 0;
  const incorrectCount = totalQuestions - correctCount;
  const timeTakenMinutes = attempt.time_taken_seconds
    ? Math.floor(attempt.time_taken_seconds / 60)
    : 0;
  const timeTakenSeconds = attempt.time_taken_seconds
    ? attempt.time_taken_seconds % 60
    : 0;

  // Get score color and label
  const getScoreColor = () => {
    if (scorePercentage >= 85) return "text-emerald-600";
    if (scorePercentage >= 70) return "text-green-600";
    if (scorePercentage >= 50) return "text-yellow-600";
    if (scorePercentage >= 30) return "text-orange-600";
    return "text-red-600";
  };

  const getScoreLabel = () => {
    if (scorePercentage >= 85) return "Excellent!";
    if (scorePercentage >= 70) return "Great Job!";
    if (scorePercentage >= 50) return "Good Effort!";
    if (scorePercentage >= 30) return "Keep Practicing!";
    return "Keep Learning!";
  };

  // Get response for a question
  const getResponseForQuestion = (questionId: string) => {
    return responses.find((r) => r.question_id === questionId);
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/quizzes")}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Quizzes
          </Button>
          <h1 className="text-3xl font-bold mb-2">Quiz Results</h1>
          <p className="text-muted-foreground">{quiz.title}</p>
        </div>

        {/* Score Summary Card */}
        <Card className="mb-6 border-2">
          <CardHeader className="text-center pb-4">
            <div className={`text-6xl font-bold mb-2 ${getScoreColor()}`}>
              {scorePercentage.toFixed(0)}%
            </div>
            <CardTitle className="text-2xl">{getScoreLabel()}</CardTitle>
            <CardDescription>
              You got {correctCount} out of {totalQuestions} questions correct
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-lg bg-green-50">
                <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">
                  {correctCount}
                </div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-red-50">
                <XCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-red-600">
                  {incorrectCount}
                </div>
                <div className="text-sm text-muted-foreground">Incorrect</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-blue-50">
                <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">
                  {timeTakenMinutes}:
                  {timeTakenSeconds.toString().padStart(2, "0")}
                </div>
                <div className="text-sm text-muted-foreground">Time Taken</div>
              </div>
            </div>

            {/* Growth Points Earned */}
            {growthPointsEarned !== null && (
              <div className="mt-4 p-4 rounded-lg bg-purple-50 text-center border-2 border-purple-200">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="h-6 w-6 text-purple-600" />
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="font-bold text-2xl text-purple-900">
                  +{growthPointsEarned} Growth Points!
                </div>
                <div className="text-sm text-purple-700 mt-2">
                  Your study garden is growing stronger 🌱
                </div>
                {pointsAwarded && (
                  <div className="text-xs text-purple-600 mt-1">
                    Points awarded to your subject garden
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Question Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold mb-4">Question Review</h2>

          {quiz.questions.map((question, index) => {
            const response = getResponseForQuestion(question.id);
            const isCorrect =
              response &&
              response.selected_answer_index === question.correct_answer_index;
            const userAnswer = response?.selected_answer_index;
            const correctAnswer = question.correct_answer_index;

            return (
              <Card
                key={question.id}
                className={`border-l-4 ${
                  isCorrect ? "border-l-green-500" : "border-l-red-500"
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">
                          Question {index + 1}
                        </span>
                        <Badge
                          variant="secondary"
                          className={
                            question.difficulty === "easy"
                              ? "bg-green-100 text-green-800"
                              : question.difficulty === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }
                        >
                          {question.difficulty}
                        </Badge>
                        <Badge variant="outline">
                          {question.cognitive_type}
                        </Badge>
                      </div>
                      <CardTitle className="text-base">
                        {question.question_text}
                      </CardTitle>
                    </div>
                    {isCorrect ? (
                      <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600 shrink-0" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Answer Options */}
                  <div className="space-y-2 mb-4">
                    {question.options.map((option, optionIndex) => {
                      const isUserAnswer = userAnswer === optionIndex;
                      const isCorrectAnswer = correctAnswer === optionIndex;

                      return (
                        <div
                          key={optionIndex}
                          className={`p-3 rounded-lg border-2 ${
                            isCorrectAnswer
                              ? "border-green-500 bg-green-50"
                              : isUserAnswer
                              ? "border-red-500 bg-red-50"
                              : "border-gray-200"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="font-semibold shrink-0">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>
                            <span className="flex-1">{option}</span>
                            {isCorrectAnswer && (
                              <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                            )}
                            {isUserAnswer && !isCorrectAnswer && (
                              <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {question.explanation && (
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <div className="flex items-start gap-2 mb-2">
                        <Lightbulb className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                        <span className="font-semibold text-blue-900">
                          Explanation
                        </span>
                      </div>
                      <p className="text-sm text-blue-800">
                        {question.explanation}
                      </p>
                    </div>
                  )}

                  {/* Source Reference */}
                  {question.source_reference && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span>Source: {question.source_reference}</span>
                    </div>
                  )}

                  {/* Time Spent */}
                  {response?.time_taken_seconds && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      Time spent: {response.time_taken_seconds}s
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8 mb-8">
          <Button onClick={() => navigate(`/quiz/${quizId}`)} variant="outline">
            <Target className="mr-2 h-4 w-4" />
            Try Again
          </Button>
          <Button onClick={() => navigate("/quizzes")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Quizzes
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
