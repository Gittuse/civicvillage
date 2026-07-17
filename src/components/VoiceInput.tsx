"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  onRecordingChange?: (isRecording: boolean) => void;
  language?: string;
}

export default function VoiceInput({
  onTranscript,
  onRecordingChange,
  language = "en-US",
}: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [volume, setVolume] = useState(0);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);
  const isRecordingRef = useRef(false);

  // Update ref when state changes
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  // Check for browser support
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognitionAPI =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognitionAPI) {
        setIsSupported(false);
        return;
      }

      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalText += result[0].transcript;
          } else {
            interimText += result[0].transcript;
          }
        }

        if (finalText) {
          setTranscript((prev) => (prev + " " + finalText).trim());
          onTranscript(finalText);
        }
        setInterimTranscript(interimText);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setIsSupported(false);
        }
        setIsRecording(false);
        onRecordingChange?.(false);
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          // Restart if still recording
          try {
            recognition.start();
          } catch (e) {
            console.error("Failed to restart recognition:", e);
          }
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [language, onTranscript, onRecordingChange]);

  // Audio visualization
  const startAudioVisualization = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

      const updateVolume = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          setVolume(Math.min(100, average * 1.5));
        }
        animationRef.current = requestAnimationFrame(updateVolume);
      };

      updateVolume();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  }, []);

  const stopAudioVisualization = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setVolume(0);
  }, []);

  const startRecording = useCallback(async () => {
    if (!recognitionRef.current) return;

    setTranscript("");
    setInterimTranscript("");
    setIsRecording(true);
    onRecordingChange?.(true);

    try {
      recognitionRef.current.start();
      await startAudioVisualization();
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  }, [onRecordingChange, startAudioVisualization]);

  const stopRecording = useCallback(() => {
    if (!recognitionRef.current) return;

    setIsRecording(false);
    onRecordingChange?.(false);
    recognitionRef.current.stop();
    stopAudioVisualization();
  }, [onRecordingChange, stopAudioVisualization]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  if (!isSupported) {
    return (
      <div className="flex items-center gap-2 p-3 bg-error-container rounded-lg">
        <span className="material-symbols-outlined text-error">mic_off</span>
        <span className="text-sm text-on-error-container">
          Voice input is not supported in your browser
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Recording Button with Volume Visualization */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleRecording}
          className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg ${
            isRecording
              ? "bg-error text-on-error"
              : "bg-primary text-on-primary hover:brightness-110"
          }`}
          style={{
            boxShadow: isRecording
              ? `0 0 0 ${volume / 5}px rgba(186, 26, 26, 0.3)`
              : undefined,
          }}
        >
          <span className="material-symbols-outlined text-3xl">
            {isRecording ? "stop" : "mic"}
          </span>
          {isRecording && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-error rounded-full animate-pulse"></span>
          )}
        </button>

        <div className="flex-1">
          {isRecording ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-error rounded-full animate-pulse"></span>
                <span className="text-sm font-semibold text-error">Recording...</span>
              </div>
              {/* Volume Bar */}
              <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-75 rounded-full"
                  style={{ width: `${volume}%` }}
                ></div>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-on-surface">Tap to speak</p>
              <p className="text-xs text-on-surface-variant">
                Describe the issue using your voice
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live Transcript */}
      {(transcript || interimTranscript) && (
        <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
          <div className="flex items-start gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-sm">
              format_quote
            </span>
            <span className="text-xs font-semibold text-primary uppercase">
              Live Transcript
            </span>
          </div>
          <p className="text-on-surface">
            {transcript}
            <span className="text-on-surface-variant opacity-60">
              {interimTranscript}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
