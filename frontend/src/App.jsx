import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { HomePage } from './pages/HomePage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { GamesPage, GameDetailsPage } from './pages/GamesAndDetailsPages';
import { PlayGamePage } from './pages/PlayGamePage';
import {
  WalletPage,
  ChatPage,
  TournamentsPage,
  AstroPage,
  LiveTvPage,
  SimpleInfoPage,
  ProfilePage,
} from './pages/FeaturePages';

const DesignSystemPreview = import.meta.env.DEV
  ? lazy(() => import('./pages/DesignSystemPreview'))
  : null;

function Protected({ children }) {
  const token = useSelector((s) => s.auth.token);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/games" element={<GamesPage />} />
        <Route path="/games/:slug" element={<GameDetailsPage />} />
        <Route path="/play/:gameCode" element={<PlayGamePage />} />
        <Route path="/tournaments" element={<TournamentsPage />} />
        <Route path="/leaderboard" element={<SimpleInfoPage title="Leaderboards" endpoint="/leaderboards/all-time" />} />
        <Route path="/astro" element={<AstroPage />} />
        <Route path="/live-tv" element={<LiveTvPage />} />
        <Route path="/support" element={<SimpleInfoPage title="Help & Support" />} />
        <Route path="/wallet" element={<Protected><WalletPage /></Protected>} />
        <Route path="/rewards" element={<Protected><WalletPage /></Protected>} />
        <Route path="/chat" element={<Protected><ChatPage /></Protected>} />
        <Route path="/friends" element={<Protected><SimpleInfoPage title="Friends" endpoint="/friends" /></Protected>} />
        <Route path="/notifications" element={<Protected><SimpleInfoPage title="Notifications" endpoint="/notifications" /></Protected>} />
        <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
        {import.meta.env.DEV && DesignSystemPreview && (
          <Route
            path="/dev/design-system"
            element={
              <Suspense fallback={<div className="min-h-screen bg-zo-bg" />}>
                <DesignSystemPreview />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
