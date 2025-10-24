import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import QuizGenerationModal from "@/components/quiz/QuizGenerationModal";
import QuizCard from "@/components/quiz/QuizCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, FileQuestion } from "lucide-react";
import { fetchQuizzes, deleteQuiz } from "@/services/quizService";
import { fetchSubjects } from "@/services/subjectService";
import { fetchMaterials } from "@/services/materialService";
import type { Quiz, Subject, Material } from "@/types";
import { toast } from "sonner";

export default function QuizzesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string>(
    searchParams.get("subject") || "all"
  );

  // Load subjects
  const loadSubjects = async () => {
    const { data, error } = await fetchSubjects();
    if (error) {
      console.error("Error loading subjects:", error);
    } else if (data) {
      setSubjects(data);
    }
  };

  // Load materials for selected subject
  const loadMaterials = async () => {
    if (!user) return;

    const { data, error } = await fetchMaterials(
      user.id,
      selectedSubject === "all" ? undefined : selectedSubject
    );

    if (error) {
      console.error("Error loading materials:", error);
    } else if (data) {
      setMaterials(data);
    }
  };

  // Load quizzes
  const loadQuizzes = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await fetchQuizzes(
      user.id,
      selectedSubject === "all" ? undefined : selectedSubject
    );

    if (error) {
      toast.error("Failed to load quizzes");
      console.error(error);
    } else if (data) {
      setQuizzes(data);
    }
    setLoading(false);
  };

  // Load data on mount
  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (user) {
      loadMaterials();
      loadQuizzes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, selectedSubject]);

  // Handle subject filter change
  const handleSubjectChange = (value: string) => {
    setSelectedSubject(value);
    if (value === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ subject: value });
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this quiz? This will also delete all attempts and responses."
      )
    ) {
      return;
    }

    const { error } = await deleteQuiz(id);

    if (error) {
      toast.error("Failed to delete quiz");
      console.error(error);
    } else {
      toast.success("Quiz deleted successfully");
      loadQuizzes(); // Reload quizzes
    }
  };

  // Get subject info
  const getSubjectInfo = () => {
    if (selectedSubject === "all") return null;
    return subjects.find((s) => s.id === selectedSubject);
  };

  const subjectInfo = getSubjectInfo();

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">My Quizzes</h2>
            <p className="text-muted-foreground">
              AI-generated quizzes from your study materials
            </p>
          </div>
          {subjectInfo && materials.length > 0 && (
            <QuizGenerationModal
              subjectId={subjectInfo.id}
              subjectTitle={subjectInfo.title}
              materials={materials}
              teacherNotes={subjectInfo.teacher_notes || undefined}
              onSuccess={loadQuizzes}
            />
          )}
        </div>

        {/* Subject Filter */}
        <div className="mb-6 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Filter by subject:</span>
            <Select value={selectedSubject} onValueChange={handleSubjectChange}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All subjects</SelectItem>
                {subjects.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedSubject !== "all" && materials.length > 0 && subjectInfo && (
            <QuizGenerationModal
              subjectId={subjectInfo.id}
              subjectTitle={subjectInfo.title}
              materials={materials}
              teacherNotes={subjectInfo.teacher_notes || undefined}
              onSuccess={loadQuizzes}
            />
          )}
        </div>

        {/* Quizzes List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : quizzes.length === 0 ? (
          // Empty State
          <Card className="border-dashed">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <FileQuestion className="h-16 w-16 text-muted-foreground" />
              </div>
              <CardTitle>No quizzes yet</CardTitle>
              <CardDescription>
                {selectedSubject === "all"
                  ? "Generate your first AI-powered quiz from your study materials"
                  : materials.length === 0
                  ? "Upload materials first, then generate quizzes from them"
                  : "Generate your first quiz for this subject"}
              </CardDescription>
            </CardHeader>
            {selectedSubject !== "all" &&
              materials.length > 0 &&
              subjectInfo && (
                <CardContent className="flex justify-center">
                  <QuizGenerationModal
                    subjectId={subjectInfo.id}
                    subjectTitle={subjectInfo.title}
                    materials={materials}
                    teacherNotes={subjectInfo.teacher_notes || undefined}
                    onSuccess={loadQuizzes}
                  />
                </CardContent>
              )}
          </Card>
        ) : (
          // Quizzes Grid
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
