const ALLOWED_EVENTS = new Set([
  'LOAD_PROGRESS',
  'GAME_READY',
  'GAME_STARTED',
  'GAME_PAUSED',
  'GAME_RESUMED',
  'SCORE_UPDATED',
  'LEVEL_COMPLETED',
  'GAME_OVER',
  'GAME_COMPLETED',
  'GAME_RESTARTED',
  'GAME_ERROR',
  'GAME_EXIT',
]);

export class HTML5GameBridge {
  constructor({ iframeRef, sessionId, gameCode, targetOrigin, onEvent }) {
    this.iframeRef = iframeRef;
    this.sessionId = sessionId;
    this.gameCode = gameCode;
    this.targetOrigin = targetOrigin || window.location.origin;
    this.onEvent = onEvent;
    this.ready = false;
    this.bridgeConnected = false;
    this._boundListener = this._handleMessage.bind(this);
  }

  attach() {
    window.addEventListener('message', this._boundListener);
  }

  detach() {
    window.removeEventListener('message', this._boundListener);
  }

  _handleMessage(event) {
    const win = this.iframeRef.current?.contentWindow;
    if (!win || event.source !== win) return;
    if (event.origin !== this.targetOrigin) return;

    const data = event.data;
    if (!data || typeof data !== 'object') return;
    if (!ALLOWED_EVENTS.has(data.type)) return;
    if (this.sessionId && data.sessionId && data.sessionId !== this.sessionId) return;
    if (this.gameCode && data.gameCode && data.gameCode !== this.gameCode) return;

    if (data.bridgeConnected) {
      this.bridgeConnected = true;
    }
    if (data.type === 'GAME_READY') {
      this.ready = true;
    }
    this.onEvent?.(data);
  }

  post(type, payload = {}) {
    const win = this.iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type,
        sessionId: this.sessionId,
        gameCode: this.gameCode,
        ...payload,
      },
      this.targetOrigin
    );
  }

  initializeGame(configPayload) {
    this.post('INITIALIZE_GAME', { payload: configPayload });
  }

  setPlayer(player) {
    const profile = {
      id: player?.id,
      username: player?.username,
      displayName: player?.displayName || player?.username,
    };
    this.post('SET_PLAYER_PROFILE', { payload: profile });
  }

  startGame(extra = {}) {
    this.post('START_GAME', { payload: extra });
  }

  pauseGame() {
    this.post('PAUSE_GAME');
  }

  resumeGame() {
    this.post('RESUME_GAME');
  }

  restartGame() {
    if (this.bridgeConnected) {
      this.post('RESTART_GAME');
    } else if (this.iframeRef.current?.contentWindow) {
      try {
        this.iframeRef.current.contentWindow.location.reload();
      } catch {
        const src = this.iframeRef.current.src;
        this.iframeRef.current.src = src;
      }
    }
  }

  setSound(enabled) {
    this.post('SET_SOUND', { enabled: Boolean(enabled) });
  }

  exitGame() {
    this.post('EXIT_GAME');
  }
}
