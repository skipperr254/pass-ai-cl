import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SignInPage from "@/pages/SignInPage";
import SignUpPage from "@/pages/SignUpPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import DashboardPage from "@/pages/DashboardPage";
import SubjectsPage from "@/pages/SubjectsPage";
import MaterialsPage from "@/pages/MaterialsPage";
import QuizzesPage from "@/pages/QuizzesPage";
import QuizStartPage from "@/pages/QuizStartPage";
import QuizTakingPage from "@/pages/QuizTakingPage";
import QuizResultsPage from "@/pages/QuizResultsPage";
import GardensPage from "@/pages/GardensPage";
import SubjectAnalyticsPage from "@/pages/SubjectAnalyticsPage";
import StudyPlanPage from "@/pages/StudyPlanPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Navigate to="/subjects" replace />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route
              path="/subjects/:subjectId/analytics"
              element={<SubjectAnalyticsPage />}
            />
            <Route
              path="/subjects/:subjectId/study-plan"
              element={<StudyPlanPage />}
            />
            <Route path="/materials" element={<MaterialsPage />} />
            <Route path="/quizzes" element={<QuizzesPage />} />
            <Route path="/gardens" element={<GardensPage />} />

            {/* Quiz routes */}
            <Route path="/quiz/:quizId" element={<QuizStartPage />} />
            <Route
              path="/quiz/:quizId/take/:attemptId"
              element={<QuizTakingPage />}
            />
            <Route
              path="/quiz/:quizId/results/:attemptId"
              element={<QuizResultsPage />}
            />
            {/* More protected routes will be added here */}
          </Route>

          {/* Catch all - redirect to subjects */}
          <Route path="*" element={<Navigate to="/subjects" replace />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
