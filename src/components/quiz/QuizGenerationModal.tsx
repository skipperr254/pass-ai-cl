import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { generateQuiz } from "@/services/quizService";
import { QUIZ_CONSTANTS } from "@/constants";
import { Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { Material, QuizGenerationConfig } from "@/types";

interface QuizGenerationModalProps {
  subjectId: string;
  subjectTitle: string;
  materials: Material[];
  teacherNotes?: string;
  onSuccess?: () => void;
}

export default function QuizGenerationModal({
  subjectId,
  subjectTitle,
  materials,
  teacherNotes,
  onSuccess,
}: QuizGenerationModalProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState<
    "idle" | "generating" | "saving" | "success"
  >("idle");

  // Form state
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(
    materials.length === 1 ? [materials[0].id] : []
  );
  const [title, setTitle] = useState("");
  const [numQuestions, setNumQuestions] = useState(
    QUIZ_CONSTANTS.DEFAULT_QUESTIONS.toString()
  );
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
    "medium"
  );

  // Cognitive mix percentages
  const [recall, setRecall] = useState(30);
  const [understanding, setUnderstanding] = useState(50);
  const [application, setApplication] = useState(20);

  // Reset form
  const resetForm = () => {
    setSelectedMaterials(materials.length === 1 ? [materials[0].id] : []);
    setTitle("");
    setNumQuestions(QUIZ_CONSTANTS.DEFAULT_QUESTIONS.toString());
    setDifficulty("medium");
    setRecall(30);
    setUnderstanding(50);
    setApplication(20);
    setProgress("idle");
  };

  // Close modal
  const handleClose = () => {
    if (!generating) {
      setOpen(false);
      resetForm();
    }
  };

  // Toggle material selection
  const toggleMaterial = (materialId: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(materialId)
        ? prev.filter((id) => id !== materialId)
        : [...prev, materialId]
    );
  };

  // Validate cognitive mix (must total 100%)
  const validateCognitiveMix = () => {
    const total = recall + understanding + application;
    return total === 100;
  };

  // Handle generation
  const handleGenerate = async () => {
    if (!user) {
      toast.error("You must be signed in to generate quizzes");
      return;
    }

    if (selectedMaterials.length === 0) {
      toast.error("Please select at least one material");
      return;
    }

    const numQuestionsInt = parseInt(numQuestions);
    if (
      isNaN(numQuestionsInt) ||
      numQuestionsInt < QUIZ_CONSTANTS.MIN_QUESTIONS ||
      numQuestionsInt > QUIZ_CONSTANTS.MAX_QUESTIONS
    ) {
      toast.error(
        `Number of questions must be between ${QUIZ_CONSTANTS.MIN_QUESTIONS} and ${QUIZ_CONSTANTS.MAX_QUESTIONS}`
      );
      return;
    }

    if (!validateCognitiveMix()) {
      toast.error("Cognitive mix percentages must total 100%");
      return;
    }

    setGenerating(true);
    setProgress("generating");

    try {
      const config: QuizGenerationConfig = {
        subject_id: subjectId,
        title: title || `Quiz on ${subjectTitle}`,
        material_ids: selectedMaterials,
        num_questions: numQuestionsInt,
        difficulty,
        cognitive_mix: {
          recall,
          understanding,
          application,
        },
        teacher_notes: teacherNotes,
      };

      // Simulate progress
      setTimeout(() => setProgress("saving"), 2000);

      const { data, error } = await generateQuiz({
        subjectId,
        userId: user.id,
        materialIds: selectedMaterials,
        config,
        title: title || undefined,
      });

      if (error) {
        throw error;
      }

      setProgress("success");
      toast.success(`Quiz "${data?.title}" generated successfully!`);

      // Wait a moment to show success state
      setTimeout(() => {
        handleClose();
        onSuccess?.();
      }, 1000);
    } catch (error) {
      console.error("Quiz generation error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to generate quiz. Please try again."
      );
      setProgress("idle");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Quiz
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate AI Quiz</DialogTitle>
          <DialogDescription>
            Create a personalized quiz from your study materials using AI for{" "}
            <strong>{subjectTitle}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Material Selection */}
          <div className="space-y-2">
            <Label>Select Materials *</Label>
            <div className="border rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
              {materials.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No materials available. Please upload materials first.
                </p>
              ) : (
                materials.map((material) => (
                  <label
                    key={material.id}
                    className="flex items-start gap-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMaterials.includes(material.id)}
                      onChange={() => toggleMaterial(material.id)}
                      disabled={generating}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {material.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {material.word_count} words
                      </p>
                    </div>
                  </label>
                ))
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Selected: {selectedMaterials.length} material(s)
            </p>
          </div>

          {/* Quiz Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Quiz Title (optional)</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 3 Practice Quiz"
              disabled={generating}
            />
            <p className="text-xs text-muted-foreground">
              Leave blank to auto-generate
            </p>
          </div>

          {/* Number of Questions */}
          <div className="space-y-2">
            <Label htmlFor="numQuestions">
              Number of Questions ({QUIZ_CONSTANTS.MIN_QUESTIONS}-
              {QUIZ_CONSTANTS.MAX_QUESTIONS})
            </Label>
            <Input
              id="numQuestions"
              type="number"
              min={QUIZ_CONSTANTS.MIN_QUESTIONS}
              max={QUIZ_CONSTANTS.MAX_QUESTIONS}
              value={numQuestions}
              onChange={(e) => setNumQuestions(e.target.value)}
              disabled={generating}
            />
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty Level</Label>
            <Select
              value={difficulty}
              onValueChange={(value: "easy" | "medium" | "hard") =>
                setDifficulty(value)
              }
              disabled={generating}
            >
              <SelectTrigger id="difficulty">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">
                  Easy - Basic recall and understanding
                </SelectItem>
                <SelectItem value="medium">
                  Medium - Mix of recall and application
                </SelectItem>
                <SelectItem value="hard">
                  Hard - Complex application and analysis
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Cognitive Mix */}
          <div className="space-y-3">
            <Label>Cognitive Mix (must total 100%)</Label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="recall" className="text-sm font-normal">
                  Recall
                </Label>
                <span className="text-sm text-muted-foreground">{recall}%</span>
              </div>
              <input
                id="recall"
                type="range"
                min="0"
                max="100"
                value={recall}
                onChange={(e) => setRecall(parseInt(e.target.value))}
                disabled={generating}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="understanding" className="text-sm font-normal">
                  Understanding
                </Label>
                <span className="text-sm text-muted-foreground">
                  {understanding}%
                </span>
              </div>
              <input
                id="understanding"
                type="range"
                min="0"
                max="100"
                value={understanding}
                onChange={(e) => setUnderstanding(parseInt(e.target.value))}
                disabled={generating}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="application" className="text-sm font-normal">
                  Application
                </Label>
                <span className="text-sm text-muted-foreground">
                  {application}%
                </span>
              </div>
              <input
                id="application"
                type="range"
                min="0"
                max="100"
                value={application}
                onChange={(e) => setApplication(parseInt(e.target.value))}
                disabled={generating}
                className="w-full"
              />
            </div>

            <div
              className={`text-sm ${
                validateCognitiveMix() ? "text-green-600" : "text-red-600"
              }`}
            >
              Total: {recall + understanding + application}%
              {!validateCognitiveMix() && " (must be 100%)"}
            </div>
          </div>

          {/* Teacher Notes Display */}
          {teacherNotes && (
            <div className="space-y-2">
              <Label>Teacher's Notes (will be considered)</Label>
              <Textarea
                value={teacherNotes}
                disabled
                className="h-20 resize-none bg-gray-50"
              />
            </div>
          )}

          {/* Progress Indicator */}
          {progress !== "idle" && (
            <div className="flex items-center gap-2 text-sm p-3 bg-blue-50 rounded-lg">
              {progress === "generating" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span className="text-blue-700">
                    Generating quiz questions with AI...
                  </span>
                </>
              )}
              {progress === "saving" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span className="text-blue-700">
                    Saving quiz to database...
                  </span>
                </>
              )}
              {progress === "success" && (
                <>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-green-700">Quiz generated!</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={generating}>
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={generating || materials.length === 0}
          >
            {generating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Quiz
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
