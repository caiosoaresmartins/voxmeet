// popup.js

const transcriptEl = document.getElementById("transcript");
const badgeEl = document.getElementById("badge");

chrome.runtime.sendMessage({ type: "GET_STATE" }, ({ transcript, isRecording }) => {
  render(transcript);
  setStatus(isRecording);
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TRANSCRIPT_LINE") appendLine(msg.line);
  if (msg.type === "MODEL_STATUS") {
    if (msg.status === "recording") setStatus(true);
    if (msg.status === "transcribing") setBadgeText("🔄 transcrevendo…", "processing");
    if (msg.status === "downloading") setBadgeText(`⬇ ${msg.progress}%`, "");
  }
});

document.getElementById("btn-dl").addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "GET_STATE" }, ({ transcript, startedAt }) => {
    if (!transcript) return;
    const date = new Date(startedAt).toISOString().slice(0, 16).replace("T", "_").replace(":", "h");
    const blob = new Blob([transcript], { type: "text/plain;charset=utf-8" });
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: `voxmeet_${date}.txt`,
    });
    a.click();
    URL.revokeObjectURL(a.href);
  });
});

document.getElementById("btn-clear").addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "CLEAR_TRANSCRIPT" });
  transcriptEl.innerHTML = `<p class="empty">Transcrição apagada.</p>`;
});

function render(transcript) {
  if (!transcript) return;
  transcriptEl.innerHTML = "";
  transcript.split("\n").forEach((l) => appendLine(l, false));
}

function appendLine(line, scroll = true) {
  transcriptEl.querySelector(".empty")?.remove();
  const p = document.createElement("p");
  p.className = "line";
  p.textContent = line;
  transcriptEl.appendChild(p);
  if (scroll) transcriptEl.scrollTop = transcriptEl.scrollHeight;
}

function setStatus(recording) {
  setBadgeText(recording ? "⏺ gravando" : "parado", recording ? "recording" : "");
}

function setBadgeText(text, cls) {
  badgeEl.textContent = text;
  badgeEl.className = `badge ${cls}`;
}
