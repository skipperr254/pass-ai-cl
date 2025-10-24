import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { SUBJECT_COLORS, EXAM_BOARDS } from "@/constants";
import type { SubjectForm } from "@/types";

interface CreateSubjectModalProps {
  onSubmit: (data: SubjectForm) => Promise<void>;
}

export default function CreateSubjectModal({
  onSubmit,
}: CreateSubjectModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<SubjectForm>({
    title: "",
    description: "",
    color: "#3B82F6", // Default blue
    icon: "",
    exam_board: "",
    teacher_notes: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);

      // Reset form and close modal
      setFormData({
        title: "",
        description: "",
        color: "#3B82F6",
        icon: "",
        exam_board: "",
        teacher_notes: "",
      });
      setOpen(false);
    } catch (error) {
      console.error("Error creating subject:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Subject
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Subject</DialogTitle>
          <DialogDescription>
            Add a new subject to start organizing your study materials and
            quizzes.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">
                Subject Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Math - IB, Physics, English Literature"
                value={formData.title}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Brief description of what this subject covers..."
                value={formData.description}
                onChange={handleChange}
                disabled={loading}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Select
                  value={formData.color}
                  onValueChange={(value) =>
                    setFormData({ ...formData, color: value })
                  }
                  disabled={loading}
                >
                  <SelectTrigger>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: formData.color }}
                      />
                      <SelectValue placeholder="Select color" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECT_COLORS.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: color.value }}
                          />
                          <span>{color.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="icon">Icon/Emoji (Optional)</Label>
                <Input
                  id="icon"
                  name="icon"
                  placeholder="📚 📖 📝 🎓"
                  value={formData.icon}
                  onChange={handleChange}
                  disabled={loading}
                  maxLength={2}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam_board">Exam Board (Optional)</Label>
              <Select
                value={formData.exam_board}
                onValueChange={(value) =>
                  setFormData({ ...formData, exam_board: value })
                }
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select exam board" />
                </SelectTrigger>
                <SelectContent>
                  {EXAM_BOARDS.map((board) => (
                    <SelectItem key={board.value} value={board.value}>
                      {board.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="teacher_notes">Teacher's Notes (Optional)</Label>
              <Textarea
                id="teacher_notes"
                name="teacher_notes"
                placeholder="Add your teacher's emphasis, preferred question types, exam focus areas, etc.
Examples:
• Focus on application problems over theory
• Emphasize explain & justify type questions
• Teacher likes real-world examples"
                value={formData.teacher_notes}
                onChange={handleChange}
                disabled={loading}
                rows={5}
              />
              <p className="text-xs text-muted-foreground">
                This information will be used to generate more relevant quizzes
                aligned with your teacher's style.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.title}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Subject"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
