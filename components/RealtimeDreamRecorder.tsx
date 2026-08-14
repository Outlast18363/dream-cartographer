"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, CircleAlert, LoaderCircle, Mic, Square } from "lucide-react";

type VoiceState = "idle" | "connecting" | "listening" | "finalizing" | "error";

type RealtimeEvent = {
  type?: string;
  item_id?: string;
  text?: string;
  stash?: string;
  transcript?: string;
  error?: { message?: string };
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  onActiveChange?: (active: boolean) => void;
};

const activeStates: VoiceState[] = ["connecting", "listening", "finalizing"];
const TARGET_SAMPLE_RATE = 16_000;

function createEventId() {
  return `event_${crypto.randomUUID()}`;
}

function downsampleToPcm16(input: Float32Array, inputSampleRate: number) {
  const ratio = inputSampleRate / TARGET_SAMPLE_RATE;
  const outputLength = Math.max(1, Math.round(input.length / ratio));
  const output = new Int16Array(outputLength);

  for (let outputIndex = 0; outputIndex < outputLength; outputIndex += 1) {
    const start = Math.floor(outputIndex * ratio);
    const end = Math.max(start + 1, Math.min(input.length, Math.floor((outputIndex + 1) * ratio)));
    let sum = 0;
    for (let inputIndex = start; inputIndex < end; inputIndex += 1) {
      sum += input[inputIndex];
    }
    const sample = Math.max(-1, Math.min(1, sum / (end - start)));
    output[outputIndex] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }

  return output;
}

function pcmToBase64(pcm: Int16Array) {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary);
}

