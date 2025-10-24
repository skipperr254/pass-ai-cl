import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Image as ImageIcon,
  File,
  MoreVertical,
  Download,
  Trash2,
  Eye,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Material } from "@/types";

interface MaterialCardProps {
  material: Material;
  onDelete?: (id: string) => void;
  onView?: (material: Material) => void;
}

export default function MaterialCard({
  material,
  onDelete,
  onView,
}: MaterialCardProps) {
  // Get file icon based on type
  const getFileIcon = () => {
    const fileType = (material.file_type || "").toLowerCase();
    if (fileType.includes("pdf")) {
      return <FileText className="h-6 w-6 text-red-500" />;
    } else if (fileType.includes("word") || fileType.includes("document")) {
      return <FileText className="h-6 w-6 text-blue-500" />;
    } else if (
      fileType.includes("presentation") ||
      fileType.includes("powerpoint")
    ) {
      return <FileText className="h-6 w-6 text-orange-500" />;
    } else if (fileType.includes("image")) {
      return <ImageIcon className="h-6 w-6 text-green-500" />;
    } else {
      return <File className="h-6 w-6 text-gray-500" />;
    }
  };

  // Get file type label
  const getFileTypeLabel = () => {
    const fileType = (material.file_type || "").toLowerCase();
    if (fileType.includes("pdf")) return "PDF";
    if (fileType.includes("word") || fileType.includes("document"))
      return "Word";
    if (fileType.includes("presentation") || fileType.includes("powerpoint"))
      return "PowerPoint";
    if (fileType.includes("image/png")) return "PNG";
    if (fileType.includes("image/jpeg") || fileType.includes("image/jpg"))
      return "JPEG";
    if (fileType.includes("text")) return "Text";
    return "File";
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Handle download
  const handleDownload = () => {
    if (material.file_url) {
      window.open(material.file_url, "_blank");
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="mt-1">{getFileIcon()}</div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base truncate">
                {material.title}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {getFileTypeLabel()}
                </Badge>
                <span className="text-xs">
                  {formatFileSize(material.file_size || 0)}
                </span>
              </CardDescription>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onView && (
                <DropdownMenuItem onClick={() => onView(material)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(material.id)}
                  className="text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="text-xs text-muted-foreground">
          Uploaded {formatDistanceToNow(new Date(material.created_at))} ago
        </div>
        {material.extracted_text && (
          <div className="mt-2 text-xs text-muted-foreground line-clamp-2">
            {material.extracted_text.substring(0, 150)}
            {material.extracted_text.length > 150 ? "..." : ""}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
