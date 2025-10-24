import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  MoreVertical,
  Edit,
  Trash2,
  BookOpen,
  FileText,
  BarChart3,
  Target,
} from "lucide-react";
import type { SubjectWithGarden } from "@/types";

interface SubjectCardProps {
  subject: SubjectWithGarden;
  onEdit: (subject: SubjectWithGarden) => void;
  onDelete: (id: string) => void;
}

export default function SubjectCard({
  subject,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  const getPlantEmoji = (state: string) => {
    switch (state) {
      case "seed":
        return "🌱";
      case "sprout":
        return "🌿";
      case "bloom":
        return "🌳";
      case "flourish":
        return "🌲";
      default:
        return "🌱";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3 flex-1">
          <div
            className="h-12 w-12 rounded-lg flex items-center justify-center text-2xl"
            style={{ backgroundColor: subject.color }}
          >
            {subject.icon || "📚"}
          </div>
          <div className="flex-1 min-w-0">
            <Link to={`/subjects/${subject.id}`}>
              <h3 className="font-semibold text-lg hover:text-primary transition-colors truncate">
                {subject.title}
              </h3>
            </Link>
            {subject.exam_board && (
              <Badge variant="secondary" className="mt-1">
                {subject.exam_board.toUpperCase()}
              </Badge>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link
                to={`/subjects/${subject.id}/study-plan`}
                className="cursor-pointer"
              >
                <Target className="mr-2 h-4 w-4" />
                Study Plan
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                to={`/subjects/${subject.id}/analytics`}
                className="cursor-pointer"
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                View Analytics
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(subject)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(subject.id)}
              className="text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        {subject.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {subject.description}
          </p>
        )}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <FileText className="h-4 w-4" />
            <span>{subject.material_count || 0} materials</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="h-4 w-4" />
            <span>{subject.quiz_count || 0} quizzes</span>
          </div>
        </div>
      </CardContent>
      {subject.garden && (
        <CardFooter className="border-t pt-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <span className="text-2xl">
                {getPlantEmoji(subject.garden.plant_state)}
              </span>
              <div>
                <p className="text-sm font-medium">
                  Level {subject.garden.level}
                </p>
                <p className="text-xs text-muted-foreground">
                  {subject.garden.growth_points} points
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">Health</p>
              <p className="text-xs text-muted-foreground">
                {subject.garden.health_percentage}%
              </p>
            </div>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
