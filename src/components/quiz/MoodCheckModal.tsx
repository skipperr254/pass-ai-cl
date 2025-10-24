import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MOOD_OPTIONS } from "@/constants";
import { toast } from "sonner";

interface MoodCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (mood: string) => Promise<void>;
}

export default function MoodCheckModal({
  isOpen,
  onClose,
  onSubmit,
}: MoodCheckModalProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedMood) {
      toast.error("Please select a mood");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(selectedMood);
      toast.success("Mood recorded! Keep going!");
      onClose();
    } catch (error) {
      console.error("Error submitting mood:", error);
      toast.error("Failed to record mood");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>🌱 How's your study garden growing?</DialogTitle>
          <DialogDescription>
            Take a moment to check in with yourself. How are you feeling right
            now?
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 py-4">
          {MOOD_OPTIONS.map((mood) => (
            <button
              key={mood.value}
              onClick={() => setSelectedMood(mood.value)}
              className={`
                p-4 rounded-lg border-2 transition-all
                hover:border-primary hover:bg-accent
                ${
                  selectedMood === mood.value
                    ? "border-primary bg-accent"
                    : "border-border"
                }
              `}
            >
              <div className="text-3xl mb-2">{mood.emoji}</div>
              <div className="font-medium text-sm">{mood.label}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {mood.description}
              </div>
            </button>
          ))}
        </div>

        <DialogFooter className="flex-row justify-between sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={handleSkip}
            disabled={isSubmitting}
          >
            Skip
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !selectedMood}
          >
            {isSubmitting ? "Saving..." : "Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
