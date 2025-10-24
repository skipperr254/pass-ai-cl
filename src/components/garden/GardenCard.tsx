import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import PlantVisualization from "./PlantVisualization";
import { GARDEN_CONSTANTS } from "@/constants";
import type { StudyGarden } from "@/types";
import { Droplets, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface GardenCardProps {
  garden: StudyGarden;
  subjectTitle?: string;
  showSubjectTitle?: boolean;
}

export default function GardenCard({
  garden,
  subjectTitle,
  showSubjectTitle = false,
}: GardenCardProps) {
  // Calculate progress to next level
  const getNextLevelProgress = () => {
    const thresholds = Object.values(GARDEN_CONSTANTS.LEVEL_THRESHOLDS).sort(
      (a, b) => a - b
    );
    const currentPoints = garden.growth_points;

    // Find next threshold
    const nextThreshold = thresholds.find((t) => t > currentPoints);

    if (!nextThreshold) {
      // Already at max level
      return {
        current: currentPoints,
        target: currentPoints,
        percentage: 100,
        nextState: "flourish",
      };
    }

    // Find previous threshold
    const previousThreshold =
      thresholds.filter((t) => t <= currentPoints).sort((a, b) => b - a)[0] ||
      0;

    const progress = currentPoints - previousThreshold;
    const range = nextThreshold - previousThreshold;
    const percentage = (progress / range) * 100;

    // Determine next state
    let nextState: "sprout" | "bloom" | "flourish" = "sprout";
    if (nextThreshold === GARDEN_CONSTANTS.LEVEL_THRESHOLDS.BLOOM) {
      nextState = "bloom";
    } else if (nextThreshold === GARDEN_CONSTANTS.LEVEL_THRESHOLDS.FLOURISH) {
      nextState = "flourish";
    }

    return {
      current: currentPoints,
      target: nextThreshold,
      percentage,
      nextState,
    };
  };

  const levelProgress = getNextLevelProgress();

  // Get state label
  const getStateLabel = (state: string) => {
    switch (state) {
      case "sprout":
        return "Sprout";
      case "bloom":
        return "Bloom";
      case "flourish":
        return "Flourish";
      default:
        return "Seed";
    }
  };

  return (
    <Card>
      <CardHeader>
        {showSubjectTitle && subjectTitle && (
          <CardTitle className="text-lg">{subjectTitle}</CardTitle>
        )}
        {!showSubjectTitle && (
          <CardTitle className="text-lg">Study Garden</CardTitle>
        )}
        <CardDescription>
          Keep learning to help your plant grow!
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Plant Visualization */}
        <div className="flex justify-center mb-6">
          <PlantVisualization garden={garden} size="lg" showLabel={true} />
        </div>

        {/* Progress to Next Level */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Growth Progress</span>
            <span className="font-medium">
              {levelProgress.current} / {levelProgress.target} points
            </span>
          </div>
          <Progress value={levelProgress.percentage} className="h-3" />
          <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3" />
            <span>
              {levelProgress.percentage < 100
                ? `${Math.floor(levelProgress.percentage)}% to ${getStateLabel(
                    levelProgress.nextState
                  )}`
                : "Maximum level reached!"}
            </span>
          </div>
        </div>

        {/* Health Bar */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Droplets className="h-4 w-4" />
              <span>Plant Health</span>
            </div>
            <span className="font-medium">{garden.health_percentage}%</span>
          </div>
          <Progress
            value={garden.health_percentage}
            className={`h-2 ${
              garden.health_percentage < 50
                ? "[&>div]:bg-red-500"
                : garden.health_percentage < 80
                ? "[&>div]:bg-yellow-500"
                : "[&>div]:bg-green-500"
            }`}
          />
          <div className="text-xs text-muted-foreground text-center">
            {garden.last_watered_at
              ? `Last activity ${formatDistanceToNow(
                  new Date(garden.last_watered_at)
                )} ago`
              : "Start studying to water your plant!"}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {garden.level}
            </div>
            <div className="text-xs text-muted-foreground">Level</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {garden.growth_points}
            </div>
            <div className="text-xs text-muted-foreground">Points</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {garden.health_percentage}%
            </div>
            <div className="text-xs text-muted-foreground">Health</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
