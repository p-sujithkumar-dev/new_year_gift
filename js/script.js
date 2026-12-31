// Behaviour is controlled from ../config.json.
// demoMode=true previews the complete experience immediately.
// surpriseMode=true runs the real countdown to 1 Jan 2027 (IST).
const NEW_YEAR_2027 = new Date("2027-01-01T00:00:00+05:30").getTime();

const countdownScreen = document.getElementById("countdownScreen");
const messageScreen = document.getElementById("messageScreen");
const videoScreen = document.getElementById("videoScreen");
const messageText = document.getElementById("messageText");
const surpriseVideo = document.getElementById("surpriseVideo");
const videoOverlay = document.getElementById("videoOverlay");
const playVideoButton = document.getElementById("playVideoButton");
const soundButton = document.getElementById("soundButton");
const whatsappScreen = document.getElementById("whatsappScreen");
const whatsappLink = document.getElementById("whatsappLink");

const countdownFields = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds")
};

const surpriseMessages = [
  { text: "HAPPY", className: "" },
  { text: "NEW YEAR", className: "" },
  { text: "2027", className: "" },
  { text: "MY DEAR PRINCESS", className: "princess" }
];

const DEFAULT_CONFIG = {
  demoMode: true,
  surpriseMode: false,
  demoCountdownSeconds: 15,
  messageDurationSeconds: 5,
  showVideoAfterMessages: true
};

let config = { ...DEFAULT_CONFIG };
let surpriseStarted = false;
let messageIndex = 0;
let demoEndsAt = null;
let audioSettings = { enabled: true, countdown: { enabled: true, volume: 0.45, loop: true }, memoryTree: { enabled: true, volume: 0.55, loop: true } };
const countdownBgm = document.getElementById("countdownBgm");
const memoryTreeBgm = document.getElementById("memoryTreeBgm");
countdownBgm.preload = "auto";
memoryTreeBgm.preload = "auto";
let musicStartedByUser = false;

const pad = (value) => String(value).padStart(2, "0");

function renderTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  countdownFields.days.textContent = pad(Math.floor(safeSeconds / 86400));
  countdownFields.hours.textContent = pad(Math.floor((safeSeconds % 86400) / 3600));
  countdownFields.minutes.textContent = pad(Math.floor((safeSeconds % 3600) / 60));
  countdownFields.seconds.textContent = pad(safeSeconds % 60);
}

function updateCountdown() {
  if (surpriseStarted) return;

  if (config.demoMode) {
    const remaining = Math.ceil((demoEndsAt - Date.now()) / 1000);
    renderTime(remaining);
    if (remaining <= 0) startSurpriseSequence();
    return;
  }

  const remaining = Math.ceil((NEW_YEAR_2027 - Date.now()) / 1000);
  renderTime(remaining);
  if (remaining <= 0) startSurpriseSequence();
}

function startSurpriseSequence() {
  if (surpriseStarted) return;
  surpriseStarted = true;
  countdownScreen.classList.add("hidden");
  messageScreen.classList.remove("hidden");
  showNextMessage();
}

function showNextMessage() {
  if (messageIndex >= surpriseMessages.length) {
    stopMusic(countdownBgm);
    messageScreen.classList.add("hidden");
    if (config.showVideoAfterMessages) {
      // Countdown music must end before the surprise video appears.
      stopMusic(countdownBgm);
      setMusicButton(false);
      videoScreen.classList.remove("hidden");
    } else {
      openWhatsAppAfterVideo();
    }
    return;
  }

  const current = surpriseMessages[messageIndex];
  messageText.className = `message-text ${current.className}`;
  messageText.textContent = "";
  void messageText.offsetWidth;
  messageText.textContent = current.text;
  messageIndex += 1;

  window.setTimeout(showNextMessage, config.messageDurationSeconds * 1000);
}

