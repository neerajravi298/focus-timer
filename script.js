const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const STORAGE_KEY = "focus_timer_sessions_v1";

// App state
let mode = "focus"; // "focus" or "break"
let secondsLeft = FOCUS_SECONDS;
let intervalId = null; // Stores the active setInterval ID so we can pause/stop it
let completedSessions = loadSessions();

// DOM elements
const modeBadge = document.getElementById("mode-badge");
const focusModeBtn = document.getElementById("focus-mode-btn");
const breakModeBtn = document.getElementById("break-mode-btn");
const timeDisplay = document.getElementById("time-display");
const statusText = document.getElementById("status-text");
const startPauseBtn = document.getElementById("start-pause-btn");
const resetBtn = document.getElementById("reset-btn");
const sessionCount = document.getElementById("session-count");
const clearStatsBtn = document.getElementById("clear-stats-btn");
const clockRing = document.querySelector(".clock-ring");

function loadSessions() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? Number(saved) || 0 : 0;
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, String(completedSessions));
}

// Formats 1500 seconds into "25:00"
function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const paddedMins = String(mins).padStart(2, "0");
  const paddedSecs = String(secs).padStart(2, "0");
  return `${paddedMins}:${paddedSecs}`;
}

// Updates text, colors, and the circular progress ring on screen
function updateUI() {
  const totalForMode = mode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;
  const progressPercent = (secondsLeft / totalForMode) * 100;

  timeDisplay.textContent = formatTime(secondsLeft);
  document.title = `${formatTime(secondsLeft)} — Focus Timer`;
  sessionCount.textContent = String(completedSessions);
  clockRing.style.setProperty("--progress", `${progressPercent}%`);

  if (mode === "focus") {
    document.body.classList.remove("break-mode");
    modeBadge.textContent = "FOCUS SESSION";
    focusModeBtn.classList.add("active");
    breakModeBtn.classList.remove("active");
  } else {
    document.body.classList.add("break-mode");
    modeBadge.textContent = "SHORT BREAK";
    breakModeBtn.classList.add("active");
    focusModeBtn.classList.remove("active");
  }

  if (intervalId !== null) {
    startPauseBtn.textContent = "Pause";
    statusText.textContent = mode === "focus" ? "Timer running — stay focused" : "Break running — relax";
  } else {
    startPauseBtn.textContent = "Start";
    statusText.textContent = secondsLeft === totalForMode ? "Ready to start" : "Paused";
  }
}

function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
}

function startTimer() {
  if (intervalId !== null) return; // Already running

  intervalId = setInterval(() => {
    secondsLeft -= 1;

    if (secondsLeft <= 0) {
      stopTimer();
      secondsLeft = 0;

      if (mode === "focus") {
        completedSessions += 1;
        saveSessions();
      }
    }

    updateUI();
  }, 1000);

  updateUI();
}

function switchMode(newMode) {
  stopTimer();
  mode = newMode;
  secondsLeft = mode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;
  updateUI();
}

function resetTimer() {
  stopTimer();
  secondsLeft = mode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;
  updateUI();
}

// Button event listeners
startPauseBtn.addEventListener("click", () => {
  if (intervalId !== null) {
    stopTimer();
    updateUI();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener("click", resetTimer);
focusModeBtn.addEventListener("click", () => switchMode("focus"));
breakModeBtn.addEventListener("click", () => switchMode("break"));

clearStatsBtn.addEventListener("click", () => {
  completedSessions = 0;
  saveSessions();
  updateUI();
});

// Initialize display on load
updateUI();