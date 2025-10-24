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
import { FileQuestion, MoreVertical, Play, Trash2, Edit } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";
import type { Quiz } from "@/types";

interface QuizCardProps {
  quiz: Quiz;
  onDelete?: (id: string) => void;
  onEdit?: (quiz: Quiz) => void;
}

export default function QuizCard({ quiz, onDelete, onEdit }: QuizCardProps) {
  const navigate = useNavigate();

  // Get difficulty badge color
  const getDifficultyColor = () => {
    switch (quiz.difficulty) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Get difficulty label
  const getDifficultyLabel = () => {
    return quiz.difficulty.charAt(0).toUpperCase() + quiz.difficulty.slice(1);
  };

  // Handle start quiz
  const handleStartQuiz = () => {
    navigate(`/quiz/${quiz.id}`);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <FileQuestion className="h-6 w-6 text-primary mt-1" />
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base truncate">{quiz.title}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge
                  variant="secondary"
                  className={`text-xs ${getDifficultyColor()}`}
                >
                  {getDifficultyLabel()}
                </Badge>
                <span className="text-xs flex items-center gap-1">
                  <FileQuestion className="h-3 w-3" />
                  {quiz.total_questions} questions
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
              <DropdownMenuItem onClick={handleStartQuiz}>
                <Play className="mr-2 h-4 w-4" />
                Start Quiz
              </DropdownMenuItem>
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(quiz)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(quiz.id)}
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
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Created {formatDistanceToNow(new Date(quiz.created_at))} ago
          </div>
          <Button onClick={handleStartQuiz} size="sm">
            <Play className="mr-2 h-4 w-4" />
            Start
          </Button>
        </div>

        {/* Cognitive Mix Display */}
        {quiz.cognitive_mix && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs font-medium mb-2">Cognitive Mix:</p>
            <div className="flex gap-2 text-xs">
              <span className="text-muted-foreground">
                Recall: {quiz.cognitive_mix.recall}%
              </span>
              <span className="text-muted-foreground">
                Understanding: {quiz.cognitive_mix.understanding}%
              </span>
              <span className="text-muted-foreground">
                Application: {quiz.cognitive_mix.application}%
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
