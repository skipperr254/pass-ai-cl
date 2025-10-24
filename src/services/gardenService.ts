import { supabase } from "@/lib/supabase";
import { GARDEN_CONSTANTS } from "@/constants";
import type { StudyGarden } from "@/types";

/**
 * Fetch garden for a subject
 */
export async function fetchGardenBySubject(
  subjectId: string,
  userId: string
): Promise<{ data: StudyGarden | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("study_gardens")
      .select("*")
      .eq("subject_id", subjectId)
      .eq("user_id", userId)
      .single();

    if (error) {
      // Garden doesn't exist yet (will be created by trigger on subject creation)
      return { data: null, error: null };
    }

    return { data: data as StudyGarden, error: null };
  } catch (error) {
    console.error("Error fetching garden:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to fetch garden"),
    };
  }
}

/**
 * Calculate growth points from quiz attempt
 */
export function calculateGrowthPoints(
  score: number,
  totalQuestions: number,
  hasMoodCheck: boolean,
  isPerfectScore: boolean
): number {
  let points: number = GARDEN_CONSTANTS.GROWTH_POINTS.BASE_QUIZ;

  // Perfect score bonus
  if (isPerfectScore) {
    points += GARDEN_CONSTANTS.GROWTH_POINTS.PERFECT_SCORE_BONUS;
  }

  // Mood check bonus (engaged with emotional awareness)
  if (hasMoodCheck) {
    points += GARDEN_CONSTANTS.GROWTH_POINTS.MOOD_BONUS;
  }

  // Scale based on score percentage
  const scorePercentage = totalQuestions > 0 ? score / totalQuestions : 0;
  points = Math.floor(points * scorePercentage);

  return Math.max(points, 0); // Never negative
}

/**
 * Determine plant state based on growth points
 */
export function getPlantState(
  growthPoints: number
): "seed" | "sprout" | "bloom" | "flourish" {
  if (growthPoints >= GARDEN_CONSTANTS.LEVEL_THRESHOLDS.FLOURISH) {
    return "flourish";
  } else if (growthPoints >= GARDEN_CONSTANTS.LEVEL_THRESHOLDS.BLOOM) {
    return "bloom";
  } else if (growthPoints >= GARDEN_CONSTANTS.LEVEL_THRESHOLDS.SPROUT) {
    return "sprout";
  }
  return "seed";
}

/**
 * Calculate level from growth points
 */
export function calculateLevel(growthPoints: number): number {
  // Level up every 100 points
  return Math.floor(growthPoints / 100) + 1;
}

/**
 * Calculate health based on last activity
 */
export function calculateHealth(lastWateredAt: string | null): number {
  if (!lastWateredAt) {
    return GARDEN_CONSTANTS.HEALTH.MIN_ACTIVE;
  }

  const daysSinceWatered = Math.floor(
    (Date.now() - new Date(lastWateredAt).getTime()) / (1000 * 60 * 60 * 24)
  );

  const health =
    GARDEN_CONSTANTS.HEALTH.MAX -
    daysSinceWatered * GARDEN_CONSTANTS.HEALTH.DECAY_RATE_PER_DAY;

  return Math.max(0, Math.min(GARDEN_CONSTANTS.HEALTH.MAX, health));
}

/**
 * Award growth points to garden
 */
export async function awardGrowthPoints(
  subjectId: string,
  userId: string,
  pointsToAdd: number
): Promise<{ data: StudyGarden | null; error: Error | null }> {
  try {
    // Fetch current garden state
    const { data: garden, error: fetchError } = await fetchGardenBySubject(
      subjectId,
      userId
    );

    if (fetchError) {
      return { data: null, error: fetchError };
    }

    if (!garden) {
      return {
        data: null,
        error: new Error("Garden not found for this subject"),
      };
    }

    // Calculate new values
    const newGrowthPoints = garden.growth_points + pointsToAdd;
    const newPlantState = getPlantState(newGrowthPoints);
    const newLevel = calculateLevel(newGrowthPoints);
    const newHealth = GARDEN_CONSTANTS.HEALTH.MAX; // Watering restores health

    // Update garden
    const { data, error } = await supabase
      .from("study_gardens")
      .update({
        growth_points: newGrowthPoints,
        plant_state: newPlantState,
        level: newLevel,
        health_percentage: newHealth,
        last_watered_at: new Date().toISOString(),
      })
      .eq("id", garden.id)
      .select()
      .single();

    if (error) {
      return {
        data: null,
        error: new Error(`Failed to update garden: ${error.message}`),
      };
    }

    return { data: data as StudyGarden, error: null };
  } catch (error) {
    console.error("Error awarding growth points:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to award growth points"),
    };
  }
}

/**
 * Update garden health (called periodically or on page load)
 */
export async function updateGardenHealth(
  gardenId: string
): Promise<{ data: StudyGarden | null; error: Error | null }> {
  try {
    // Fetch current garden
    const { data: garden, error: fetchError } = await supabase
      .from("study_gardens")
      .select("*")
      .eq("id", gardenId)
      .single();

    if (fetchError || !garden) {
      return {
        data: null,
        error: new Error("Garden not found"),
      };
    }

    // Calculate current health
    const currentHealth = calculateHealth(garden.last_watered_at);

    // Only update if health changed
    if (currentHealth !== garden.health_percentage) {
      const { data, error } = await supabase
        .from("study_gardens")
        .update({
          health_percentage: currentHealth,
        })
        .eq("id", gardenId)
        .select()
        .single();

      if (error) {
        return {
          data: null,
          error: new Error(`Failed to update health: ${error.message}`),
        };
      }

      return { data: data as StudyGarden, error: null };
    }

    return { data: garden as StudyGarden, error: null };
  } catch (error) {
    console.error("Error updating garden health:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to update garden health"),
    };
  }
}

/**
 * Fetch all gardens for a user
 */
export async function fetchUserGardens(
  userId: string
): Promise<{ data: StudyGarden[] | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("study_gardens")
      .select("*")
      .eq("user_id", userId)
      .order("growth_points", { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as StudyGarden[], error: null };
  } catch (error) {
    console.error("Error fetching user gardens:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("Failed to fetch user gardens"),
    };
  }
}
