"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface VoiceCallProps {
  onCallEnd?: (duration: number, transcript: string) => void;
  onTranscript?: (text: string) => void;
  supportNumber?: string;
}

type CallState = "idle" | "connecting" | "connected" | "ended";
type AgentState = "listening" | "processing" | "speaking";

export default function VoiceCall({
  onCallEnd,
  onTranscript,
  supportNumber = "1-800-CIVIC",
}: VoiceCallProps) {
  const [callState, setCallState] = useState<CallState>("idle");
  const [agentState, setAgentState] = useState<AgentState>("listening");
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [showTranscript, setShowTranscript] = useState(true);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isRecordingRef = useRef(false);
  const isSpeakingRef = useRef(false); // true while AI audio is playing

  // Format duration as MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // ── Silence detection constants ──
  const SILENCE_THRESHOLD = 15; // volume level below this = silence
  const SILENCE_DURATION_MS = 2000; // 2 seconds of silence = done speaking

  // ── Start recording a fresh segment ──
  const startRecordingSegment = useCallback(() => {
    if (!streamRef.current || isSpeakingRef.current) return;

    // Stop any existing recorder
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(streamRef.current, {
      mimeType: "audio/webm;codecs=opus",
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      if (chunks.length === 0 || isSpeakingRef.current) return;

      const blob = new Blob(chunks, { type: "audio/webm;codecs=opus" });

      // Only send if we have a meaningful amount of audio (>1KB)
      if (
        blob.size > 1000 &&
        socketRef.current?.readyState === WebSocket.OPEN
      ) {
        console.log(`Sending ${blob.size} bytes of audio`);
        setAgentState("processing");
        socketRef.current.send(blob);
      } else {
        // Too small — restart listening
        if (!isSpeakingRef.current) startRecordingSegment();
      }
    };

    mediaRecorderRef.current = recorder;
    isRecordingRef.current = true;
    // Record in 250ms timeslice chunks so ondataavailable fires regularly
    recorder.start(250);
    setAgentState("listening");
    console.log("Recording segment started");
  }, []);

  // ── Monitor audio levels for silence detection ──
  const monitorSilence = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

    const check = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setVolume(Math.min(100, avg * 2));

      // Silence detection
      if (avg < SILENCE_THRESHOLD) {
        // Start silence countdown if not already running
        if (
          !silenceTimerRef.current &&
          isRecordingRef.current &&
          !isSpeakingRef.current
        ) {
          silenceTimerRef.current = setTimeout(() => {
            // Silence detected — stop current recording to trigger send
            if (
              mediaRecorderRef.current &&
              mediaRecorderRef.current.state === "recording"
            ) {
              console.log("Silence detected — sending audio");
              isRecordingRef.current = false;
              mediaRecorderRef.current.stop();
            }
            silenceTimerRef.current = null;
          }, SILENCE_DURATION_MS);
        }
      } else {
        // Sound detected — cancel silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      }

      animationRef.current = requestAnimationFrame(check);
    };

    check();
  }, []);

  // ── Start the call ──
  const startCall = useCallback(async () => {
    setCallState("connecting");
    setDuration(0);
    setTranscript("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      // Set up audio analysis
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      // Connect WebSocket
      const host = window.location.hostname || "localhost";
      const ws = new WebSocket(`ws://${host}:5001`);
      socketRef.current = ws;

      ws.binaryType = "arraybuffer";

      ws.onopen = () => {
        console.log("WebSocket connected");
        setCallState("connected");

        // Start call timer
        timerRef.current = setInterval(() => {
          setDuration((prev) => prev + 1);
        }, 1000);

        // Start silence monitoring
        monitorSilence();

        // Don't start recording yet — wait for the greeting to finish
      };

      ws.onmessage = async (event) => {
        if (typeof event.data === "string") {
          try {
            const data = JSON.parse(event.data);

            if (data.type === "response") {
              // Text response from agent
              if (data.transcript) {
                const entry = `You: ${data.transcript}\nOperator: ${data.response}`;
                setTranscript((prev) =>
                  prev ? prev + "\n" + entry : entry
                );
                onTranscript?.(data.transcript);
              } else if (data.response) {
                // Greeting (no citizen transcript)
                const entry = `Operator: ${data.response}`;
                setTranscript((prev) =>
                  prev ? prev + "\n" + entry : entry
                );
              }
              setAgentState("speaking");
              isSpeakingRef.current = true;
            } else if (data.type === "listening") {
              // Agent is ready for more input
              setAgentState("listening");
              isSpeakingRef.current = false;
              startRecordingSegment();
            }
          } catch (e) {
            console.error("Parse error:", e);
          }
        } else if (event.data instanceof ArrayBuffer) {
          // Audio response from agent — play it
          setAgentState("speaking");
          isSpeakingRef.current = true;

          // Stop any current recording while agent speaks
          if (
            mediaRecorderRef.current &&
            mediaRecorderRef.current.state === "recording"
          ) {
            mediaRecorderRef.current.stop();
            isRecordingRef.current = false;
          }

          const blob = new Blob([event.data], { type: "audio/mpeg" });
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);

          audio.onended = () => {
            URL.revokeObjectURL(url);
            isSpeakingRef.current = false;
            setAgentState("listening");
            // Resume recording after agent finishes speaking
            startRecordingSegment();
          };

          audio.onerror = () => {
            URL.revokeObjectURL(url);
            isSpeakingRef.current = false;
            setAgentState("listening");
            startRecordingSegment();
          };

          audio.play().catch((err) => {
            console.error("Audio playback error:", err);
            isSpeakingRef.current = false;
            setAgentState("listening");
            startRecordingSegment();
          });
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setTranscript(
          (prev) =>
            prev +
            "\n[System: Could not connect to Voice Agent. Ensure Python server is running.]"
        );
      };

      ws.onclose = () => {
        console.log("WebSocket closed");
      };
    } catch (err) {
      console.error("Microphone access denied:", err);
      setCallState("idle");
    }
  }, [monitorSilence, startRecordingSegment, onTranscript]);

  // ── End call ──
  const endCall = useCallback(() => {
    setCallState("ended");

    if (timerRef.current) clearInterval(timerRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
    if (streamRef.current)
      streamRef.current.getTracks().forEach((t) => t.stop());
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    )
      mediaRecorderRef.current.stop();
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN)
      socketRef.current.close();

    setVolume(0);
    isSpeakingRef.current = false;
    isRecordingRef.current = false;
    onCallEnd?.(duration, transcript);
  }, [duration, transcript, onCallEnd]);

  // ── Toggle mute ──
  const toggleMute = useCallback(() => {
    if (streamRef.current) {
      streamRef.current
        .getAudioTracks()
        .forEach((track) => (track.enabled = isMuted));
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  // ── Reset call ──
  const resetCall = useCallback(() => {
    setCallState("idle");
    setDuration(0);
    setTranscript("");
    setAgentState("listening");
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (streamRef.current)
        streamRef.current.getTracks().forEach((t) => t.stop());
      if (socketRef.current) socketRef.current.close();
    };
  }, []);

  const agentStateLabel = {
    listening: "Listening...",
    processing: "AI is thinking...",
    speaking: "Operator speaking...",
  };

  const agentStateIcon = {
    listening: "hearing",
    processing: "psychology",
    speaking: "record_voice_over",
  };

  return (
    <div className="bg-inverse-surface text-inverse-on-surface rounded-2xl overflow-hidden">
      {/* Call Header */}
      <div className="p-6 text-center">
        {callState === "idle" && (
          <>
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl text-primary">
                support_agent
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-1">
              Call CivicVillage Support
            </h3>
            <p className="text-inverse-on-surface/70 text-sm mb-2">
              {supportNumber}
            </p>
            <p className="text-inverse-on-surface/50 text-xs">
              Live AI operator powered by Gemma 4 — speak naturally
            </p>
          </>
        )}

        {callState === "connecting" && (
          <>
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <span className="material-symbols-outlined text-4xl text-primary">
                phone_in_talk
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-1">
              Connecting to AI Operator...
            </h3>
            <p className="text-inverse-on-surface/70 text-sm">
              Setting up secure voice channel
            </p>
          </>
        )}

        {callState === "connected" && (
          <>
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 transition-all ${
                agentState === "speaking"
                  ? "bg-secondary/30"
                  : agentState === "processing"
                  ? "bg-tertiary/30 animate-pulse"
                  : "bg-primary/20"
              }`}
              style={{
                boxShadow:
                  agentState === "listening"
                    ? `0 0 0 ${volume / 8}px rgba(0, 108, 75, 0.4)`
                    : agentState === "speaking"
                    ? "0 0 0 8px rgba(0, 108, 75, 0.2)"
                    : undefined,
              }}
            >
              <span
                className="material-symbols-outlined text-4xl text-secondary"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {agentStateIcon[agentState]}
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-1">
              {agentStateLabel[agentState]}
            </h3>
            <p className="text-2xl font-mono text-secondary">
              {formatDuration(duration)}
            </p>
            {agentState === "listening" && (
              <p className="text-xs text-inverse-on-surface/70 mt-2">
                Speak naturally — AI auto-detects when you pause
              </p>
            )}
          </>
        )}

        {callState === "ended" && (
          <>
            <div className="w-20 h-20 bg-outline/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl text-outline">
                call_end
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-1">Call Ended</h3>
            <p className="text-inverse-on-surface/70 text-sm">
              Duration: {formatDuration(duration)}
            </p>
          </>
        )}
      </div>

      {/* Live Transcript */}
      {(callState === "connected" || callState === "ended") && transcript && (
        <div className="px-6 pb-4">
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="flex items-center gap-2 text-xs text-inverse-on-surface/70 mb-2"
          >
            <span className="material-symbols-outlined text-sm">
              {showTranscript ? "expand_less" : "expand_more"}
            </span>
            {showTranscript ? "Hide" : "Show"} Transcript
          </button>
          {showTranscript && (
            <div className="bg-inverse-surface/50 rounded-lg p-3 max-h-40 overflow-y-auto text-sm">
              {transcript.split("\n").map((line, i) => (
                <p
                  key={i}
                  className={`mb-1 ${
                    line.startsWith("You:")
                      ? "text-primary-fixed-dim"
                      : line.startsWith("Operator:")
                      ? "text-inverse-on-surface/90"
                      : "text-inverse-on-surface/50"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Call Controls */}
      <div className="p-6 bg-black/20">
        {callState === "idle" && (
          <button
            onClick={startCall}
            className="w-full bg-secondary text-on-secondary py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:brightness-110 transition-all"
          >
            <span className="material-symbols-outlined">call</span>
            Start Live Call
          </button>
        )}

        {callState === "connecting" && (
          <button
            onClick={endCall}
            className="w-full bg-error text-on-error py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">call_end</span>
            Cancel
          </button>
        )}

        {callState === "connected" && (
          <div className="flex gap-4 justify-center items-center">
            <button
              onClick={toggleMute}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isMuted
                  ? "bg-error/20 text-error"
                  : "bg-white/10 text-white"
              }`}
            >
              <span className="material-symbols-outlined">
                {isMuted ? "mic_off" : "mic"}
              </span>
            </button>
            <button
              onClick={endCall}
              className="w-14 h-14 bg-error text-on-error rounded-full flex items-center justify-center hover:brightness-110 transition-all"
            >
              <span className="material-symbols-outlined">call_end</span>
            </button>
          </div>
        )}

        {callState === "ended" && (
          <div className="flex gap-4">
            <button
              onClick={resetCall}
              className="flex-1 bg-white/10 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
            >
              <span className="material-symbols-outlined">refresh</span>
              Call Again
            </button>
            <button
              onClick={() => onCallEnd?.(duration, transcript)}
              className="flex-1 bg-secondary text-on-secondary py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:brightness-110 transition-all"
            >
              <span className="material-symbols-outlined">check</span>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
