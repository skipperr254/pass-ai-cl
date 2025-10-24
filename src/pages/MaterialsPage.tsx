import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import MaterialUploadModal from "@/components/materials/MaterialUploadModal";
import MaterialCard from "@/components/materials/MaterialCard";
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
import { Loader2, FileText } from "lucide-react";
import { fetchMaterials, deleteMaterial } from "@/services/materialService";
import { fetchSubjects } from "@/services/subjectService";
import type { Material, Subject } from "@/types";
import { toast } from "sonner";

export default function MaterialsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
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

  // Load materials
  const loadMaterials = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await fetchMaterials(
      user.id,
      selectedSubject === "all" ? undefined : selectedSubject
    );

    if (error) {
      toast.error("Failed to load materials");
      console.error(error);
    } else if (data) {
      setMaterials(data);
    }
    setLoading(false);
  };

  // Load data on mount and when filters change
  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (user) {
      loadMaterials();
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
        "Are you sure you want to delete this material? This will also delete any quizzes generated from it."
      )
    ) {
      return;
    }

    const { error } = await deleteMaterial(id);

    if (error) {
      toast.error("Failed to delete material");
      console.error(error);
    } else {
      toast.success("Material deleted successfully");
      loadMaterials(); // Reload materials
    }
  };

  // Get subject name by ID
  const getSubjectName = (subjectId: string) => {
    const subject = subjects.find((s) => s.id === subjectId);
    return subject?.title || "Unknown Subject";
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Study Materials</h2>
            <p className="text-muted-foreground">
              Upload and organize your study materials
            </p>
          </div>
          <MaterialUploadModal
            subjects={subjects}
            onUploadSuccess={loadMaterials}
            defaultSubjectId={
              selectedSubject !== "all" ? selectedSubject : undefined
            }
          />
        </div>

        {/* Subject Filter */}
        <div className="mb-6">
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
        </div>

        {/* Materials List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : materials.length === 0 ? (
          // Empty State
          <Card className="border-dashed">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <FileText className="h-16 w-16 text-muted-foreground" />
              </div>
              <CardTitle>No materials yet</CardTitle>
              <CardDescription>
                {selectedSubject === "all"
                  ? "Upload your first study material to get started"
                  : "No materials found for this subject. Try uploading some!"}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <MaterialUploadModal
                subjects={subjects}
                onUploadSuccess={loadMaterials}
                defaultSubjectId={
                  selectedSubject !== "all" ? selectedSubject : undefined
                }
              />
            </CardContent>
          </Card>
        ) : (
          // Materials Grid
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {materials.map((material) => (
              <div key={material.id}>
                <MaterialCard material={material} onDelete={handleDelete} />
                {selectedSubject === "all" && (
                  <div className="mt-1 text-xs text-muted-foreground px-1">
                    📚 {getSubjectName(material.subject_id)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
