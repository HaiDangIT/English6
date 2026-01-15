import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import ErrorBoundary from "./components/ErrorBoundary";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import GradesPage from "./pages/Grades/GradesPage";
import BooksPage from "./pages/Books/BooksPage";
import UnitsPage from "./pages/Units/UnitsPage";
import LessonsPage from "./pages/Lessons/LessonsPage";
import QuestionsPage from "./pages/Questions/QuestionsPage";
import CategoriesPage from "./pages/Categories/CategoriesPage";
import UsersPage from "./pages/Users/UsersPage";
import AchievementsPage from "./pages/Achievements/AchievementsPage";
import ListeningPage from "./pages/Listening/ListeningPage";
import VocabulariesPage from "./pages/Vocabularies/VocabulariesPage";
import ReadingPage from "./pages/Reading/ReadingPage";
import RolesPage from "./pages/Roles/RolesPage";
import ClaimsPage from "./pages/Claims/ClaimsPage";
import GrammarPage from "./pages/Grammar/GrammarPage";
import SpeakingPage from "./pages/Speaking/SpeakingPage";
import WritingPage from "./pages/Writing/WritingPage";
import "./App.css";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="grades" element={<GradesPage />} />
              <Route path="books" element={<BooksPage />} />
              <Route path="units" element={<UnitsPage />} />
              <Route path="lessons" element={<LessonsPage />} />
              <Route path="questions" element={<QuestionsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="listening" element={<ListeningPage />} />
              <Route path="vocabularies" element={<VocabulariesPage />} />
              <Route path="reading" element={<ReadingPage />} />
              <Route path="grammar" element={<GrammarPage />} />
              <Route path="speaking" element={<SpeakingPage />} />
              <Route path="writing" element={<WritingPage />} />
              <Route path="roles" element={<RolesPage />} />
              <Route path="claims" element={<ClaimsPage />} />
            </Route>

            <Route path="/" element={<Navigate to="/admin" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