async function playSurpriseVideo() {
  // Safety stop: never let countdown BGM continue into the video.
  stopMusic(countdownBgm);
  videoOverlay.classList.add("hidden");
  surpriseVideo.controls = true;
  surpriseVideo.muted = false;

  try {
    await surpriseVideo.play();
    soundButton.classList.add("hidden");
  } catch (error) {
    videoOverlay.classList.remove("hidden");
    playVideoButton.innerHTML = '<i class="fa-solid fa-play"></i> Tap to play surprise';
  }
}

playVideoButton.addEventListener("click", playSurpriseVideo);

soundButton.addEventListener("click", async () => {
  surpriseVideo.muted = false;
  try {
    await surpriseVideo.play();
    soundButton.classList.add("hidden");
  } catch (error) {
    soundButton.classList.remove("hidden");
  }
});


function openWhatsAppAfterVideo() {
  videoScreen.classList.add("hidden");
  startMemoryTreeMusic();
  whatsappScreen.classList.remove("hidden");
  document.documentElement.classList.add("memories-active");
  document.body.classList.add("memories-active");

  const phone = String(config.whatsappPhone || "").replace(/\D/g, "");
  const message = encodeURIComponent(config.whatsappMessage || "Happy New Year! ❤️");
  const hasValidPhone = phone.length >= 10 && !phone.includes("X");

  if (hasValidPhone) {
    const url = `https://wa.me/${phone}?text=${message}`;
    whatsappLink.href = url;

    whatsappLink.removeAttribute("aria-disabled");
  } else {
    whatsappLink.removeAttribute("href");
    whatsappLink.setAttribute("aria-disabled", "true");
    whatsappLink.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Add WhatsApp number in config.json';
  }
  startLeafAnimation();
}

surpriseVideo.addEventListener("ended", openWhatsAppAfterVideo);

function stopMusic(audio) {
  audio.pause();
  audio.currentTime = 0;
}

function applyAudioSettings() {
  const apply = (audio, setting) => {
    if (setting.file) audio.src = setting.file;
    audio.loop = setting.loop !== false;
    audio.volume = Math.max(0, Math.min(1, Number(setting.volume ?? 0.5)));
    audio.load();
  };
  apply(countdownBgm, audioSettings.countdown || {});
  apply(memoryTreeBgm, audioSettings.memoryTree || {});
}

async function startCountdownMusic() {
  if (!audioSettings.enabled || !audioSettings.countdown?.enabled) return;
  try {
    if (countdownBgm.paused) await countdownBgm.play();
    setMusicButton(true);
  } catch (error) {
    setMusicButton(false, true);
    console.warn("Countdown music needs a tap to start:", error);
  }
}

async function startMemoryTreeMusic() {
  stopMusic(countdownBgm);
  if (!audioSettings.enabled || !audioSettings.memoryTree?.enabled) return;
  try {
    await memoryTreeBgm.play();
    setMusicButton(true);
  } catch (error) {
    setMusicButton(false, true);
    console.warn("Memory music needs a tap to start:", error);
  }
}

function setMusicButton(playing, needsTap = false) {
  const button = document.getElementById("musicToggle");
  if (!button) return;
  button.innerHTML = playing
    ? '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> Music On'
    : '<i class="fa-solid fa-music" aria-hidden="true"></i> ' + (needsTap ? 'Tap for Music' : 'Music Off');
  button.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on");
}

async function startSelectedMusic() {
  const isMemories = !whatsappScreen.classList.contains("hidden");
  const audio = isMemories ? memoryTreeBgm : countdownBgm;
  const setting = isMemories ? audioSettings.memoryTree : audioSettings.countdown;
  if (!audioSettings.enabled || !setting?.enabled) return;
  if (!audio.paused) {
    audio.pause();
    setMusicButton(false);
    musicStartedByUser = false;
    return;
  }
  try {
    await audio.play();
    musicStartedByUser = true;
    setMusicButton(true);
  } catch (error) {
    musicStartedByUser = false;
    setMusicButton(false, true);
    console.error("Could not play music. Check the MP3 file path/format:", error);
  }
}

