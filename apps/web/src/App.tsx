import { Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer.js';
import { NavBar } from './components/NavBar.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { AuthProvider } from './hooks/useAuth.js';
import { AnalyticsPage } from './pages/AnalyticsPage.js';
import { DocumentPage } from './pages/DocumentPage.js';
import { EngineeringPage } from './pages/EngineeringPage.js';
import { HomePage } from './pages/HomePage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { SearchPage } from './pages/SearchPage.js';
import { UploadPage } from './pages/UploadPage.js';

export function App() {
  return (
    <AuthProvider>
      <NavBar />
      <main className="app-main">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <UploadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/search"
            element={
              <ProtectedRoute>
                <SearchPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/engineering"
            element={
              <ProtectedRoute>
                <EngineeringPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents/:id"
            element={
              <ProtectedRoute>
                <DocumentPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </AuthProvider>
  );
}
