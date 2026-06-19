// content.js

let overlay = null;
let inMeeting = false;

const MEETING_RE = /^\/[a-z]{3}-[a-z]{4}-[a-z]{3}/;

function createOverlay() {
  if (overlay) return;
  overlay = document.createElement("div");
  overlay.id = "mt-overlay";
  overlay.innerHTML = `
    <div class="mt-header">
      <span class="mt-icon">🎙️</span>
      <span class="mt-title">VoxMeet</span>
      <span class="mt-badge" id="mt-badge">pronto</span>
    </div>
    <div class="mt-body" id="mt-body">
      <p class="mt-hint">Clique em Iniciar para transcrever a reunião.<br>
        O modelo (~75 MB) é baixado uma única vez.</p>
    </div>
    <div class="mt-footer">
      <button class="mt-btn mt-start" id="mt-start">▶ Iniciar</button>
      <button class="mt-btn mt-stop mt-hidden" id="mt-stop">⏹ Parar</button>
      <button class="mt-btn mt-dl mt-hidden" id="mt-dl">⬇ Baixar .txt</button>
    </div>
  `;
  document.body.appendChild(overlay);
  document.getElementById("mt-start").addEventListener("click", onStart);
  document.getElementById("mt-stop").addEventListener("click", onStop);
  document.getElementById("mt-dl").addEventListener("click", onDownload);
}

function removeOverlay() {
  overlay?.remove();
  overlay = null;
}

function onStart() {
  show("mt-stop"); hide("mt-start");
  setBadge("⏳ carregando modelo…", "loading");
  clearBody();
  chrome.runtime.sendMessage({ type: "START_MEETING" });
}

function onStop() {
  show("mt-start"); hide("mt-stop"); show("mt-dl");
  setBadge("parado", "");
  chrome.runtime.sendMessage({ type: "STOP_MEETING" });
}

function onDownload() {
  chrome.runtime.sendMessage({ type: "GET_STATE" }, ({ transcript, startedAt }) => {
    if (!transcript) return alert("Nenhuma transcrição ainda.");
    const date = new Date(startedAt).toISOString().slice(0, 16).replace("T", "_").replace(":", "h");
    const blob = new Blob([transcript], { type: "text/plain;charset=utf-8" });
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: `voxmeet_${date}.txt`,
    });
    a.click();
    URL.revokeObjectURL(a.href);
  });
}

chrome.runtime.onMessage.addListener((msg) => {
  switch (msg.type) {
    case "RECORDING_STARTED": setBadge("⏺ gravando", "recording"); break;
    case "RECORDING_STOPPED": setBadge("parado", ""); break;
    case "MODEL_STATUS":
      if (msg.status === "downloading") setBadge(`⬇ baixando modelo… ${msg.progress}%`, "loading");
      else if (msg.status === "ready" || msg.status === "recording") setBadge("⏺ gravando", "recording");
      else if (msg.status === "transcribing") setBadge("🔄 transcrevendo…", "processing");
      break;
    case "TRANSCRIPT_LINE": appendLine(msg.line); break;
  }
});

function setBadge(text, cls) {
  const el = document.getElementById("mt-badge");
  if (!el) return;
  el.textContent = text;
  el.className = `mt-badge ${cls}`;
}

function appendLine(line) {
  const body = document.getElementById("mt-body");
  if (!body) return;
  body.querySelector(".mt-hint")?.remove();
  const p = document.createElement("p");
  p.className = "mt-line";
  p.textContent = line;
  body.appendChild(p);
  body.scrollTop = body.scrollHeight;
}

function clearBody() {
  const body = document.getElementById("mt-body");
  if (body) body.innerHTML = "";
}

function show(id) { document.getElementById(id)?.classList.remove("mt-hidden"); }
function hide(id) { document.getElementById(id)?.classList.add("mt-hidden"); }

function check() {
  const active = MEETING_RE.test(location.pathname);
  if (active && !inMeeting) { inMeeting = true; createOverlay(); }
  if (!active && inMeeting) { inMeeting = false; removeOverlay(); }
}

check();
let lastHref = location.href;
setInterval(() => {
  if (location.href !== lastHref) { lastHref = location.href; check(); }
}, 800);
