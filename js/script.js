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
    messageScreen.classList.add("hidden");
    if (config.showVideoAfterMessages) {
      videoScreen.classList.remove("hidden");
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
  whatsappScreen.classList.remove("hidden");

  const phone = String(config.whatsappPhone || "").replace(/\D/g, "");
  const message = encodeURIComponent(config.whatsappMessage || "Happy New Year! ❤️");
  const hasValidPhone = phone.length >= 10 && !phone.includes("X");

  if (hasValidPhone) {
    const url = `https://wa.me/${phone}?text=${message}`;
    whatsappLink.href = url;

    if (config.redirectToWhatsAppAfterVideo) {
      const delay = Math.max(0, Number(config.whatsappRedirectDelaySeconds) || 0) * 1000;
      window.setTimeout(() => {
        window.location.href = url;
      }, delay);
    }
  } else {
    // Keep the end card visible until the owner adds a real WhatsApp number in config.json.
    whatsappLink.removeAttribute("href");
    whatsappLink.setAttribute("aria-disabled", "true");
    whatsappLink.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Add WhatsApp number in config.json';
  }
}

surpriseVideo.addEventListener("ended", openWhatsAppAfterVideo);

async function initialise() {
  try {
    const response = await fetch("config.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load config.json");
    const loaded = await response.json();
    config = { ...DEFAULT_CONFIG, ...loaded };
  } catch (error) {
    console.warn("Using default demo settings. Run with VS Code Live Server to load config.json.", error);
  }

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

  updateCountdown();
  window.setInterval(updateCountdown, 250);
}

initialise();
