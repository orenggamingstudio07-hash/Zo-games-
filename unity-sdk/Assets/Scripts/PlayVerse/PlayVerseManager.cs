using System;
using System.Runtime.InteropServices;
using UnityEngine;

namespace PlayVerse
{
    [Serializable]
    public class PlayVerseEventPayload
    {
        public string type;
        public string sessionId;
        public string gameCode;
        public int score;
        public int level;
        public int durationSeconds;
        public string result;
        public string message;
    }

    [Serializable]
    public class PlayerInfoPayload
    {
        public string playerId;
        public string displayName;
        public string avatarUrl;
    }

    [Serializable]
    public class InitGamePayload
    {
        public string sessionId;
        public string gameCode;
        public string version;
        public bool soundEnabled;
    }

    public class PlayVerseManager : MonoBehaviour
    {
        public static PlayVerseManager Instance { get; private set; }

        [DllImport("__Internal")]
        private static extern void PlayVerse_SendEvent(string json);

        public string SessionId { get; private set; } = "";
        public string GameCode { get; private set; } = "MONSTER_SURVIVAL";
        public PlayerInfoPayload CurrentPlayer { get; private set; }

        public event Action<InitGamePayload> OnGameInitialized;
        public event Action<PlayerInfoPayload> OnPlayerUpdated;
        public event Action OnStartRequested;
        public event Action OnPauseRequested;
        public event Action OnResumeRequested;
        public event Action OnRestartRequested;
        public event Action<bool> OnSoundChanged;
        public event Action OnExitRequested;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        private void Start()
        {
            EmitEvent("GAME_READY", 0, 1, 0, "");
        }

        // Called from React -> Unity SendMessage
        public void OnInitializeGame(string json)
        {
            var data = JsonUtility.FromJson<InitGamePayload>(json);
            if (data != null)
            {
                SessionId = data.sessionId;
                if (!string.IsNullOrEmpty(data.gameCode)) GameCode = data.gameCode;
                AudioListener.volume = data.soundEnabled ? 1f : 0f;
                OnGameInitialized?.Invoke(data);
            }
        }

        public void OnSetPlayer(string json)
        {
            CurrentPlayer = JsonUtility.FromJson<PlayerInfoPayload>(json);
            if (CurrentPlayer != null) OnPlayerUpdated?.Invoke(CurrentPlayer);
        }

        public void OnStartGame(string json)
        {
            OnStartRequested?.Invoke();
            EmitEvent("GAME_STARTED", 0, 1, 0, "");
        }

        public void OnPauseGame(string _)
        {
            Time.timeScale = 0f;
            OnPauseRequested?.Invoke();
        }

        public void OnResumeGame(string _)
        {
            Time.timeScale = 1f;
            OnResumeRequested?.Invoke();
        }

        public void OnRestartGame(string _)
        {
            Time.timeScale = 1f;
            OnRestartRequested?.Invoke();
        }

        public void OnSetSound(string enabledFlag)
        {
            bool enabled = enabledFlag == "1" || string.Equals(enabledFlag, "true", StringComparison.OrdinalIgnoreCase);
            AudioListener.volume = enabled ? 1f : 0f;
            OnSoundChanged?.Invoke(enabled);
        }

        public void OnExitGame(string _)
        {
            Time.timeScale = 1f;
            OnExitRequested?.Invoke();
            EmitEvent("GAME_EXIT", 0, 1, 0, "EXITED");
        }

        public void EmitEvent(string eventType, int score, int level, int durationSeconds, string result, string message = "")
        {
            var payload = new PlayVerseEventPayload
            {
                type = eventType,
                sessionId = SessionId,
                gameCode = GameCode,
                score = score,
                level = level,
                durationSeconds = durationSeconds,
                result = result,
                message = message
            };
            string json = JsonUtility.ToJson(payload);
#if UNITY_WEBGL && !UNITY_EDITOR
            PlayVerse_SendEvent(json);
#else
            Debug.Log("[PlayVerseManager] Event: " + json);
#endif
        }
    }
}
