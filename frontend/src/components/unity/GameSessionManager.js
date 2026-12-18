import { api } from '../../services/api';

export class GameSessionManager {
  constructor(gameCode) {
    this.gameCode = (gameCode || '').toUpperCase();
    this.sessionId = null;
    this.heartbeatTimer = null;
    this.latestScore = 0;
    this.latestLevel = 1;
    this.finished = false;
  }

  async fetchConfig() {
    const { data } = await api.get(`/unity/games/${this.gameCode}/config`);
    return data?.data;
  }

  async startSession() {
    this.finished = false;
    this.latestScore = 0;
    this.latestLevel = 1;
    const { data } = await api.post('/game-sessions/start', { gameCode: this.gameCode });
    const session = data?.data;
    this.sessionId = session?.sessionId || null;
    return session;
  }

  startHeartbeat(intervalMs = 25000) {
    this.stopHeartbeat();
    this.heartbeatTimer = window.setInterval(() => {
      if (!this.sessionId || this.finished) return;
      api
        .post(`/game-sessions/${this.sessionId}/heartbeat`, {
          status: 'PLAYING',
          score: this.latestScore,
          level: this.latestLevel,
        })
        .catch(() => {});
    }, intervalMs);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  updateProgress(score, level) {
    if (Number.isFinite(score)) this.latestScore = Math.max(this.latestScore, score);
    if (Number.isFinite(level)) this.latestLevel = Math.max(this.latestLevel, level);
  }

  async sendStatusHeartbeat(status) {
    if (!this.sessionId || this.finished) return;
    try {
      await api.post(`/game-sessions/${this.sessionId}/heartbeat`, {
        status,
        score: this.latestScore,
        level: this.latestLevel,
      });
    } catch {
      // Non-fatal
    }
  }

  async finishSession({ score, level, durationSeconds, result }) {
    if (!this.sessionId || this.finished) return null;
    this.finished = true;
    this.stopHeartbeat();
    const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${this.sessionId}-${Date.now()}`;
    const { data } = await api.post(
      `/game-sessions/${this.sessionId}/finish`,
      {
        score: Number(score || 0),
        level: Number(level || 1),
        durationSeconds: Number(durationSeconds || 1),
        result: result || 'COMPLETED',
        idempotencyKey,
      },
      { headers: { 'X-Idempotency-Key': idempotencyKey } }
    );
    return data?.data;
  }

  async exitSession() {
    this.stopHeartbeat();
    if (!this.sessionId || this.finished) return;
    this.finished = true;
    try {
      await api.post(`/game-sessions/${this.sessionId}/exit`, {
        score: this.latestScore,
        level: this.latestLevel,
      });
    } catch {
      // Best-effort exit notification
    }
  }

  async fetchHistory() {
    const { data } = await api.get(`/game-sessions/history?gameCode=${encodeURIComponent(this.gameCode)}`);
    return data?.data || [];
  }

  async fetchLeaderboard() {
    const { data } = await api.get(`/leaderboards/${encodeURIComponent(this.gameCode)}`);
    return data?.data || { entries: [], practiceModeOnly: true };
  }

  dispose() {
    this.stopHeartbeat();
  }
}
