import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/Home/HomePage';
import GamePage from './pages/Game/GamePage';
import WorldsPage from './pages/Worlds/WorldsPage';
import LevelsPage from './pages/Levels/LevelsPage';
import LeaderboardPage from './pages/Leaderboard/LeaderboardPage';
import ProfilePage from './pages/Profile/ProfilePage';
import SettingsPage from './pages/Settings/SettingsPage';
import { useGameStore } from './store/gameStore';

export default function App() {
  const ensureSession = useGameStore((s) => s.ensureSession);

  useEffect(() => {
    ensureSession().catch(() => {});
  }, [ensureSession]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/auth" element={<Navigate to="/home" replace />} />
        <Route path="/play/:levelNumber" element={<GamePage />} />
        <Route path="/worlds" element={<WorldsPage />} />
        <Route path="/levels/:worldNumber" element={<LevelsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
