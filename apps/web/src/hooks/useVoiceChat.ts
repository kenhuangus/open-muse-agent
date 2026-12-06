"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createSpeechRecognition,
  loadVoicePrefs,
  saveVoicePrefs,
  speechRecognitionSupported,
  speechSynthesisSupported,
  speakText,
  stopSpeaking,
  type VoicePrefs,
} from "@/lib/voice";

export function useVoiceChat(options: {
  onTranscript: (text: string, isFinal: boolean) => void;
}) {
  const [prefs, setPrefs] = useState<VoicePrefs>({
    speakReplies: false,
    autoSendAfterListen: true,
  });
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  // Defer browser capability checks until after mount to avoid SSR/client HTML mismatch (React #418).
  const [mounted, setMounted] = useState(false);
  const recRef = useRef<ReturnType<typeof createSpeechRecognition>>(null);

  useEffect(() => {
    setMounted(true);
    setPrefs(loadVoicePrefs());
  }, []);

  const updatePrefs = useCallback((patch: Partial<VoicePrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveVoicePrefs(next);
      return next;
    });
  }, []);

  const stopListening = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  const onTranscriptRef = useRef(options.onTranscript);
  onTranscriptRef.current = options.onTranscript;

  const startListening = useCallback(() => {
    setVoiceError(null);
    if (!speechRecognitionSupported()) {
      setVoiceError("Speech input is not supported in this browser.");
      return;
    }
    stopSpeaking();
    const rec = createSpeechRecognition();
    if (!rec) {
      setVoiceError("Could not start microphone.");
      return;
    }
    recRef.current = rec;
    rec.onresult = (ev) => {
      let interim = "";
      let finalText = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const chunk = ev.results[i][0]?.transcript ?? "";
        if (ev.results[i].isFinal) finalText += chunk;
        else interim += chunk;
      }
      const show = finalText || interim;
      if (show.trim()) onTranscriptRef.current(show.trim(), Boolean(finalText));
    };
    rec.onerror = (ev) => {
      if (ev.error !== "aborted") {
        setVoiceError(
          ev.error === "not-allowed"
            ? "Microphone permission denied."
            : `Voice input error: ${ev.error}`
        );
      }
      setListening(false);
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
      setListening(true);
    } catch {
      setVoiceError("Could not access the microphone.");
      setListening(false);
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (listening) stopListening();
    else startListening();
  }, [listening, startListening, stopListening]);

  const speakReply = useCallback(
    (text: string) => {
      if (!prefs.speakReplies || !speechSynthesisSupported()) return;
      speakText(text);
    },
    [prefs.speakReplies]
  );

  const toggleSpeakReplies = useCallback(() => {
    updatePrefs({ speakReplies: !prefs.speakReplies });
    if (prefs.speakReplies) stopSpeaking();
  }, [prefs.speakReplies, updatePrefs]);

  useEffect(() => {
    return () => {
      recRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  return {
    prefs,
    listening,
    voiceError,
    canListen: mounted && speechRecognitionSupported(),
    canSpeak: mounted && speechSynthesisSupported(),
    toggleListening,
    stopListening,
    toggleSpeakReplies,
    speakReply,
    clearVoiceError: () => setVoiceError(null),
  };
}