export function RealtimeDreamRecorder({ value, onChange, onActiveChange }: Props) {
  const [state, setState] = useState<VoiceState>("idle");
  const [error, setError] = useState<string | null>(null);
  const stateRef = useRef<VoiceState>("idle");
  const socket = useRef<WebSocket | null>(null);
  const mediaStream = useRef<MediaStream | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const audioSource = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioProcessor = useRef<ScriptProcessorNode | null>(null);
  const silentOutput = useRef<GainNode | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const baseText = useRef("");
  const transcriptOrder = useRef<string[]>([]);
  const transcriptSegments = useRef<Map<string, string>>(new Map());
  const closingIntentionally = useRef(false);
  const microphoneStarted = useRef(false);

  const updateState = (next: VoiceState) => {
    stateRef.current = next;
    setState(next);
    onActiveChange?.(activeStates.includes(next));
  };

  const renderTranscript = () => {
    const transcript = transcriptOrder.current
      .map((id) => transcriptSegments.current.get(id) ?? "")
      .join("")
      .replace(/\s+([，。！？、；：])/g, "$1")
      .trim();
    const prefix = baseText.current.trimEnd();
    onChange(prefix && transcript ? `${prefix}\n${transcript}` : prefix || transcript);
  };

  const stopAudioCapture = () => {
    microphoneStarted.current = false;
    if (audioProcessor.current) audioProcessor.current.onaudioprocess = null;
    audioSource.current?.disconnect();
    audioProcessor.current?.disconnect();
    silentOutput.current?.disconnect();
    audioSource.current = null;
    audioProcessor.current = null;
    silentOutput.current = null;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
    mediaStream.current?.getTracks().forEach((track) => track.stop());
    mediaStream.current = null;
    const context = audioContext.current;
    audioContext.current = null;
    if (context && context.state !== "closed") void context.close();
  };

  const closeSession = (nextState: VoiceState = "idle") => {
    closingIntentionally.current = true;
    stopAudioCapture();
    const activeSocket = socket.current;
    socket.current = null;
    if (activeSocket && activeSocket.readyState < WebSocket.CLOSING) {
      activeSocket.close(1000, "session complete");
    }
    updateState(nextState);
  };

  const fail = (message: string) => {
    setError(message);
    closeSession("error");
  };

  const startMicrophone = async () => {
    if (microphoneStarted.current) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    mediaStream.current = stream;
    if (closingIntentionally.current) {
      stream.getTracks().forEach((track) => track.stop());
      mediaStream.current = null;
      return;
    }

    const context = new AudioContext({ latencyHint: "interactive" });
    await context.resume();
    const source = context.createMediaStreamSource(stream);
    const processor = context.createScriptProcessor(4096, 1, 1);
    const mute = context.createGain();
    mute.gain.value = 0;

    processor.onaudioprocess = (event) => {
      const activeSocket = socket.current;
      if (!activeSocket || activeSocket.readyState !== WebSocket.OPEN) return;
      if (activeSocket.bufferedAmount > 512_000) return;

      const samples = event.inputBuffer.getChannelData(0);
      const pcm = downsampleToPcm16(samples, context.sampleRate);
      activeSocket.send(JSON.stringify({
        event_id: createEventId(),
        type: "input_audio_buffer.append",
        audio: pcmToBase64(pcm),
      }));
    };

    source.connect(processor);
    processor.connect(mute);
    mute.connect(context.destination);
    audioContext.current = context;
    audioSource.current = source;
    audioProcessor.current = processor;
    silentOutput.current = mute;
    microphoneStarted.current = true;
    updateState("listening");
  };

  const handleRealtimeEvent = (message: MessageEvent<string>) => {
    let event: RealtimeEvent;
    try {
      event = JSON.parse(message.data) as RealtimeEvent;
    } catch {
      return;
    }

    if (event.type === "error") {
      fail(event.error?.message ?? "语音识别出现异常，请重新开始。");
      return;
    }

    if (event.type === "conversation.item.input_audio_transcription.failed") {
      fail(event.error?.message ?? "这一段语音识别失败，请重新开始。");
      return;
    }

    if (event.type === "session.updated") {
      void startMicrophone().catch((caught) => {
        const message = caught instanceof DOMException && caught.name === "NotAllowedError"
          ? "需要允许麦克风权限，才能把梦境转成文字。"
          : "无法启动麦克风，请检查浏览器权限后重试。";
        fail(message);
      });
      return;
    }

    if (event.type === "session.finished") {
      closeSession();
      return;
    }

    const isStreaming = event.type === "conversation.item.input_audio_transcription.text";
    const isCompleted = event.type === "conversation.item.input_audio_transcription.completed";
    if (!isStreaming && !isCompleted) return;

    const id = event.item_id ?? "current";
    if (!transcriptSegments.current.has(id)) {
      transcriptOrder.current.push(id);
      transcriptSegments.current.set(id, "");
    }

    if (isStreaming) {
      transcriptSegments.current.set(id, `${event.text ?? ""}${event.stash ?? ""}`);
    }
    if (isCompleted && typeof event.transcript === "string") {
      transcriptSegments.current.set(id, event.transcript);
    }
    renderTranscript();
  };

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === "undefined" || typeof WebSocket === "undefined") {
      fail("当前浏览器不支持实时语音，请换用最新版 Chrome 或 Safari。");
      return;
    }

    if (socket.current) return;

    setError(null);
    closingIntentionally.current = false;
    baseText.current = value.trim();
    transcriptOrder.current = [];
    transcriptSegments.current = new Map();
    updateState("connecting");

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const realtimeSocket = new WebSocket(`${protocol}//${window.location.host}/api/dashscope/realtime`);
      socket.current = realtimeSocket;
      realtimeSocket.addEventListener("message", handleRealtimeEvent);
      realtimeSocket.addEventListener("open", () => {
        realtimeSocket.send(JSON.stringify({
          event_id: createEventId(),
          type: "session.update",
          session: {
            input_audio_format: "pcm",
            sample_rate: TARGET_SAMPLE_RATE,
            input_audio_transcription: { language: "zh" },
            turn_detection: {
              type: "server_vad",
              threshold: 0.2,
              silence_duration_ms: 800,
            },
          },
        }));
      });
      realtimeSocket.addEventListener("error", () => {
        if (!closingIntentionally.current) fail("语音通道连接失败，请重试。");
      });
      realtimeSocket.addEventListener("close", () => {
        if (closingIntentionally.current) return;
        if (stateRef.current === "finalizing") closeSession();
        else fail("语音连接已中断，请重新开始。");
      });
    } catch (caught) {
      const message = caught instanceof Error
          ? caught.message
          : "语音识别启动失败，请稍后重试。";
      fail(message);
    }
  };

  const stop = () => {
    if (state !== "listening") return;
    updateState("finalizing");
    stopAudioCapture();
    const activeSocket = socket.current;
    if (activeSocket?.readyState === WebSocket.OPEN) {
      activeSocket.send(JSON.stringify({ event_id: createEventId(), type: "session.finish" }));
      closeTimer.current = setTimeout(() => closeSession(), 4_000);
    } else {
      closeSession();
    }
  };

  useEffect(() => () => {
    closingIntentionally.current = true;
    stopAudioCapture();
    socket.current?.close();
  }, []);

  const isBusy = state === "connecting" || state === "finalizing";
  const isListening = state === "listening";

  return (
    <div className={`voice-recorder voice-state-${state}`}>
      <button
        type="button"
        className="voice-record-button"
        onClick={isListening ? stop : start}
        disabled={isBusy}
        aria-pressed={isListening}
        aria-describedby="voice-recorder-status"
      >
        <span className="voice-button-icon">
          {isBusy
            ? <LoaderCircle size={16} className="voice-spinner" />
            : isListening
              ? <Square size={13} fill="currentColor" />
              : <Mic size={16} />}
        </span>
        <span>
          <strong>{isListening ? "结束讲述" : state === "connecting" ? "正在连接" : state === "finalizing" ? "整理文字中" : "用声音记录"}</strong>
          <small>{isListening ? "正在实时转成文字" : "支持中文流式识别"}</small>
        </span>
        <span className="voice-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      </button>

      <p id="voice-recorder-status" className={error ? "voice-error" : "voice-privacy"} aria-live="polite">
        {error
          ? <><CircleAlert size={12} /> {error}</>
          : <><AudioLines size={12} /> 音频仅用于本次阿里云百炼识别，页面不会保存录音文件</>}
      </p>
    </div>
  );
}