// Automatically start the countdown when the page is ready.
// Browsers may still block audible autoplay until the visitor interacts with the page.
let countdownInterval = null;
function beginCountdownAutomatically() {
  if (countdownInterval || surpriseStarted) return;
  if (config.demoMode) {
    demoEndsAt = Date.now() + Math.max(5, Number(config.demoCountdownSeconds) || 15) * 1000;
  }
  // Attempt audio playback automatically; do not wait for a button click.
  startCountdownMusic();
  updateCountdown();
  countdownInterval = window.setInterval(updateCountdown, 250);
}

document.getElementById("musicToggle")?.addEventListener("click", (event) => {
  event.stopPropagation();
  startSelectedMusic();
});

async function initialise() {
  try {
    const response = await fetch("config.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load config.json");
    const loaded = await response.json();
    config = { ...DEFAULT_CONFIG, ...loaded };
  } catch (error) {
    console.warn("Using default demo settings. Run with VS Code Live Server to load config.json.", error);
  }

  try {
    const audioResponse = await fetch("audio.json", { cache: "no-store" });
    if (audioResponse.ok) audioSettings = { ...audioSettings, ...(await audioResponse.json()) };
  } catch (error) { console.info("Using default audio settings."); }
  applyAudioSettings();
  // Demo has priority if both flags are accidentally enabled.
  if (config.demoMode) {
    config.surpriseMode = false;
    demoEndsAt = Date.now() + Math.max(5, Number(config.demoCountdownSeconds) || 15) * 1000;
  } else if (config.surpriseMode) {
    config.demoMode = false;
  } else {
    // Safe fallback: keep the preview available if both modes are off.
    config.demoMode = true;
    demoEndsAt = Date.now() + 15 * 1000;
  }

  // No Start button: countdown and BGM attempt begin automatically.
  renderTime(config.demoMode ? Math.max(5, Number(config.demoCountdownSeconds) || 15) : Math.ceil((NEW_YEAR_2027 - Date.now()) / 1000));
  beginCountdownAutomatically();
}

initialise();


// Falling leaves are independently controlled by animation.json.
async function startLeafAnimation() {
  const layer = document.getElementById("leafLayer");
  if (!layer) return;
  let settings = { enabled: true, quantity: 22, speed: "slow", windEffect: true, opacity: 0.8 };
  try {
    const response = await fetch("animation.json", { cache: "no-store" });
    if (response.ok) settings = { ...settings, ...(await response.json()).fallingLeaves };
  } catch (error) { console.info("Using default leaf animation settings."); }
  if (!settings.enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const count = Math.max(1, Math.min(60, Number(settings.quantity) || 22));
  const durations = { slow: 12, normal: 8, fast: 5 };
  const baseDuration = durations[settings.speed] || durations.slow;
  const leaves = ["fa-leaf", "fa-leaf", "fa-seedling"];
  for (let i = 0; i < count; i++) {
    const leaf = document.createElement("span");
    leaf.className = "falling-leaf";
    leaf.innerHTML = `<i class="fa-solid ${leaves[i % leaves.length]}" aria-hidden="true"></i>`;
    leaf.style.left = `${Math.random() * 100}%`;
    leaf.style.animationDuration = `${baseDuration + Math.random() * 7}s`;
    leaf.style.animationDelay = `${Math.random() * 8}s`;
    leaf.style.setProperty("--leaf-opacity", String(Math.max(0.1, Math.min(1, Number(settings.opacity) || 0.8))));
    leaf.style.setProperty("--leaf-drift", `${settings.windEffect ? Math.round(Math.random() * 90 - 45) : 0}px`);
    layer.appendChild(leaf);
    leaf.addEventListener("animationend", () => {
      leaf.remove();
      if (layer.isConnected && settings.enabled) {
        const replacement = leaf.cloneNode(true);
        replacement.style.left = `${Math.random() * 100}%`;
        replacement.style.animationDelay = "0s";
        layer.appendChild(replacement);
      }
    });
  }
}
