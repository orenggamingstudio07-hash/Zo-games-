import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../redux/store';
import { MainLayout } from './layout/MainLayout';
import { HeroCarousel } from './home/HeroCarousel';
import { QuickAccess } from './home/QuickAccess';
import { FeaturedGamesSection } from './home/FeaturedGamesSection';
import { TournamentSection } from './home/TournamentSection';
import { TicTacToeGame } from '../games/tic-tac-toe/TicTacToeGame';
import { validateUnityMessage } from './unity/UnityBridge';
import { GameResultModal } from './unity/GameResultModal';

describe('PlayVerse UI & Games', () => {
  it('renders MainLayout with PLAYVERSE branding and navigation', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <MainLayout>
            <div>Content</div>
          </MainLayout>
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getAllByText(/PlayVerse/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('renders HeroCarousel banner and CTA', () => {
    render(
      <MemoryRouter>
        <HeroCarousel
          banners={[
            { id: '1', title: 'Ludo Royal', subtitle: 'Play free', badgeText: 'FREE TO PLAY', ctaText: 'FREE PLAY', redirectPath: '/games/ludo' },
          ]}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Ludo Royal')).toBeInTheDocument();
    expect(screen.getByText('FREE PLAY')).toBeInTheDocument();
  });

  it('allows playing a move in TicTacToeGame', () => {
    render(<TicTacToeGame soundEnabled={false} onFinish={() => {}} />);
    const cells = screen.getAllByRole('button');
    fireEvent.click(cells[0]);
    expect(cells[0]).toHaveTextContent('X');
  });

  it('validates UnityBridge postMessage origin, source, schema, and sessionId', () => {
    const fakeWin = {};
    const valid = validateUnityMessage(
      {
        origin: 'http://localhost:5173',
        source: fakeWin,
        data: {
          type: 'GAME_OVER',
          sessionId: 'PVS-123',
          gameCode: 'MONSTER_SURVIVAL',
          score: 1250,
          level: 3,
          durationSeconds: 95,
          result: 'WIN',
        },
      },
      'http://localhost:5173',
      fakeWin,
      'PVS-123'
    );
    expect(valid).not.toBeNull();
    expect(valid.score).toBe(1250);

    const wrongOrigin = validateUnityMessage(
      { origin: 'https://evil.example', source: fakeWin, data: { type: 'GAME_OVER', sessionId: 'PVS-123' } },
      'http://localhost:5173',
      fakeWin,
      'PVS-123'
    );
    expect(wrongOrigin).toBeNull();

    const wrongSession = validateUnityMessage(
      { origin: 'http://localhost:5173', source: fakeWin, data: { type: 'GAME_OVER', sessionId: 'OTHER' } },
      'http://localhost:5173',
      fakeWin,
      'PVS-123'
    );
    expect(wrongSession).toBeNull();
  });

  it('renders GameResultModal with backend-confirmed data', () => {
    render(
      <GameResultModal
        result={{
          playerName: 'StarGamer 1',
          gameName: 'Monster Survival',
          score: 1250,
          level: 3,
          durationSeconds: 95,
          personalBest: 1500,
          leaderboardPosition: null,
          rewardedDiamonds: 0,
          practiceMode: true,
          result: 'WIN',
        }}
        onPlayAgain={() => {}}
        onBackToLobby={() => {}}
      />
    );
    expect(screen.getByText('VICTORY!')).toBeInTheDocument();
    expect(screen.getByText('1250')).toBeInTheDocument();
    expect(screen.getByText(/Practice Mode/i)).toBeInTheDocument();
  });

  it('renders HeroCarousel empty studio fallback when banners are empty', () => {
    render(
      <MemoryRouter>
        <HeroCarousel banners={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('ZO GAMES STUDIO')).toBeInTheDocument();
  });

  it('renders QuickAccess, FeaturedGamesSection, and TournamentSection with real props', () => {
    render(
      <MemoryRouter>
        <QuickAccess />
        <FeaturedGamesSection
          games={[
            { id: 'g1', gameCode: 'MONSTER_SURVIVAL', name: 'Monster Survival', slug: 'monster-survival', category: 'SURVIVAL', practiceModeOnly: true },
          ]}
        />
        <TournamentSection
          tournaments={[
            { id: 't1', name: 'ZO Open #1', gameCode: 'LUDO', status: 'REGISTRATION_OPEN', rewardPoolDiamonds: 1000, registeredPlayers: 10, maxPlayers: 500 },
          ]}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('All Games')).toBeInTheDocument();
    expect(screen.getByText('Monster Survival')).toBeInTheDocument();
    expect(screen.getByText('ZO Open #1')).toBeInTheDocument();
  });
});
