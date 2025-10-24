import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CreateSubjectModal from "@/components/subjects/CreateSubjectModal";
import SubjectCard from "@/components/subjects/SubjectCard";
import AppLayout from "@/components/layout/AppLayout";
import { Loader2, BookOpen } from "lucide-react";
import {
  createSubject,
  deleteSubject,
  fetchSubjectsWithGarden,
} from "@/services/subjectService";
import type { SubjectWithGarden, SubjectForm } from "@/types";
import { toast } from "sonner";

export default function SubjectsPage() {
  useAuth(); // Keep user authenticated
  const [subjects, setSubjects] = useState<SubjectWithGarden[]>([]);
  const [loading, setLoading] = useState(true);

  // Load subjects
  const loadSubjects = async () => {
    setLoading(true);
    const { data, error } = await fetchSubjectsWithGarden();

    if (error) {
      toast.error("Failed to load subjects");
      console.error(error);
    } else {
      setSubjects(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  // Handle create subject
  const handleCreateSubject = async (formData: SubjectForm) => {
    const { error } = await createSubject(formData);

    if (error) {
      toast.error("Failed to create subject");
      console.error(error);
      throw error;
    } else {
      toast.success("Subject created successfully!");
      loadSubjects(); // Reload subjects
    }
  };

  // Handle edit subject (placeholder for now)
  const handleEditSubject = (subject: SubjectWithGarden) => {
    // TODO: Implement edit modal
    console.log("Edit subject:", subject);
    toast.info("Edit functionality coming soon!");
  };

  // Handle delete subject
  const handleDeleteSubject = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this subject? This will also delete all related materials, quizzes, and progress."
      )
    ) {
      return;
    }

    const { error } = await deleteSubject(id);

    if (error) {
      toast.error("Failed to delete subject");
      console.error(error);
    } else {
      toast.success("Subject deleted successfully");
      loadSubjects(); // Reload subjects
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">My Subjects</h2>
            <p className="text-muted-foreground">
              Organize your study materials and track your progress
            </p>
          </div>
          <CreateSubjectModal onSubmit={handleCreateSubject} />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : subjects.length === 0 ? (
          // Empty State
          <Card className="border-dashed">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <BookOpen className="h-16 w-16 text-muted-foreground" />
              </div>
              <CardTitle>No subjects yet</CardTitle>
              <CardDescription>
                Create your first subject to start organizing your study
                materials
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-6">
              <CreateSubjectModal onSubmit={handleCreateSubject} />
            </CardContent>
          </Card>
        ) : (
          // Subjects Grid
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onEdit={handleEditSubject}
                onDelete={handleDeleteSubject}
              />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
