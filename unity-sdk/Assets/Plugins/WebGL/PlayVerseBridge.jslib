mergeInto(LibraryManager.library, {
  PlayVerse_SendEvent: function (jsonPtr) {
    var jsonStr = UTF8ToString(jsonPtr);
    if (typeof window.PlayVerseEmit === 'function') {
      window.PlayVerseEmit(jsonStr);
    } else if (window.parent && window.parent !== window) {
      try {
        var parsed = JSON.parse(jsonStr);
        window.parent.postMessage(parsed, window.location.origin);
      } catch (e) {
        console.error('[PlayVerseBridge] Failed to parse event JSON', e);
      }
    }
  },

  PlayVerse_IsWebGLReady: function () {
    return typeof window.PlayVerseEmit === 'function' ? 1 : 0;
  }
});
