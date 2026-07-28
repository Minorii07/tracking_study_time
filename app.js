(function () {
  "use strict";

  var STORAGE_KEY = "studyTimerState";
  var FACE_SIZE = 280;
  var CENTER = FACE_SIZE / 2;
  var TICK_RADIUS = 122;
  var LAP_SECONDS = 3600; // 1周 = 1時間で色が満ちる

  var clockFace = document.getElementById("clockFace");
  var clockWrap = document.getElementById("clockWrap");
  var ticksEl = document.getElementById("ticks");
  var timeMainEl = document.getElementById("timeMain");
  var timeSubEl = document.getElementById("timeSub");
  var toggleBtn = document.getElementById("toggleBtn");
  var resetBtn = document.getElementById("resetBtn");

  var state = loadState();
  var tickTimer = null;

  buildTicks();
  render();
  startClockTicker();

  toggleBtn.addEventListener("click", onToggle);
  resetBtn.addEventListener("click", onReset);

  // タッチ端末でも指を置いている間だけ見えるように
  clockWrap.addEventListener("touchstart", function () {
    clockWrap.classList.add("touch-active");
  });
  clockWrap.addEventListener("touchend", function () {
    clockWrap.classList.remove("touch-active");
  });

  function buildTicks() {
    for (var i = 0; i < 12; i++) {
      var deg = i * 30;
      var rad = (deg * Math.PI) / 180;
      var x = CENTER + TICK_RADIUS * Math.sin(rad);
      var y = CENTER - TICK_RADIUS * Math.cos(rad);

      var tick = document.createElement("div");
      tick.className = "tick";
      tick.style.left = x + "px";
      tick.style.top = y + "px";
      tick.style.transform = "translate(-50%, -50%) rotate(" + deg + "deg)";
      ticksEl.appendChild(tick);
    }
  }

  function loadState() {
    var today = todayKey();
    var raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      raw = null;
    }

    if (!raw || raw.day !== today) {
      return { day: today, accumulatedSeconds: 0, isRunning: false, startedAt: null };
    }
    return raw;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function getElapsedSeconds() {
    var extra = 0;
    if (state.isRunning && state.startedAt) {
      extra = (Date.now() - state.startedAt) / 1000;
    }
    return state.accumulatedSeconds + extra;
  }

  function onToggle() {
    if (state.isRunning) {
      state.accumulatedSeconds = getElapsedSeconds();
      state.isRunning = false;
      state.startedAt = null;
    } else {
      state.isRunning = true;
      state.startedAt = Date.now();
    }
    saveState();
    render();
  }

  function onReset() {
    var ok = window.confirm("今日の勉強時間をリセットしますか？");
    if (!ok) return;
    state = { day: todayKey(), accumulatedSeconds: 0, isRunning: false, startedAt: null };
    saveState();
    render();
  }

  function startClockTicker() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(function () {
      var today = todayKey();
      if (state.day !== today) {
        state = { day: today, accumulatedSeconds: 0, isRunning: state.isRunning, startedAt: state.isRunning ? Date.now() : null };
        saveState();
      }
      render();
    }, 1000);
  }

  function render() {
    var elapsed = getElapsedSeconds();
    var lapProgress = (elapsed % LAP_SECONDS) / LAP_SECONDS;
    clockFace.style.setProperty("--progress", lapProgress * 360 + "deg");

    timeMainEl.textContent = formatClock(elapsed);
    timeSubEl.textContent = "今日の合計 " + formatMinutesLabel(elapsed);

    toggleBtn.textContent = state.isRunning ? "一時停止" : "開始";
    toggleBtn.classList.toggle("is-running", state.isRunning);
  }

  function formatClock(totalSeconds) {
    var s = Math.floor(totalSeconds);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    if (h > 0) {
      return h + ":" + pad(m) + ":" + pad(sec);
    }
    return pad(m) + ":" + pad(sec);
  }

  function formatMinutesLabel(totalSeconds) {
    var totalMinutes = Math.floor(totalSeconds / 60);
    var h = Math.floor(totalMinutes / 60);
    var m = totalMinutes % 60;
    if (h > 0) {
      return h + "時間" + m + "分";
    }
    return m + "分";
  }

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }
})();
