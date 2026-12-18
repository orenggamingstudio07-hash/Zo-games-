export const REACT_TO_UNITY_EVENTS = [
  'INITIALIZE_GAME',
  'SET_PLAYER',
  'SET_PLAYER_PROFILE',
  'START_GAME',
  'PAUSE_GAME',
  'RESUME_GAME',
  'RESTART_GAME',
  'SET_SOUND',
  'EXIT_GAME',
];

export const UNITY_TO_REACT_EVENTS = [
  'LOAD_PROGRESS',
  'GAME_READY',
  'GAME_STARTED',
  'SCORE_UPDATED',
  'LEVEL_COMPLETED',
  'GAME_OVER',
  'GAME_COMPLETED',
  'GAME_ERROR',
  'GAME_EXIT',
];

export function validateUnityMessage(event, expectedOrigin, expectedWindow, expectedSessionId) {
  if (!event || event.origin !== expectedOrigin) return null;
  if (expectedWindow && event.source !== expectedWindow) return null;
  const data = event.data;
  if (!data || typeof data !== 'object') return null;
  if (typeof data.type !== 'string' || !UNITY_TO_REACT_EVENTS.includes(data.type)) return null;
  if (expectedSessionId && data.sessionId !== expectedSessionId) return null;

  return {
    type: data.type,
    sessionId: data.sessionId || expectedSessionId || '',
    gameCode: typeof data.gameCode === 'string' ? data.gameCode : '',
    score: Number.isFinite(Number(data.score)) ? Number(data.score) : 0,
    level: Number.isFinite(Number(data.level)) ? Number(data.level) : 1,
    durationSeconds: Number.isFinite(Number(data.durationSeconds)) ? Number(data.durationSeconds) : 0,
    progress: Number.isFinite(Number(data.progress)) ? Number(data.progress) : 0,
    bridgeConnected: Boolean(data.bridgeConnected),
    result: typeof data.result === 'string' ? data.result : '',
    message: typeof data.message === 'string' ? data.message : '',
    code: typeof data.code === 'string' ? data.code : '',
  };
}

export class UnityBridge {
  constructor({ iframeRef, targetOrigin, sessionId, gameCode, onEvent }) {
    this.iframeRef = iframeRef;
    this.targetOrigin = targetOrigin || window.location.origin;
    this.sessionId = sessionId;
    this.gameCode = gameCode;
    this.onEvent = onEvent;
    this._boundHandler = this._handleMessage.bind(this);
  }

  attach() {
    window.addEventListener('message', this._boundHandler);
  }

  detach() {
    window.removeEventListener('message', this._boundHandler);
  }

  _handleMessage(event) {
    const win = this.iframeRef?.current?.contentWindow || null;
    const validated = validateUnityMessage(event, this.targetOrigin, win, this.sessionId);
    if (!validated) return;
    if (typeof this.onEvent === 'function') {
      this.onEvent(validated);
    }
  }

  send(type, payload = {}) {
    if (!REACT_TO_UNITY_EVENTS.includes(type)) return false;
    const win = this.iframeRef?.current?.contentWindow;
    if (!win) return false;
    win.postMessage(
      {
        type,
        sessionId: this.sessionId,
        gameCode: this.gameCode,
        ...payload,
      },
      this.targetOrigin
    );
    return true;
  }

  initializeGame(config) {
    return this.send('INITIALIZE_GAME', { payload: config });
  }

  setPlayer(player) {
    return this.send('SET_PLAYER', { payload: player });
  }

  setPlayerProfile(player) {
    return this.send('SET_PLAYER_PROFILE', { payload: player });
  }

  startGame() {
    return this.send('START_GAME', {});
  }

  pauseGame() {
    return this.send('PAUSE_GAME', {});
  }

  resumeGame() {
    return this.send('RESUME_GAME', {});
  }

  restartGame() {
    return this.send('RESTART_GAME', {});
  }

  setSound(enabled) {
    return this.send('SET_SOUND', { enabled: Boolean(enabled) });
  }

  exitGame() {
    return this.send('EXIT_GAME', {});
  }
}
