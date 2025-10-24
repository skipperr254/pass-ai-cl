import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/components/layout/AppLayout";
import { getOverallStatistics } from "@/services/analyticsService";
import {
  BookOpen,
  FileQuestion,
  Trophy,
  Flame,
  Clock,
  Target,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalSubjects: number;
    totalQuizzes: number;
    totalAttempts: number;
    averageScore: number;
    totalTimeSpent: number;
    currentStreak: number;
    longestStreak: number;
    perfectScores: number;
  } | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      if (!user) return;

      try {
        const { data, error } = await getOverallStatistics(user.id);
        if (error) {
          toast.error("Failed to load statistics");
          return;
        }
        setStats(data);
      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [user]);

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">
            Welcome back{profile?.full_name ? `, ${profile.full_name}` : ""}! 👋
          </h2>
          <p className="text-muted-foreground">
            Ready to ace your exams? Let's get started!
          </p>
        </div>

        {/* Overall Statistics */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : stats && stats.totalAttempts > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Flame className="h-4 w-4" />
                  Current Streak
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">
                  {stats.currentStreak}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Longest: {stats.longestStreak} days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Average Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {stats.averageScore}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.perfectScores} perfect score
                  {stats.perfectScores !== 1 ? "s" : ""}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Quizzes Completed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {stats.totalAttempts}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.totalQuizzes} unique quizzes
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time Spent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {stats.totalTimeSpent}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  minutes studying
                </p>
              </CardContent>
            </Card>
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                My Subjects
              </CardTitle>
              <CardDescription>Create and manage your subjects</CardDescription>
            </CardHeader>
            <CardContent>
              {stats && stats.totalSubjects > 0 ? (
                <>
                  <div className="text-4xl font-bold text-primary mb-2">
                    {stats.totalSubjects}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Active subjects
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => navigate("/subjects")}
                  >
                    View Subjects
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    No subjects yet. Create your first subject to get started!
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => navigate("/subjects")}
                  >
                    Create Subject
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileQuestion className="h-5 w-5" />
                Recent Quizzes
              </CardTitle>
              <CardDescription>Your latest quiz attempts</CardDescription>
            </CardHeader>
            <CardContent>
              {stats && stats.totalAttempts > 0 ? (
                <>
                  <div className="text-4xl font-bold text-primary mb-2">
                    {stats.totalAttempts}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Quizzes completed
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => navigate("/quizzes")}
                  >
                    View All Quizzes
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    No quizzes yet. Upload materials to generate your first
                    quiz!
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => navigate("/materials")}
                  >
                    Upload Materials
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🌱 Study Garden</CardTitle>
              <CardDescription>Your learning progress</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Track your growth across all subjects
              </p>
              <Button className="w-full" onClick={() => navigate("/gardens")}>
                View Gardens
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>🚀 Quick Start Guide</CardTitle>
              <CardDescription>Get the most out of Pass AI</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold">Create a Subject</h4>
                  <p className="text-sm text-muted-foreground">
                    Start by adding subjects you're studying (e.g., "Math - IB",
                    "Physics")
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold">Upload Study Materials</h4>
                  <p className="text-sm text-muted-foreground">
                    Upload PDFs, documents, or paste your notes
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold">Generate Quizzes</h4>
                  <p className="text-sm text-muted-foreground">
                    Let AI create personalized quizzes from your materials
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-semibold">Track Progress</h4>
                  <p className="text-sm text-muted-foreground">
                    Watch your study garden grow and monitor your improvement
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
