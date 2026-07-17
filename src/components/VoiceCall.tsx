"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface VoiceCallProps {
  onCallEnd?: (duration: number, transcript: string) => void;
  onTranscript?: (text: string) => void;
  supportNumber?: string;
}

type CallState = "idle" | "connecting" | "connected" | "ended";

export default function VoiceCall({
  onCallEnd,
  onTranscript,
  supportNumber = "1-800-CIVIC",
}: VoiceCallProps) {
  const [callState, setCallState] = useState<CallState>("idle");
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
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Simulated call responses for demo
  const simulatedResponses = [
    "Thank you for calling CivicVillage Support. How can I assist you today?",
    "I understand. Can you please describe the issue you're experiencing?",
    "I've noted your concern. Can you provide the location of the issue?",
    "Thank you for that information. I'm creating a report for you now.",
    "Your report has been submitted successfully. Is there anything else I can help you with?",
  ];
  const responseIndexRef = useRef(0);

  // Format duration as MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Start audio visualization
  const startAudioVisualization = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

      const updateVolume = () => {
        if (analyserRef.current && !isMuted) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          setVolume(Math.min(100, average * 2));
        }
        animationRef.current = requestAnimationFrame(updateVolume);
      };

      updateVolume();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  }, [isMuted]);

  // Initialize speech recognition for call transcript
  useEffect(() => {
    if (typeof window !== "undefined" && callState === "connected") {
      const SpeechRecognitionAPI =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognitionAPI) {
        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
          let finalText = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalText += event.results[i][0].transcript;
            }
          }
          if (finalText) {
            const newEntry = `You: ${finalText}`;
            setTranscript((prev) => (prev ? prev + "\n" + newEntry : newEntry));
            onTranscript?.(finalText);

            // Simulate operator response
            setTimeout(() => {
              const response = simulatedResponses[responseIndexRef.current % simulatedResponses.length];
              setTranscript((prev) => prev + "\n" + `Operator: ${response}`);
              responseIndexRef.current++;

              // Text-to-speech for operator response
              if ("speechSynthesis" in window) {
                const utterance = new SpeechSynthesisUtterance(response);
                utterance.rate = 1;
                utterance.pitch = 1;
                window.speechSynthesis.speak(utterance);
              }
            }, 1500);
          }
        };

        recognition.onerror = (event) => {
          console.error("Speech recognition error:", event.error);
        };

        recognitionRef.current = recognition;

        try {
          recognition.start();
        } catch (e) {
          console.error("Failed to start recognition:", e);
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [callState, onTranscript]);

  // Start call
  const startCall = useCallback(async () => {
    setCallState("connecting");
    setDuration(0);
    setTranscript("");
    responseIndexRef.current = 0;

    // Simulate connection delay
    setTimeout(async () => {
      setCallState("connected");
      await startAudioVisualization();

      // Start call timer
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      // Initial greeting
      setTimeout(() => {
        const greeting = simulatedResponses[0];
        setTranscript(`Operator: ${greeting}`);
        responseIndexRef.current = 1;

        if ("speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(greeting);
          window.speechSynthesis.speak(utterance);
        }
      }, 1000);
    }, 2000);
  }, [startAudioVisualization]);

  // End call
  const endCall = useCallback(() => {
    setCallState("ended");

    // Stop timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Stop audio
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    // Stop any ongoing speech
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setVolume(0);
    onCallEnd?.(duration, transcript);
  }, [duration, transcript, onCallEnd]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  // Reset call
  const resetCall = useCallback(() => {
    setCallState("idle");
    setDuration(0);
    setTranscript("");
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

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
            <h3 className="text-xl font-semibold mb-1">Call CivicVillage Support</h3>
            <p className="text-inverse-on-surface/70 text-sm mb-2">{supportNumber}</p>
            <p className="text-inverse-on-surface/50 text-xs">
              Speak directly with an operator to report your issue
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
            <h3 className="text-xl font-semibold mb-1">Connecting...</h3>
            <p className="text-inverse-on-surface/70 text-sm">Please wait</p>
          </>
        )}

        {callState === "connected" && (
          <>
            <div
              className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all"
              style={{
                boxShadow: `0 0 0 ${volume / 8}px rgba(0, 108, 75, 0.4)`,
              }}
            >
              <span
                className="material-symbols-outlined text-4xl text-secondary"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                headset_mic
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-1">Call Connected</h3>
            <p className="text-2xl font-mono text-secondary">{formatDuration(duration)}</p>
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
                    line.startsWith("You:") ? "text-primary-fixed-dim" : "text-inverse-on-surface/80"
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
            Start Call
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
          <div className="flex gap-4 justify-center">
            <button
              onClick={toggleMute}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isMuted ? "bg-error/20 text-error" : "bg-white/10 text-white"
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
            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                showTranscript ? "bg-primary/20 text-primary" : "bg-white/10 text-white"
              }`}
            >
              <span className="material-symbols-outlined">subtitles</span>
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
