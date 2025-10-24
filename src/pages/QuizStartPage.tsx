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
import {
  FileQuestion,
  Clock,
  Target,
  TrendingUp,
  Play,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { fetchQuizWithQuestions } from "@/services/quizService";
import { fetchQuizAttempts, startQuizAttempt } from "@/services/attemptService";
import type { Quiz, Question, QuizAttempt } from "@/types";
import { toast } from "sonner";

export default function QuizStartPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState<(Quiz & { questions: Question[] }) | null>(
    null
  );
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  // Load quiz data
  useEffect(() => {
    const loadQuizData = async () => {
      if (!quizId || !user) return;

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

      // Fetch previous attempts
      const { data: attemptsData } = await fetchQuizAttempts(quizId, user.id);
      setAttempts(attemptsData || []);

      setLoading(false);
    };

    loadQuizData();
  }, [quizId, user, navigate]);

  // Handle start quiz
  const handleStartQuiz = async () => {
    if (!quiz || !user) return;

    setStarting(true);

    try {
      const { data: attempt, error } = await startQuizAttempt(
        quiz.id,
        user.id,
        quiz.questions.length
      );

      if (error || !attempt) {
        throw error || new Error("Failed to start quiz");
      }

      // Navigate to quiz taking page
      navigate(`/quiz/${quiz.id}/take/${attempt.id}`);
    } catch (error) {
      console.error("Error starting quiz:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to start quiz"
      );
      setStarting(false);
    }
  };

  // Get difficulty color
  const getDifficultyColor = () => {
    if (!quiz) return "bg-gray-100 text-gray-800";
    switch (quiz.difficulty) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Calculate best score
  const getBestScore = () => {
    const completedAttempts = attempts.filter(
      (a) => a.completed_at && a.score !== null
    );
    if (completedAttempts.length === 0) return null;
    return Math.max(...completedAttempts.map((a) => (a.score || 0) * 100));
  };

  const bestScore = getBestScore();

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

  if (!quiz) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Quiz not found</CardTitle>
              <CardDescription>
                The quiz you're looking for doesn't exist.
              </CardDescription>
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

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/quizzes")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Quizzes
        </Button>

        {/* Quiz Overview */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{quiz.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant="secondary"
                    className={`text-sm ${getDifficultyColor()}`}
                  >
                    {quiz.difficulty.charAt(0).toUpperCase() +
                      quiz.difficulty.slice(1)}
                  </Badge>
                  <span className="text-sm flex items-center gap-1">
                    <FileQuestion className="h-4 w-4" />
                    {quiz.total_questions} questions
                  </span>
                  <span className="text-sm flex items-center gap-1">
                    <Clock className="h-4 w-4" />~{quiz.total_questions * 5} min
                  </span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Cognitive Mix */}
            {quiz.cognitive_mix && (
              <div>
                <h4 className="text-sm font-medium mb-2">Question Types:</h4>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline">
                    Recall: {quiz.cognitive_mix.recall}%
                  </Badge>
                  <Badge variant="outline">
                    Understanding: {quiz.cognitive_mix.understanding}%
                  </Badge>
                  <Badge variant="outline">
                    Application: {quiz.cognitive_mix.application}%
                  </Badge>
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Attempts</p>
                  <p className="text-2xl font-bold">
                    {attempts.filter((a) => a.completed_at).length}
                  </p>
                </div>
              </div>
              {bestScore !== null && (
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Best Score</p>
                    <p className="text-2xl font-bold text-green-600">
                      {bestScore.toFixed(0)}%
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>
                  This quiz contains {quiz.total_questions} multiple-choice
                  questions
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>You can navigate between questions freely</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Your answers are saved automatically</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>
                  You may be asked about your mood during the quiz (optional)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Take your time and read each question carefully</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>
                  Submit when you're done to see your results and explanations
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Start Button */}
        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleStartQuiz}
            disabled={starting}
            className="px-8"
          >
            {starting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                <Play className="mr-2 h-5 w-5" />
                Start Quiz
              </>
            )}
          </Button>
        </div>

        {/* Previous Attempts */}
        {attempts.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Previous Attempts</CardTitle>
              <CardDescription>
                You've attempted this quiz {attempts.length} time
                {attempts.length !== 1 ? "s" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {attempts
                  .filter((a) => a.completed_at)
                  .slice(0, 5)
                  .map((attempt, index) => (
                    <div
                      key={attempt.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          #{attempts.length - index}
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            Score: {((attempt.score || 0) * 100).toFixed(0)}%
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(
                              attempt.completed_at!
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          navigate(`/quiz/${quizId}/results/${attempt.id}`)
                        }
                      >
                        View Results
                      </Button>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
