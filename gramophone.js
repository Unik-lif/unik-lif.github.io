(() => {
  const SCRIPT_EL =
    document.currentScript ||
    Array.from(document.scripts).find((s) => s.src && s.src.includes("gramophone.js"));
  const BASE_URL = (SCRIPT_EL && SCRIPT_EL.src) || `${window.location.origin}/`;
  const resolveAsset = (rel) => new URL(rel, BASE_URL).href;

  const TRACKS = [
    {
      title: "Fugue in G minor",
      meta: "Bach · BWV 861",
      short: "BWV 861",
      credit: "J. S. Bach — Fugue No. 16 in G minor, BWV 861 (Kimiko Ishizaka, CC0)",
      src: resolveAsset("audio/bach-fugue-g-minor-bwv861.mp3"),
    },
    {
      title: "Winter · I. Allegro",
      meta: "Vivaldi · RV 297",
      short: "RV 297 · I",
      credit: "Antonio Vivaldi — Winter, I. Allegro non molto, RV 297 (John Harrison, CC BY-SA 4.0)",
      src: resolveAsset("audio/vivaldi-winter-1-allegro.mp3"),
    },
    {
      title: "Winter · II. Largo",
      meta: "Vivaldi · RV 297",
      short: "RV 297 · II",
      credit: "Antonio Vivaldi — Winter, II. Largo, RV 297 (John Harrison, CC BY-SA 4.0)",
      src: resolveAsset("audio/vivaldi-winter-2-largo.mp3"),
    },
    {
      title: "Winter · III. Allegro",
      meta: "Vivaldi · RV 297",
      short: "RV 297 · III",
      credit: "Antonio Vivaldi — Winter, III. Allegro, RV 297 (John Harrison, CC BY-SA 4.0)",
      src: resolveAsset("audio/vivaldi-winter-3-allegro.mp3"),
    },
  ];

  const STORAGE_KEY = "ls_gramophone_v2";
  const TARGET_VOLUME = 0.42;

  const STYLE = `
    .gramo-wrap {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 50;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans SC", sans-serif;
    }

    .gramo-card {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 9px 11px 11px 10px;
      border-radius: 14px;
      background: rgba(251, 250, 247, 0.94);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid #d8d0c0;
      box-shadow: 0 10px 28px rgba(30, 27, 24, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.8);
      color: #1e1b18;
      position: relative;
      overflow: hidden;
      transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
    }
    .gramo-card:hover {
      border-color: #c2b296;
      box-shadow: 0 12px 32px rgba(30, 27, 24, 0.14);
    }

    .gramo-visual {
      position: relative;
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      border: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      display: grid;
      place-items: center;
    }
    .gramo-visual svg {
      width: 44px;
      height: 44px;
      display: block;
      overflow: visible;
    }

    .gramo-groove {
      stroke-dasharray: 8 5 3 6;
    }
    .gramo-card.is-playing .gramo-groove {
      animation: gramo-spin 3.2s linear infinite;
    }

    .gramo-arm {
      transform-origin: 33px 23px;
      transform: rotate(-16deg);
      transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .gramo-card.is-playing .gramo-arm {
      transform: rotate(2deg);
    }

    .gramo-note {
      opacity: 0;
      transform-origin: center;
    }
    .gramo-card.is-playing .gramo-note.n1 {
      animation: gramo-float 2.8s ease-out infinite;
    }
    .gramo-card.is-playing .gramo-note.n2 {
      animation: gramo-float 2.8s ease-out 1.4s infinite;
    }

    @keyframes gramo-spin {
      from { stroke-dashoffset: 0; }
      to { stroke-dashoffset: -44; }
    }
    @keyframes gramo-float {
      0% { opacity: 0; transform: translate(0, 2px) scale(0.8); }
      25% { opacity: 0.85; }
      100% { opacity: 0; transform: translate(-5px, -11px) scale(1.05); }
    }

    .gramo-info {
      min-width: 122px;
      max-width: 148px;
      line-height: 1.3;
    }
    .gramo-title {
      font-family: Georgia, "Times New Roman", "Noto Serif SC", serif;
      font-size: 13px;
      font-weight: 600;
      color: #1e1b18;
      letter-spacing: -0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .gramo-sub {
      margin-top: 2px;
      font-size: 11px;
      color: #7b7368;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .gramo-card.is-playing .gramo-sub {
      color: #9c6b30;
    }

    .gramo-controls {
      display: flex;
      align-items: center;
      gap: 3px;
      margin-left: 2px;
    }
    .gramo-btn {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      border: 1px solid #ddd6c7;
      background: #ffffff;
      color: #47413b;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
    }
    .gramo-btn:hover {
      border-color: #a87b40;
      color: #a87b40;
      background: #faf4e8;
    }
    .gramo-btn.skip-btn {
      border-color: transparent;
      background: transparent;
      color: #6d655b;
    }
    .gramo-btn.skip-btn:hover {
      background: #f2ece0;
      border-color: transparent;
      color: #1e1b18;
    }
    .gramo-btn.play-btn {
      width: 28px;
      height: 28px;
      background: #4a3b2c;
      border-color: #4a3b2c;
      color: #fbfaf7;
    }
    .gramo-btn.play-btn:hover {
      background: #a87b40;
      border-color: #a87b40;
      color: #ffffff;
    }
    .gramo-btn.close-btn {
      width: 22px;
      height: 22px;
      margin-left: 2px;
      border-color: transparent;
      background: transparent;
      color: #8f8679;
    }
    .gramo-btn.close-btn:hover {
      background: #efeae0;
      border-color: transparent;
      color: #1e1b18;
    }

    .gramo-progress {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      background: rgba(216, 208, 192, 0.45);
    }
    .gramo-progress-bar {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #a87b40, #c89a58);
      transition: width 250ms linear;
    }

    .gramo-mini {
      display: none;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid #d8d0c0;
      background: rgba(251, 250, 247, 0.94);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 8px 22px rgba(30, 27, 24, 0.12);
      cursor: pointer;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: transform 150ms ease, border-color 150ms ease;
    }
    .gramo-mini:hover {
      transform: translateY(-2px);
      border-color: #a87b40;
    }
    .gramo-mini svg {
      width: 26px;
      height: 26px;
    }

    .gramo-wrap.is-minimized .gramo-card { display: none; }
    .gramo-wrap.is-minimized .gramo-mini { display: inline-flex; }

    @media (max-width: 640px) {
      .gramo-wrap { right: 12px; bottom: 12px; }
      .gramo-card { gap: 8px; padding: 8px 9px 10px 8px; }
      .gramo-info { min-width: 98px; max-width: 118px; }
      .gramo-title { font-size: 12px; }
      .gramo-sub { font-size: 10.5px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .gramo-card.is-playing .gramo-groove,
      .gramo-card.is-playing .gramo-note { animation: none; }
    }
  `;

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return { trackIndex: 0, playing: true, dismissed: false, time: 0 };
      const parsed = JSON.parse(raw);
      const idx = Number.isInteger(parsed.trackIndex) && parsed.trackIndex >= 0 && parsed.trackIndex < TRACKS.length
        ? parsed.trackIndex
        : 0;
      return {
        trackIndex: idx,
        playing: Boolean(parsed.playing),
        dismissed: Boolean(parsed.dismissed),
        time: Number.isFinite(parsed.time) ? parsed.time : 0,
      };
    } catch {
      return { trackIndex: 0, playing: true, dismissed: false, time: 0 };
    }
  }

  function saveState(state) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function mount() {
    const styleEl = document.createElement("style");
    styleEl.textContent = STYLE;
    document.head.appendChild(styleEl);

    const state = loadState();
    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = 0;

    let pendingSeek = state.time > 0 ? state.time : null;
    function applyPendingSeek() {
      if (pendingSeek === null || audio.readyState < 1) return;
      try {
        if (Number.isFinite(audio.duration) && audio.duration > 1) {
          audio.currentTime = Math.min(pendingSeek, audio.duration - 0.5);
          barEl.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
        } else {
          audio.currentTime = pendingSeek;
        }
      } catch {
        // Ignore seek errors on unbuffered streams
      }
      pendingSeek = null;
    }

    let fadeTimer = null;
    function fadeVolume(to, ms = 650) {
      if (fadeTimer) clearInterval(fadeTimer);
      const from = audio.volume;
      const steps = 14;
      let step = 0;
      fadeTimer = setInterval(() => {
        step += 1;
        const ratio = Math.min(1, step / steps);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * ratio));
        if (step >= steps) {
          clearInterval(fadeTimer);
          fadeTimer = null;
        }
      }, ms / steps);
    }

    const wrap = document.createElement("div");
    wrap.className = "gramo-wrap" + (state.dismissed ? " is-minimized" : "");
    wrap.innerHTML = `
      <div class="gramo-card" role="region" aria-label="Classical gramophone player">
        <button class="gramo-visual" type="button" aria-label="播放或暂停音乐">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <text class="gramo-note n1" x="6" y="13" font-size="8" fill="#a87b40" font-family="Georgia, serif">♪</text>
            <text class="gramo-note n2" x="13" y="9" font-size="7" fill="#9c6b30" font-family="Georgia, serif">♫</text>
            <path d="M29 22 C28 16, 21 12, 11 9 C10 13, 10 18, 13 22 C19 20, 25 21, 28 24 Z" fill="url(#gramoBrass)" stroke="#7a5324" stroke-width="1" stroke-linejoin="round"/>
            <ellipse cx="11.4" cy="15.5" rx="2.6" ry="6.7" transform="rotate(-11 11.4 15.5)" fill="#8c5f2b" stroke="#6c461d" stroke-width="0.9"/>
            <ellipse cx="11.7" cy="15.5" rx="1.4" ry="4.1" transform="rotate(-11 11.7 15.5)" fill="#4d3216"/>
            <path d="M29 22 L33 23 L33 34" stroke="#8a602e" stroke-width="1.6" stroke-linecap="round"/>
            <g class="gramo-disc">
              <ellipse cx="20" cy="31" rx="13" ry="4.4" fill="#231f1c" stroke="#14110f" stroke-width="1"/>
              <ellipse class="gramo-groove" cx="20" cy="31" rx="10" ry="3.3" stroke="#524840" stroke-width="0.75"/>
              <ellipse class="gramo-groove" cx="20" cy="31" rx="6.6" ry="2.2" stroke="#463d36" stroke-width="0.65"/>
              <ellipse cx="20" cy="31" rx="3.4" ry="1.2" fill="#c29450"/>
              <circle cx="20" cy="31" r="0.8" fill="#231f1c"/>
            </g>
            <g class="gramo-arm">
              <path d="M33 23 L25 29.5" stroke="#b88949" stroke-width="1.6" stroke-linecap="round"/>
              <circle cx="24.5" cy="30" r="1.4" fill="#6f4b21"/>
            </g>
            <rect x="6" y="34" width="32" height="8" rx="2" fill="url(#gramoWood)" stroke="#3b2d20" stroke-width="1"/>
            <rect x="9" y="36.5" width="26" height="3" rx="1" fill="#5e4936" opacity="0.55"/>
            <circle cx="33" cy="38" r="1.3" fill="#c99b58"/>
            <defs>
              <linearGradient id="gramoBrass" x1="10" y1="9" x2="29" y2="23" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#e3be7d"/>
                <stop offset="55%" stop-color="#c0904c"/>
                <stop offset="100%" stop-color="#8f632b"/>
              </linearGradient>
              <linearGradient id="gramoWood" x1="6" y1="34" x2="6" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#614c38"/>
                <stop offset="100%" stop-color="#3c2e22"/>
              </linearGradient>
            </defs>
          </svg>
        </button>

        <div class="gramo-info">
          <div class="gramo-title"></div>
          <div class="gramo-sub"></div>
        </div>

        <div class="gramo-controls">
          <button class="gramo-btn skip-btn prev-btn" type="button" aria-label="上一首" title="上一首">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="2.4" width="1.5" height="7.2" rx="0.4"/><path d="M10 2.4v7.2L4.2 6 10 2.4z"/></svg>
          </button>
          <button class="gramo-btn play-btn" type="button" aria-label="播放音乐" title="播放 / 暂停">
            <svg class="icon-play" width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 2.2v7.6L10 6 3 2.2z"/></svg>
            <svg class="icon-pause" width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true" style="display:none"><rect x="2.5" y="2" width="2.4" height="8" rx="0.6"/><rect x="7.1" y="2" width="2.4" height="8" rx="0.6"/></svg>
          </button>
          <button class="gramo-btn skip-btn next-btn" type="button" aria-label="下一首" title="下一首">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2 2.4v7.2L7.8 6 2 2.4z"/><rect x="8.5" y="2.4" width="1.5" height="7.2" rx="0.4"/></svg>
          </button>
          <button class="gramo-btn close-btn" type="button" aria-label="关闭音乐并收起留声机" title="关闭并收起">
            <svg width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9"/></svg>
          </button>
        </div>

        <div class="gramo-progress" aria-hidden="true"><div class="gramo-progress-bar"></div></div>
      </div>

      <button class="gramo-mini" type="button" aria-label="展开留声机播放器" title="展开留声机 · Bach / Vivaldi">
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M21 15 C20 10.5, 15 8, 8 6 C7.5 9, 7.8 12.5, 9.8 15 C14 13.8, 18.5 14.5, 20.5 16.5 Z" fill="#c49450" stroke="#7a5324" stroke-width="1"/>
          <ellipse cx="14.5" cy="21.5" rx="8.5" ry="2.8" fill="#231f1c"/>
          <ellipse cx="14.5" cy="21.5" rx="2.3" ry="0.8" fill="#c49450"/>
          <rect x="6" y="23.5" width="20" height="4.5" rx="1.2" fill="#4f3d2d"/>
        </svg>
      </button>
    `;
    document.body.appendChild(wrap);

    const card = wrap.querySelector(".gramo-card");
    const visualBtn = wrap.querySelector(".gramo-visual");
    const prevBtn = wrap.querySelector(".prev-btn");
    const playBtn = wrap.querySelector(".play-btn");
    const nextBtn = wrap.querySelector(".next-btn");
    const closeBtn = wrap.querySelector(".close-btn");
    const miniBtn = wrap.querySelector(".gramo-mini");
    const titleEl = wrap.querySelector(".gramo-title");
    const subEl = wrap.querySelector(".gramo-sub");
    const barEl = wrap.querySelector(".gramo-progress-bar");
    const iconPlay = playBtn.querySelector(".icon-play");
    const iconPause = playBtn.querySelector(".icon-pause");

    function currentTrack() {
      return TRACKS[state.trackIndex] || TRACKS[0];
    }

    function applyTrackMetadata() {
      const track = currentTrack();
      titleEl.textContent = track.title;
      card.setAttribute("title", `${track.credit} (${state.trackIndex + 1}/${TRACKS.length})`);
      audio.src = track.src;
    }

    function updateUI(isPlaying, hintText) {
      const track = currentTrack();
      card.classList.toggle("is-playing", isPlaying);
      iconPlay.style.display = isPlaying ? "none" : "block";
      iconPause.style.display = isPlaying ? "block" : "none";
      playBtn.setAttribute("aria-label", isPlaying ? "暂停音乐" : "播放音乐");
      if (hintText) {
        subEl.textContent = hintText;
      } else if (isPlaying) {
        subEl.textContent = `${track.short} · ${formatTime(audio.currentTime)}`;
      } else {
        subEl.textContent = track.meta;
      }
    }

    async function startPlay(fromUserGesture) {
      try {
        applyPendingSeek();
        await audio.play();
        applyPendingSeek();
        fadeVolume(TARGET_VOLUME, fromUserGesture ? 420 : 850);
        state.playing = true;
        saveState(state);
        updateUI(true);
        return true;
      } catch {
        updateUI(false, `点击播放 · ${currentTrack().short}`);
        return false;
      }
    }

    function pausePlay() {
      audio.pause();
      audio.volume = 0;
      state.playing = false;
      state.time = audio.currentTime || state.time;
      saveState(state);
      updateUI(false);
    }

    function switchTrack(delta, autoPlay = true) {
      state.trackIndex = (state.trackIndex + delta + TRACKS.length) % TRACKS.length;
      state.time = 0;
      pendingSeek = null;
      barEl.style.width = "0%";
      audio.pause();
      audio.volume = 0;
      applyTrackMetadata();
      audio.load();
      saveState(state);
      if (autoPlay) {
        startPlay(true);
      } else {
        updateUI(false);
      }
    }

    function togglePlay() {
      if (audio.paused) {
        startPlay(true);
      } else {
        pausePlay();
      }
    }

    visualBtn.addEventListener("click", togglePlay);
    playBtn.addEventListener("click", togglePlay);
    prevBtn.addEventListener("click", () => switchTrack(-1, true));
    nextBtn.addEventListener("click", () => switchTrack(1, true));

    closeBtn.addEventListener("click", () => {
      pausePlay();
      state.dismissed = true;
      saveState(state);
      wrap.classList.add("is-minimized");
    });

    miniBtn.addEventListener("click", () => {
      state.dismissed = false;
      saveState(state);
      wrap.classList.remove("is-minimized");
      startPlay(true);
    });

    audio.addEventListener("ended", () => {
      switchTrack(1, true);
    });

    audio.addEventListener("timeupdate", () => {
      state.time = audio.currentTime;
      if (audio.duration > 0) {
        barEl.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
      }
      if (!audio.paused) {
        subEl.textContent = `${currentTrack().short} · ${formatTime(audio.currentTime)}`;
      }
    });

    audio.addEventListener("loadedmetadata", applyPendingSeek);
    audio.addEventListener("canplay", applyPendingSeek);

    function persistProgress() {
      state.time = audio.currentTime || state.time;
      state.playing = !audio.paused;
      saveState(state);
    }
    window.addEventListener("pagehide", persistProgress);
    setInterval(() => {
      if (!audio.paused) persistProgress();
    }, 1000);

    applyTrackMetadata();
    if (!state.dismissed && state.playing) {
      startPlay(false);
    } else {
      updateUI(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
