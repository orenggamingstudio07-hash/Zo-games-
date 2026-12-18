(function (global) {
  'use strict';

  var params = new URLSearchParams(global.location ? global.location.search : '');
  var sessionId = params.get('sessionId') || '';
  var gameCode = params.get('gameCode') || '';
  var parentOrigin = global.location ? global.location.origin : '*';

  if (typeof document !== 'undefined' && document.referrer) {
    try {
      parentOrigin = new URL(document.referrer).origin;
    } catch (e) {
      // Fallback to current origin
    }
  }

  var handlers = {};
  var bridgeConnected = false;

  function emit(type, extra) {
    if (!type || !global.parent || global.parent === global) return;
    bridgeConnected = true;
    var payload = Object.assign(
      {
        type: String(type),
        gameCode: gameCode,
        sessionId: sessionId,
        bridgeConnected: true,
        timestamp: Date.now(),
      },
      extra || {}
    );
    try {
      global.parent.postMessage(payload, parentOrigin);
    } catch (err) {
      // Ignore postMessage origin errors when standalone
    }
  }

  function on(eventType, fn) {
    if (!eventType || typeof fn !== 'function') return;
    handlers[eventType] = fn;
  }

  function handleMessage(event) {
    if (parentOrigin !== '*' && event.origin !== parentOrigin) return;
    if (global.parent && event.source !== global.parent) return;

    var msg = event.data;
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;
    if (sessionId && msg.sessionId && msg.sessionId !== sessionId) return;

    var fn = handlers[msg.type];
    if (typeof fn === 'function') {
      try {
        fn(msg);
      } catch (err) {
        emit('GAME_ERROR', { message: err && err.message ? err.message : 'HTML5 SDK handler error' });
      }
    }
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('message', handleMessage);
    global.addEventListener('error', function (ev) {
      emit('GAME_ERROR', {
        message: ev && ev.message ? ev.message : 'HTML5 game runtime error',
      });
    });
    global.addEventListener('unhandledrejection', function (ev) {
      var reason = ev && ev.reason;
      var msg = reason && reason.message ? reason.message : typeof reason === 'string' ? reason : 'Unhandled promise rejection';
      emit('GAME_ERROR', { message: msg });
    });
  }

  global.PlayVerseSDK = {
    sessionId: sessionId,
    gameCode: gameCode,
    parentOrigin: parentOrigin,
    isEmbedded: Boolean(global.parent && global.parent !== global),
    isBridgeConnected: function () {
      return bridgeConnected;
    },
    emit: emit,
    on: on,
  };
})(typeof window !== 'undefined' ? window : this);
