// offscreen.js
import { pipeline, env } from "./lib/transformers.min.js";

env.backends.onnx.wasm.wasmPaths = chrome.runtime.getURL("wasm/");
env.allowLocalModels = false;
env.useBrowserCache = true;

let transcriber = null;
let mediaRecorder = null;
let mixingCtx = null;

async function loadWhisper() {
  notify("MODEL_STATUS", { status: "downloading", progress: 0 });

  transcriber = await pipeline(
    "automatic-speech-recognition",
    "Xenova/whisper-tiny",
    {
      quantized: true,
      progress_callback: (p) => {
        if (p.status === "downloading") {
          notify("MODEL_STATUS", {
            status: "downloading",
            progress: Math.round(p.progress ?? 0),
          });
        }
      },
    }
  );

  notify("MODEL_STATUS", { status: "ready" });
}

async function startRecording(streamId) {
  if (!transcriber) await loadWhisper();

  const tabStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: {
        chromeMediaSource: "tab",
        chromeMediaSourceId: streamId,
      },
    },
    video: false,
  });

  let micStream = null;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  } catch {
    console.warn("[VoxMeet] Microfone indisponível — só o áudio da aba será capturado.");
  }

  mixingCtx = new AudioContext();
  const destination = mixingCtx.createMediaStreamDestination();
  mixingCtx.createMediaStreamSource(tabStream).connect(destination);
  if (micStream) mixingCtx.createMediaStreamSource(micStream).connect(destination);

  mediaRecorder = new MediaRecorder(destination.stream, {
    mimeType: "audio/webm;codecs=opus",
  });

  mediaRecorder.ondataavailable = async (event) => {
    if (event.data && event.data.size > 0) await transcribeChunk(event.data);
  };

  mediaRecorder.start(15_000);
  notify("MODEL_STATUS", { status: "recording" });
}

function stopRecording() {
  if (mediaRecorder?.state !== "inactive") mediaRecorder?.stop();
  mixingCtx?.close();
  mediaRecorder = null;
  mixingCtx = null;
}

async function transcribeChunk(blob) {
  if (blob.size < 3_000) return;
  notify("MODEL_STATUS", { status: "transcribing" });

  try {
    const arrayBuffer = await blob.arrayBuffer();
    const decodeCtx = new AudioContext();
    const decoded = await decodeCtx.decodeAudioData(arrayBuffer);
    await decodeCtx.close();

    const targetRate = 16_000;
    const numSamples = Math.ceil(decoded.duration * targetRate);
    const offCtx = new OfflineAudioContext(1, numSamples, targetRate);
    const source = offCtx.createBufferSource();
    source.buffer = decoded;
    source.connect(offCtx.destination);
    source.start(0);
    const resampled = await offCtx.startRendering();
    const pcmData = resampled.getChannelData(0);

    const result = await transcriber(pcmData, { language: "pt", task: "transcribe" });
    const text = result?.text?.trim();
    if (text) chrome.runtime.sendMessage({ type: "TRANSCRIPT_LINE", text });
  } catch (err) {
    console.error("[VoxMeet] Erro ao processar chunk:", err);
  }

  notify("MODEL_STATUS", { status: "recording" });
}

function notify(type, payload = {}) {
  chrome.runtime.sendMessage({ type, ...payload });
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "START_RECORDING") startRecording(msg.streamId).catch(console.error);
  if (msg.type === "STOP_RECORDING") stopRecording();
});
