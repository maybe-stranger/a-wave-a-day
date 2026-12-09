/* ===== Easy-to-edit settings ===== */
const CONFIG = {
  messages: [
    "Ohhh, heyaaa! Long time no see, not-so-stranger friend 🤍",
    "A wave a day keeps the sad away ✨",
    "I wish I could get a wave from you every single day 🥺",
    "Come back tomorrow? I'll save you a wave 💌",
  ],
  shyMessages: [            // shown while the cheeks are red (after the heart shower)
    "I'm not used to getting this many waves from you...",
    "So many waves at once? 🫣",
    "Okay, okay. Lots of waving, but very little texting",
  ],
  hints: [                  // quirky nudge, shown once after the 1st click
    "Psst... give me 5 quick waves in a row and see what happens 👀",
    "Tiny secret: wave 5 times without stopping. I dare you 🤫",
  ],
  hintAfterClicks: 1,
  hintVisibleMs: 6000,
  clickThreshold: 5,        // clicks needed for the heart shower
  clickWindowMs: 4000,      // ...within this many ms
  frames: 12,               // number of frames in assets/doodle-sprite.png
  frameMs: 80,              // time per GIF frame
  waveLoops: 3,             // how many times the GIF plays per click
  messageVisibleMs: 3500,   // 3000–4000 recommended
  messageFadeMs: 500,       // keep in sync with --fade-duration
  heartCount: 28,
  heartColors: ["#e53935", "#ff80ab", "#9c27b0", "#fdd835", "#43a047"], // red, pink, purple, yellow, green
  shyMs: 5000,              // how long the cheeks stay red (starts with the hearts)
};

const stage = document.getElementById("stage");
CONFIG.waveMs = CONFIG.frames * CONFIG.frameMs * CONFIG.waveLoops;
stage.style.setProperty("--frames", CONFIG.frames);
stage.style.setProperty("--frame-ms", CONFIG.frameMs + "ms");
stage.style.setProperty("--wave-loops", CONFIG.waveLoops);
const btn = document.getElementById("wave-btn");
const msgEl = document.getElementById("message");
const heartsEl = document.getElementById("hearts");
const hintEl = document.getElementById("hint");
let totalClicks = 0, hintShown = false, hintTimer;

function showHint() {
  hintShown = true;
  hintEl.textContent = CONFIG.hints[Math.floor(Math.random() * CONFIG.hints.length)];
  hintEl.classList.add("visible");
  hintTimer = setTimeout(hideHint, CONFIG.hintVisibleMs);
}
function hideHint() { clearTimeout(hintTimer); hintEl.classList.remove("visible"); }

let state = "idle";            // idle | waving | special
let clickTimes = [];
let lastMsgIndex = -1;
let waveTimer, msgTimer, msgClearTimer;
const specialTimers = [];

function pickMessage() {
  const n = CONFIG.messages.length;
  let i = Math.floor(Math.random() * n);
  if (n > 1) while (i === lastMsgIndex) i = Math.floor(Math.random() * n);
  lastMsgIndex = i;
  return CONFIG.messages[i];
}

function showMessage(text, visibleMs = CONFIG.messageVisibleMs) {
  clearTimeout(msgTimer); clearTimeout(msgClearTimer);
  msgEl.textContent = text;
  msgEl.classList.add("visible");
  msgTimer = setTimeout(hideMessage, visibleMs);
}
function hideMessage() {
  clearTimeout(msgTimer); clearTimeout(msgClearTimer);
  msgEl.classList.remove("visible");
  msgClearTimer = setTimeout(() => (msgEl.textContent = ""), CONFIG.messageFadeMs);
}

function wave() {
  // Only start a new wave if one isn't already running (keeps the arm smooth)
  if (state !== "waving") {
    state = "waving";
    stage.classList.add("is-waving");
    clearTimeout(waveTimer);
    waveTimer = setTimeout(() => {
      stage.classList.remove("is-waving");
      if (state === "waving") state = "idle";
    }, CONFIG.waveMs);
  }
  showMessage(pickMessage());
}

function spawnHearts() {
  for (let i = 0; i < CONFIG.heartCount; i++) {
    const h = document.createElement("span");
    h.className = "heart";
    h.textContent = "♥";
    const angle = (Math.PI * 2 * i) / CONFIG.heartCount + Math.random() * 0.4;
    const dist = 90 + Math.random() * 130;
    h.style.color = CONFIG.heartColors[Math.floor(Math.random() * CONFIG.heartColors.length)];
    h.style.fontSize = 26 + Math.random() * 36 + "px";   // heart size range
    h.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    h.style.setProperty("--dy", Math.sin(angle) * dist + "px");
    h.style.setProperty("--rot", (Math.random() * 90 - 45) + "deg");
    h.style.setProperty("--dur", 1.4 + Math.random() * 1.2 + "s");
    h.style.animationDelay = Math.random() * 0.4 + "s";
    heartsEl.appendChild(h);
    h.addEventListener("animationend", () => h.remove());
  }
}

function specialSequence() {
  state = "special";
  hideHint();
  clickTimes = [];
  hideMessage();   // an arm/GIF mid-wave finishes on its own
  spawnHearts();
  stage.classList.add("is-shy");   // blush starts immediately, together with the hearts
  const shyText = CONFIG.shyMessages[Math.floor(Math.random() * CONFIG.shyMessages.length)];
  specialTimers.push(setTimeout(() => showMessage(shyText, CONFIG.shyMs - CONFIG.messageFadeMs - 600), CONFIG.messageFadeMs + 100));
  specialTimers.push(setTimeout(() => {
    stage.classList.remove("is-shy");
    state = "idle";
  }, CONFIG.shyMs));
}

btn.addEventListener("click", () => {
  if (state === "special") return;        // ignore clicks while the special runs
  const now = Date.now();
  clickTimes = clickTimes.filter((t) => now - t <= CONFIG.clickWindowMs);
  clickTimes.push(now);
  totalClicks++;
  if (clickTimes.length >= CONFIG.clickThreshold) specialSequence();
  else {
    wave();
    if (!hintShown && totalClicks >= CONFIG.hintAfterClicks) showHint();
  }
});
