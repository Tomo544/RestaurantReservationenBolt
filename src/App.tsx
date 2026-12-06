import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import RestaurantDetailPage from '@/pages/RestaurantDetailPage';
import LoginPage from '@/pages/LoginPage';
import AdminDashboardPage from '@/pages/AdminDashboardPage';

function NotFoundPage() {
  return (
    <main className="container-app py-24 text-center">
      <h1 className="text-3xl font-semibold text-ink-900">Seite nicht gefunden</h1>
      <p className="mt-2 text-sm text-ink-600">Diese Seite existiert leider nicht.</p>
      <Link to="/" className="btn-primary mt-6">
        Zur Übersicht
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/restaurant/:slug" element={<RestaurantDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
