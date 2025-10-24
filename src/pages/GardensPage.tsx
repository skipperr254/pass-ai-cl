import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import GardenCard from "@/components/garden/GardenCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchUserGardens } from "@/services/gardenService";
import { supabase } from "@/lib/supabase";
import type { StudyGarden, Subject } from "@/types";
import { Loader2, Trophy, Sparkles, Target, Award } from "lucide-react";
import { toast } from "sonner";

type GardenWithSubject = StudyGarden & { subject?: Subject };

export default function GardensPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [gardens, setGardens] = useState<GardenWithSubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPoints, setTotalPoints] = useState(0);
  const [averageHealth, setAverageHealth] = useState(0);
  const [achievements, setAchievements] = useState<
    {
      id: string;
      title: string;
      description: string;
      icon: string;
      earned: boolean;
    }[]
  >([]);

  useEffect(() => {
    const loadGardens = async () => {
      if (!user) return;

      setLoading(true);

      try {
        // Fetch all gardens
        const { data: gardensData, error: gardensError } =
          await fetchUserGardens(user.id);

        if (gardensError || !gardensData) {
          toast.error("Failed to load gardens");
          return;
        }

        // Fetch subjects for each garden
        const { data: subjects } = await supabase
          .from("subjects")
          .select("*")
          .eq("user_id", user.id);

        const gardensWithSubjects = gardensData.map((garden) => ({
          ...garden,
          subject: subjects?.find((s) => s.id === garden.subject_id),
        }));

        setGardens(gardensWithSubjects);

        // Calculate stats
        const total = gardensData.reduce((sum, g) => sum + g.growth_points, 0);
        const avgHealth =
          gardensData.length > 0
            ? Math.round(
                gardensData.reduce((sum, g) => sum + g.health_percentage, 0) /
                  gardensData.length
              )
            : 0;

        setTotalPoints(total);
        setAverageHealth(avgHealth);

        // Calculate achievements
        calculateAchievements(gardensData);
      } catch (error) {
        console.error("Error loading gardens:", error);
        toast.error("Failed to load gardens");
      } finally {
        setLoading(false);
      }
    };

    loadGardens();
  }, [user]);

  const calculateAchievements = (gardensData: StudyGarden[]) => {
    const achievementsList = [
      {
        id: "first-garden",
        title: "First Sprout",
        description: "Create your first study garden",
        icon: "🌱",
        earned: gardensData.length > 0,
      },
      {
        id: "level-5",
        title: "Growing Fast",
        description: "Reach level 5 in any subject",
        icon: "🌿",
        earned: gardensData.some((g) => g.level >= 5),
      },
      {
        id: "level-10",
        title: "Academic Bloom",
        description: "Reach level 10 in any subject",
        icon: "🌸",
        earned: gardensData.some((g) => g.level >= 10),
      },
      {
        id: "flourish",
        title: "Full Flourish",
        description: "Reach flourish state in any subject",
        icon: "🌳",
        earned: gardensData.some((g) => g.plant_state === "flourish"),
      },
      {
        id: "1000-points",
        title: "Point Master",
        description: "Earn 1000 total growth points",
        icon: "⭐",
        earned:
          gardensData.reduce((sum, g) => sum + g.growth_points, 0) >= 1000,
      },
      {
        id: "healthy-garden",
        title: "Healthy Garden",
        description: "Maintain 90%+ health in all gardens",
        icon: "💚",
        earned:
          gardensData.length > 0 &&
          gardensData.every((g) => g.health_percentage >= 90),
      },
      {
        id: "multi-subject",
        title: "Multitasker",
        description: "Have 3+ active study gardens",
        icon: "🎯",
        earned: gardensData.length >= 3,
      },
      {
        id: "dedication",
        title: "Dedicated Learner",
        description: "Reach bloom state in 2+ subjects",
        icon: "🏆",
        earned:
          gardensData.filter(
            (g) => g.plant_state === "bloom" || g.plant_state === "flourish"
          ).length >= 2,
      },
    ];

    setAchievements(achievementsList);
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your gardens...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const earnedAchievements = achievements.filter((a) => a.earned);
  const unearnedAchievements = achievements.filter((a) => !a.earned);

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Study Gardens</h1>
          <p className="text-muted-foreground">
            Watch your knowledge grow with every quiz you complete
          </p>
        </div>

        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Growth Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {totalPoints}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Across all subjects
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Gardens
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {gardens.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Study subjects
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {averageHealth}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Keep studying to improve!
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Achievements Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-600" />
              <CardTitle>Achievements</CardTitle>
              <Badge variant="secondary">
                {earnedAchievements.length} / {achievements.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {earnedAchievements.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold mb-3 text-green-700 flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Unlocked
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {earnedAchievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="p-3 rounded-lg border-2 border-green-200 bg-green-50 text-center"
                    >
                      <div className="text-3xl mb-1">{achievement.icon}</div>
                      <div className="font-medium text-sm">
                        {achievement.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {achievement.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {unearnedAchievements.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 text-muted-foreground flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Locked
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {unearnedAchievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="p-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-center opacity-60"
                    >
                      <div className="text-3xl mb-1 grayscale">
                        {achievement.icon}
                      </div>
                      <div className="font-medium text-sm">
                        {achievement.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {achievement.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gardens Grid */}
        {gardens.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Your Gardens</h2>
              <Button variant="outline" onClick={() => navigate("/subjects")}>
                <Sparkles className="mr-2 h-4 w-4" />
                Add Subject
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gardens.map((garden) => (
                <div
                  key={garden.id}
                  onClick={() => navigate(`/subjects/${garden.subject_id}`)}
                  className="cursor-pointer"
                >
                  <GardenCard
                    garden={garden}
                    subjectTitle={garden.subject?.title || "Unknown Subject"}
                    showSubjectTitle={true}
                  />
                </div>
              ))}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-6xl mb-4">🌱</div>
              <h3 className="text-lg font-semibold mb-2">No Gardens Yet</h3>
              <p className="text-muted-foreground text-center mb-6">
                Create a subject and complete quizzes to grow your first study
                garden!
              </p>
              <Button onClick={() => navigate("/subjects")}>
                <Sparkles className="mr-2 h-4 w-4" />
                Get Started
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
