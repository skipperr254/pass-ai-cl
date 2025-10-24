import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  getStudyPlan,
  type StudyPlanData,
  type RecommendedAction,
} from "@/services/studyPlanService";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Flame,
  BookOpen,
  Clock,
  Brain,
  Lightbulb,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

export default function StudyPlanPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [studyPlan, setStudyPlan] = useState<StudyPlanData | null>(null);

  useEffect(() => {
    const loadStudyPlan = async () => {
      if (!user || !subjectId) return;

      setLoading(true);

      try {
        const { data, error } = await getStudyPlan(user.id, subjectId);

        if (error) {
          toast.error("Failed to load study plan");
          return;
        }

        setStudyPlan(data);
      } catch (error) {
        console.error("Error loading study plan:", error);
        toast.error("Failed to load study plan");
      } finally {
        setLoading(false);
      }
    };

    loadStudyPlan();
  }, [user, subjectId]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your study plan...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!studyPlan) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Study plan not available for this subject.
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

  const getPassProbabilityColor = (prob: number) => {
    if (prob >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (prob >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
    if (prob >= 40) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getReadinessColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-blue-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getMasteryBadge = (mastery: string) => {
    const colors: Record<string, string> = {
      expert: "bg-purple-100 text-purple-800 border-purple-200",
      advanced: "bg-blue-100 text-blue-800 border-blue-200",
      intermediate: "bg-green-100 text-green-800 border-green-200",
      beginner: "bg-gray-100 text-gray-800 border-gray-200",
    };
    return colors[mastery] || colors.beginner;
  };

  const getTrendIcon = () => {
    switch (studyPlan.recentTrend) {
      case "improving":
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case "declining":
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      case "stable":
        return <Minus className="h-5 w-5 text-yellow-600" />;
      default:
        return <Minus className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getActionIcon = (type: RecommendedAction["actionType"]) => {
    switch (type) {
      case "quiz":
        return <CheckCircle2 className="h-5 w-5" />;
      case "review":
        return <BookOpen className="h-5 w-5" />;
      case "practice":
        return <Brain className="h-5 w-5" />;
      case "break":
        return <Clock className="h-5 w-5" />;
      default:
        return <Lightbulb className="h-5 w-5" />;
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority === 1) return "border-red-200 bg-red-50";
    if (priority === 2) return "border-orange-200 bg-orange-50";
    if (priority === 3) return "border-blue-200 bg-blue-50";
    return "border-gray-200 bg-gray-50";
  };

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
            <h1 className="text-3xl font-bold">{studyPlan.subjectTitle}</h1>
            <p className="text-muted-foreground mt-1">
              Your Study Plan & Readiness
            </p>
          </div>
        </div>

        {/* Exam Info & Countdown */}
        {studyPlan.examDate && (
          <Card className="mb-6 border-2 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Calendar className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Exam Date</p>
                    <p className="text-2xl font-bold">
                      {new Date(studyPlan.examDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {studyPlan.daysUntilExam !== null && (
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      Time Remaining
                    </p>
                    <p className="text-3xl font-bold text-primary">
                      {studyPlan.daysUntilExam}
                    </p>
                    <p className="text-sm text-muted-foreground">days</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pass Probability & Readiness */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Pass Probability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-6xl font-bold mb-4 ${
                  getPassProbabilityColor(studyPlan.passProbability).split(
                    " "
                  )[0]
                }`}
              >
                {studyPlan.passProbability}%
              </div>
              <div
                className={`p-3 rounded-lg border-2 ${getPassProbabilityColor(
                  studyPlan.passProbability
                )}`}
              >
                <p className="text-sm font-medium">
                  {studyPlan.passProbability >= 80
                    ? "🎯 Excellent! You're well-prepared"
                    : studyPlan.passProbability >= 60
                    ? "📈 Good progress, keep it up!"
                    : studyPlan.passProbability >= 40
                    ? "⚠️ More practice needed"
                    : "🚨 Urgent: Increase study efforts"}
                </p>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Current Average:
                  </span>
                  <span className="font-medium">{studyPlan.averageScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Quizzes Completed:
                  </span>
                  <span className="font-medium">{studyPlan.totalAttempts}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Streak:</span>
                  <span className="font-medium flex items-center gap-1">
                    <Flame className="h-4 w-4 text-orange-500" />
                    {studyPlan.currentStreak} days
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Readiness Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-6xl font-bold text-primary">
                    {studyPlan.readinessScore}
                  </span>
                  <span className="text-2xl text-muted-foreground">/100</span>
                </div>
                <Progress
                  value={studyPlan.readinessScore}
                  className="h-3"
                  indicatorClassName={getReadinessColor(
                    studyPlan.readinessScore
                  )}
                />
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">
                      Mastery Level
                    </span>
                    <Badge
                      className={`${getMasteryBadge(
                        studyPlan.currentMastery
                      )} border`}
                      variant="outline"
                    >
                      {studyPlan.currentMastery.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">
                      Recent Trend
                    </span>
                    <div className="flex items-center gap-1">
                      {getTrendIcon()}
                      <span className="text-sm font-medium capitalize">
                        {studyPlan.recentTrend.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Goal */}
        <Card className="mb-6 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              This Week's Goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium">{studyPlan.weeklyGoal}</p>
          </CardContent>
        </Card>

        {/* Recommended Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              Recommended Actions
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Prioritized actions to improve your readiness
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {studyPlan.recommendedActions.map((action) => (
                <div
                  key={action.id}
                  className={`p-4 rounded-lg border-2 ${getPriorityColor(
                    action.priority
                  )}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {getActionIcon(action.actionType)}
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{action.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {action.description}
                        </p>
                        {action.estimatedMinutes > 0 && (
                          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <Clock className="h-3 w-3" />~
                            {action.estimatedMinutes} minutes
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Priority {action.priority}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Focus Areas */}
        {studyPlan.focusAreas.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Focus Areas
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Areas that need attention to improve your performance
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {studyPlan.focusAreas.map((area, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      area.priority === "high"
                        ? "border-red-200 bg-red-50"
                        : area.priority === "medium"
                        ? "border-yellow-200 bg-yellow-50"
                        : "border-blue-200 bg-blue-50"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold">{area.area}</h4>
                      <Badge
                        variant="outline"
                        className={
                          area.priority === "high"
                            ? "bg-red-100 text-red-800 border-red-200"
                            : area.priority === "medium"
                            ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                            : "bg-blue-100 text-blue-800 border-blue-200"
                        }
                      >
                        {area.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {area.reason}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="mt-8 flex gap-3">
          <Button onClick={() => navigate(`/subjects/${subjectId}`)}>
            <BookOpen className="mr-2 h-4 w-4" />
            View Subject
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/subjects/${subjectId}/analytics`)}
          >
            View Analytics
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
