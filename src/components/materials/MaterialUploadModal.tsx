import { useState, useCallback } from "react";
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
import { uploadMaterial } from "@/services/materialService";
import { MATERIAL_CONSTANTS } from "@/constants";
import { Upload, FileText, Loader2, X, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { Subject } from "@/types";

interface MaterialUploadModalProps {
  subjects: Subject[];
  onUploadSuccess?: () => void;
  defaultSubjectId?: string;
}

export default function MaterialUploadModal({
  subjects,
  onUploadSuccess,
  defaultSubjectId,
}: MaterialUploadModalProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>(
    defaultSubjectId || ""
  );
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<
    "idle" | "uploading" | "processing" | "success"
  >("idle");
  const [dragActive, setDragActive] = useState(false);

  // Reset form
  const resetForm = () => {
    setSelectedFile(null);
    setTitle("");
    setSelectedSubject(defaultSubjectId || "");
    setProgress("idle");
  };

  // Close modal
  const handleClose = () => {
    if (!uploading) {
      setOpen(false);
      resetForm();
    }
  };

  // Validate file
  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > MATERIAL_CONSTANTS.MAX_FILE_SIZE_BYTES) {
      return `File size exceeds ${MATERIAL_CONSTANTS.MAX_FILE_SIZE_MB}MB limit`;
    }

    // Check file type
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    const supportedTypes = Object.values(
      MATERIAL_CONSTANTS.SUPPORTED_FILE_TYPES
    );
    const isValidType =
      (supportedTypes as string[]).includes(fileType) ||
      MATERIAL_CONSTANTS.FILE_EXTENSIONS.some((ext) => fileName.endsWith(ext));

    if (!isValidType) {
      return "Unsupported file type. Please upload PDF, DOCX, PPTX, TXT, or image files.";
    }

    return null;
  };

  // Handle file selection
  const handleFileSelect = useCallback(
    (file: File) => {
      const error = validateFile(file);
      if (error) {
        toast.error(error);
        return;
      }

      setSelectedFile(file);
      // Set default title from filename (without extension)
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    },
    [title]
  );

  // Handle drag events
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  // Handle drop
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    },
    [handleFileSelect]
  );

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  // Handle upload
  const handleUpload = async () => {
    if (!selectedFile || !selectedSubject || !user) {
      toast.error("Please select a file and subject");
      return;
    }

    setUploading(true);
    setProgress("uploading");

    try {
      // Simulate upload progress
      setTimeout(() => setProgress("processing"), 500);

      const { error } = await uploadMaterial(
        selectedFile,
        selectedSubject,
        user.id,
        title || selectedFile.name.replace(/\.[^/.]+$/, "")
      );

      if (error) {
        throw error;
      }

      setProgress("success");
      toast.success("Material uploaded successfully!");

      // Wait a moment to show success state
      setTimeout(() => {
        handleClose();
        onUploadSuccess?.();
      }, 1000);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload material"
      );
      setProgress("idle");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Upload Material
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upload Study Material</DialogTitle>
          <DialogDescription>
            Upload PDFs, documents, or images. We'll extract the text for quiz
            generation.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Subject Selection */}
          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Select
              value={selectedSubject}
              onValueChange={setSelectedSubject}
              disabled={uploading}
            >
              <SelectTrigger id="subject">
                <SelectValue placeholder="Select a subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Upload Area */}
          {!selectedFile ? (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-sm font-medium mb-1">
                Drag and drop a file here, or click to browse
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                PDF, DOCX, PPTX, TXT, or images (max 25MB)
              </p>
              <Input
                type="file"
                accept=".pdf,.docx,.pptx,.txt,.jpg,.jpeg,.png"
                onChange={handleFileInputChange}
                disabled={uploading}
                className="hidden"
                id="file-input"
              />
              <Label htmlFor="file-input">
                <Button variant="outline" asChild disabled={uploading}>
                  <span>Browse Files</span>
                </Button>
              </Label>
            </div>
          ) : (
            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <FileText className="h-10 w-10 text-primary mt-1" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                {progress === "idle" && !uploading && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Progress Indicator */}
              {progress !== "idle" && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  {progress === "uploading" && (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-muted-foreground">
                        Uploading file...
                      </span>
                    </>
                  )}
                  {progress === "processing" && (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-muted-foreground">
                        Extracting text...
                      </span>
                    </>
                  )}
                  {progress === "success" && (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-green-600">Upload complete!</span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Title Input */}
          {selectedFile && (
            <div className="space-y-2">
              <Label htmlFor="title">Title (optional)</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Chapter 3 Notes"
                disabled={uploading}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={uploading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || !selectedSubject || uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              "Upload"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
