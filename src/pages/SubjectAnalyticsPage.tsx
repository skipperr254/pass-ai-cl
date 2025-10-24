import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getSubjectAnalytics,
  getPerformanceTrends,
  getMoodPerformanceCorrelation,
  getQuizAttemptHistory,
  type SubjectAnalytics,
  type PerformanceTrend,
  type MoodPerformance,
  type QuizAttemptDetails,
} from "@/services/analyticsService";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  Trophy,
  Target,
  Clock,
  ArrowLeft,
  BarChart3,
  Brain,
} from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function SubjectAnalyticsPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<SubjectAnalytics | null>(null);
  const [trends, setTrends] = useState<PerformanceTrend[]>([]);
  const [moodPerformance, setMoodPerformance] = useState<MoodPerformance[]>([]);
  const [attemptHistory, setAttemptHistory] = useState<QuizAttemptDetails[]>(
    []
  );

  useEffect(() => {
    const loadAnalytics = async () => {
      if (!user || !subjectId) return;

      setLoading(true);

      try {
        // Load all analytics data in parallel
        const [analyticsRes, trendsRes, moodRes, historyRes] =
          await Promise.all([
            getSubjectAnalytics(user.id, subjectId),
            getPerformanceTrends(user.id, subjectId, 20),
            getMoodPerformanceCorrelation(user.id, subjectId),
            getQuizAttemptHistory(user.id, subjectId, 20),
          ]);

        if (analyticsRes.error) {
          toast.error("Failed to load analytics");
          return;
        }

        setAnalytics(analyticsRes.data);
        setTrends(trendsRes.data || []);
        setMoodPerformance(moodRes.data || []);
        setAttemptHistory(historyRes.data || []);
      } catch (error) {
        console.error("Error loading analytics:", error);
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [user, subjectId]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!analytics) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Analytics not available for this subject.
              </p>
              <Button
                variant="outline"
                onClick={() => navigate("/subjects")}
                className="mt-4"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Subjects
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const getTrendIcon = () => {
    switch (analytics.recentTrend) {
      case "improving":
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case "declining":
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      case "stable":
        return <Minus className="h-5 w-5 text-yellow-600" />;
      default:
        return <BarChart3 className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getTrendBadgeVariant = () => {
    switch (analytics.recentTrend) {
      case "improving":
        return "default";
      case "declining":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getMasteryColor = () => {
    switch (analytics.masteryLevel) {
      case "expert":
        return "text-purple-600 bg-purple-50 border-purple-200";
      case "advanced":
        return "text-blue-600 bg-blue-50 border-blue-200";
      case "intermediate":
        return "text-green-600 bg-green-50 border-green-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getMoodEmoji = (mood: string) => {
    const moodEmojis: Record<string, string> = {
      needs_watering: "💧",
      sun_basking: "☀️",
      needs_shade: "🌥️",
      growing_strong: "🌱",
    };
    return moodEmojis[mood] || "❓";
  };

  const maxScore = Math.max(...trends.map((t) => t.score), 100);
  const chartHeight = 200;

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate(`/subjects/${subjectId}`)}
              className="mb-2"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Subject
            </Button>
            <h1 className="text-3xl font-bold">{analytics.subjectTitle}</h1>
            <p className="text-muted-foreground mt-1">
              Performance Analytics & Insights
            </p>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {analytics.averageScore}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Best: {analytics.bestScore}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Target className="h-4 w-4" />
                Total Attempts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {analytics.totalAttempts}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {analytics.totalQuizzes} quizzes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                {getTrendIcon()}
                Recent Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={getTrendBadgeVariant()} className="text-sm">
                {analytics.recentTrend.replace("_", " ").toUpperCase()}
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">
                Based on last 5-10 attempts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Mastery Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge
                className={`text-sm border-2 ${getMasteryColor()}`}
                variant="outline"
              >
                {analytics.masteryLevel.toUpperCase()}
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">
                {analytics.lastActivityDate
                  ? `Active ${formatDistanceToNow(
                      new Date(analytics.lastActivityDate)
                    )} ago`
                  : "No recent activity"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Performance Trend Chart */}
        {trends.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Performance Over Time</CardTitle>
              <p className="text-sm text-muted-foreground">
                Your score progression for the last {trends.length} quiz
                attempts
              </p>
            </CardHeader>
            <CardContent>
              <div className="relative" style={{ height: chartHeight + 40 }}>
                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 bottom-10 w-12 flex flex-col justify-between text-xs text-muted-foreground">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                {/* Chart area */}
                <div className="ml-14 relative" style={{ height: chartHeight }}>
                  {/* Grid lines */}
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="border-t border-gray-200 dark:border-gray-700"
                      />
                    ))}
                  </div>

                  {/* Line chart */}
                  <svg
                    className="absolute inset-0"
                    width="100%"
                    height={chartHeight}
                  >
                    {/* Passing line (70%) */}
                    <line
                      x1="0"
                      y1={(chartHeight * (100 - 70)) / 100}
                      x2="100%"
                      y2={(chartHeight * (100 - 70)) / 100}
                      stroke="orange"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                      opacity="0.5"
                    />

                    {/* Score line */}
                    <polyline
                      fill="none"
                      stroke="hsl(var(--primary))"
                      strokeWidth="3"
                      points={trends
                        .map((trend, index) => {
                          const x = (index / (trends.length - 1)) * 100;
                          const y =
                            ((maxScore - trend.score) / maxScore) * chartHeight;
                          return `${x}%,${y}`;
                        })
                        .join(" ")}
                    />

                    {/* Data points */}
                    {trends.map((trend, index) => {
                      const x = (index / (trends.length - 1)) * 100;
                      const y =
                        ((maxScore - trend.score) / maxScore) * chartHeight;
                      return (
                        <g key={trend.attemptId}>
                          <circle
                            cx={`${x}%`}
                            cy={y}
                            r="4"
                            fill="hsl(var(--primary))"
                          />
                          {trend.mood && (
                            <text
                              x={`${x}%`}
                              y={y - 12}
                              textAnchor="middle"
                              fontSize="16"
                            >
                              {getMoodEmoji(trend.mood)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* X-axis (attempt numbers) */}
                <div className="ml-14 mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>Oldest</span>
                  <span>Most Recent</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Mood Performance Correlation */}
        {moodPerformance.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Mood & Performance</CardTitle>
              <p className="text-sm text-muted-foreground">
                How your mood during quizzes correlates with your scores
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {moodPerformance.map((mood) => (
                  <div
                    key={mood.mood}
                    className="text-center p-4 rounded-lg border bg-card"
                  >
                    <div className="text-3xl mb-2">
                      {getMoodEmoji(mood.mood)}
                    </div>
                    <div className="text-2xl font-bold text-primary mb-1">
                      {mood.averageScore}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {mood.attemptCount} attempt
                      {mood.attemptCount !== 1 ? "s" : ""}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quiz Attempt History */}
        {attemptHistory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Quiz Attempt History</CardTitle>
              <p className="text-sm text-muted-foreground">
                Your recent quiz completions for this subject
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {attemptHistory.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() =>
                      navigate(`/quiz/${subjectId}/results/${attempt.id}`)
                    }
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{attempt.quizTitle}</h4>
                        <Badge variant="outline" className="text-xs">
                          {attempt.difficulty}
                        </Badge>
                        {attempt.mood && (
                          <span className="text-sm">
                            {getMoodEmoji(attempt.mood)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(
                            new Date(attempt.completedAt)
                          )}{" "}
                          ago
                        </span>
                        <span>
                          {Math.floor(attempt.timeTaken / 60)}m{" "}
                          {attempt.timeTaken % 60}s
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {attempt.score}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {attempt.correctCount}/{attempt.totalQuestions} correct
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {attemptHistory.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Data Yet</h3>
              <p className="text-muted-foreground mb-6">
                Complete some quizzes to see your analytics and performance
                trends.
              </p>
              <Button onClick={() => navigate(`/subjects/${subjectId}`)}>
                Go to Subject
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
