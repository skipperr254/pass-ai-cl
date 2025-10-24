import { Sprout, Flower2, TreeDeciduous, Sparkles } from "lucide-react";
import type { StudyGarden } from "@/types";

interface PlantVisualizationProps {
  garden: StudyGarden;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export default function PlantVisualization({
  garden,
  size = "md",
  showLabel = true,
}: PlantVisualizationProps) {
  // Size configurations
  const sizes = {
    sm: { icon: "h-12 w-12", container: "h-16 w-16" },
    md: { icon: "h-20 w-20", container: "h-28 w-28" },
    lg: { icon: "h-32 w-32", container: "h-40 w-40" },
  };

  const sizeClasses = sizes[size];

  // Get plant icon and colors based on state
  const getPlantDisplay = () => {
    switch (garden.plant_state) {
      case "seed":
        return {
          icon: Sprout,
          color: "text-amber-700",
          bgColor: "bg-amber-50",
          label: "🌰 Seed",
          description: "Just beginning to grow",
        };
      case "sprout":
        return {
          icon: Sprout,
          color: "text-green-600",
          bgColor: "bg-green-50",
          label: "🌱 Sprout",
          description: "Growing steadily",
        };
      case "bloom":
        return {
          icon: Flower2,
          color: "text-pink-600",
          bgColor: "bg-pink-50",
          label: "🌸 Bloom",
          description: "Flourishing beautifully",
        };
      case "flourish":
        return {
          icon: TreeDeciduous,
          color: "text-emerald-600",
          bgColor: "bg-emerald-50",
          label: "🌳 Flourish",
          description: "Fully grown and thriving!",
        };
      default:
        return {
          icon: Sprout,
          color: "text-gray-600",
          bgColor: "bg-gray-50",
          label: "🌰 Seed",
          description: "Just beginning",
        };
    }
  };

  const plantDisplay = getPlantDisplay();
  const PlantIcon = plantDisplay.icon;

  // Health indicator color
  const getHealthColor = () => {
    if (garden.health_percentage >= 80) return "text-green-600";
    if (garden.health_percentage >= 50) return "text-yellow-600";
    if (garden.health_percentage >= 30) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className="flex flex-col items-center">
      {/* Plant Container */}
      <div
        className={`${sizeClasses.container} ${plantDisplay.bgColor} rounded-full flex items-center justify-center relative border-2 border-gray-200 transition-all duration-500 hover:scale-105`}
      >
        <PlantIcon className={`${sizeClasses.icon} ${plantDisplay.color}`} />

        {/* Sparkle effect for flourish state */}
        {garden.plant_state === "flourish" && (
          <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-500 animate-pulse" />
        )}
      </div>

      {/* Plant Info */}
      {showLabel && (
        <div className="mt-3 text-center">
          <div className="font-semibold text-sm">{plantDisplay.label}</div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {plantDisplay.description}
          </div>

          {/* Level & Points */}
          <div className="mt-2 flex items-center justify-center gap-3 text-xs">
            <span className="font-medium">Level {garden.level}</span>
            <span className="text-muted-foreground">•</span>
            <span className={getHealthColor()}>
              {garden.health_percentage}% Health
            </span>
          </div>

          <div className="text-xs text-muted-foreground mt-1">
            {garden.growth_points} points
          </div>
        </div>
      )}
    </div>
  );
}
