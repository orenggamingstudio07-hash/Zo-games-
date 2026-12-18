using UnityEngine;
using UnityEngine.SceneManagement;

namespace PlayVerse
{
    public class GameSessionController : MonoBehaviour
    {
        private float _sessionStartTime;
        private int _currentScore;
        private int _currentLevel = 1;
        private bool _sessionActive;

        private void OnEnable()
        {
            if (PlayVerseManager.Instance == null) return;
            PlayVerseManager.Instance.OnStartRequested += HandleStart;
            PlayVerseManager.Instance.OnRestartRequested += HandleRestart;
            PlayVerseManager.Instance.OnExitRequested += HandleExit;
        }

        private void OnDisable()
        {
            if (PlayVerseManager.Instance == null) return;
            PlayVerseManager.Instance.OnStartRequested -= HandleStart;
            PlayVerseManager.Instance.OnRestartRequested -= HandleRestart;
            PlayVerseManager.Instance.OnExitRequested -= HandleExit;
        }

        private void HandleStart()
        {
            _sessionStartTime = Time.realtimeSinceStartup;
            _currentScore = 0;
            _currentLevel = 1;
            _sessionActive = true;
        }

        private void HandleRestart()
        {
            Time.timeScale = 1f;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
            HandleStart();
        }

        private void HandleExit()
        {
            _sessionActive = false;
        }

        public void ReportScore(int score)
        {
            _currentScore = Mathf.Max(0, score);
            PlayVerseManager.Instance?.EmitEvent("SCORE_UPDATED", _currentScore, _currentLevel, ElapsedSeconds(), "");
        }

        public void ReportLevelCompleted(int completedLevel, int score)
        {
            _currentLevel = Mathf.Max(1, completedLevel);
            _currentScore = Mathf.Max(0, score);
            PlayVerseManager.Instance?.EmitEvent("LEVEL_COMPLETED", _currentScore, _currentLevel, ElapsedSeconds(), "");
        }

        public void ReportGameOver(bool won, int finalScore, int level)
        {
            if (!_sessionActive) return;
            _sessionActive = false;
            _currentScore = Mathf.Max(0, finalScore);
            _currentLevel = Mathf.Max(1, level);
            string eventType = won ? "GAME_COMPLETED" : "GAME_OVER";
            string result = won ? "WIN" : "LOSS";
            PlayVerseManager.Instance?.EmitEvent(eventType, _currentScore, _currentLevel, ElapsedSeconds(), result);
        }

        public void ReportError(string errorMessage)
        {
            PlayVerseManager.Instance?.EmitEvent("GAME_ERROR", _currentScore, _currentLevel, ElapsedSeconds(), "", errorMessage);
        }

        private int ElapsedSeconds()
        {
            return Mathf.Max(1, Mathf.RoundToInt(Time.realtimeSinceStartup - _sessionStartTime));
        }
    }
}
