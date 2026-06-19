// background.js

let offscreenReady = false;

async function ensureOffscreen() {
  if (offscreenReady) return;
  const existing = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });
  if (existing.length > 0) { offscreenReady = true; return; }

  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["USER_MEDIA"],
    justification: "Capturar áudio da aba + microfone para transcrição local com Whisper.",
  });
  offscreenReady = true;
}

async function startRecording(tabId) {
  await ensureOffscreen();
  const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });

  await chrome.storage.local.set({
    transcript: "",
    isRecording: true,
    startedAt: Date.now(),
    currentTabId: tabId,
  });

  chrome.runtime.sendMessage({ type: "START_RECORDING", streamId });
  safeSendToTab(tabId, { type: "RECORDING_STARTED" });
}

async function stopRecording() {
  const { currentTabId } = await chrome.storage.local.get("currentTabId");
  chrome.runtime.sendMessage({ type: "STOP_RECORDING" });
  await chrome.storage.local.set({ isRecording: false });
  if (currentTabId) safeSendToTab(currentTabId, { type: "RECORDING_STOPPED" });
}

async function appendLine(text) {
  const { transcript = "", currentTabId } = await chrome.storage.local.get([
    "transcript", "currentTabId",
  ]);

  const ts = new Date().toLocaleTimeString("pt-BR");
  const line = `[${ts}] ${text}`;
  const updated = transcript ? `${transcript}\n${line}` : line;

  await chrome.storage.local.set({ transcript: updated });

  if (currentTabId) safeSendToTab(currentTabId, { type: "TRANSCRIPT_LINE", line });
  chrome.runtime.sendMessage({ type: "TRANSCRIPT_LINE", line }).catch(() => {});
}

async function relayModelStatus(status, progress) {
  const { currentTabId } = await chrome.storage.local.get("currentTabId");
  if (currentTabId) safeSendToTab(currentTabId, { type: "MODEL_STATUS", status, progress });
  chrome.runtime.sendMessage({ type: "MODEL_STATUS", status, progress }).catch(() => {});
}

function safeSendToTab(tabId, msg) {
  chrome.tabs.sendMessage(tabId, msg).catch(() => {});
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.type) {
    case "START_MEETING":
      startRecording(sender.tab.id).catch(console.error);
      break;
    case "STOP_MEETING":
      stopRecording().catch(console.error);
      break;
    case "TRANSCRIPT_LINE":
      appendLine(msg.text).catch(console.error);
      break;
    case "MODEL_STATUS":
      relayModelStatus(msg.status, msg.progress).catch(console.error);
      break;
    case "GET_STATE":
      chrome.storage.local
        .get(["transcript", "isRecording", "startedAt"])
        .then(sendResponse);
      return true;
    case "CLEAR_TRANSCRIPT":
      chrome.storage.local.set({ transcript: "" });
      break;
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { currentTabId, isRecording } = await chrome.storage.local.get([
    "currentTabId", "isRecording",
  ]);
  if (isRecording && currentTabId === tabId) {
    stopRecording().catch(console.error);
  }
});
