/** Browser-native speech I/O (local; no cloud STT/TTS required for MVP). */

export const VOICE_PREFS_KEY = "open-muse-voice-prefs";

export type VoicePrefs = {
  speakReplies: boolean;
  autoSendAfterListen: boolean;
};

const DEFAULT_PREFS: VoicePrefs = {
  speakReplies: false,
  autoSendAfterListen: true,
};

export function loadVoicePrefs(): VoicePrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(VOICE_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<VoicePrefs>;
    return {
      speakReplies: parsed.speakReplies ?? DEFAULT_PREFS.speakReplies,
      autoSendAfterListen: parsed.autoSendAfterListen ?? DEFAULT_PREFS.autoSendAfterListen,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveVoicePrefs(prefs: VoicePrefs): void {
  localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(prefs));
}

export function speechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
  );
}

export function speechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking(): void {
  if (!speechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(text: string, onEnd?: () => void): void {
  if (!speechSynthesisSupported()) return;
  stopSpeaking();
  const cleaned = text.replace(/\[E2E stub\]/gi, "").trim();
  if (!cleaned) return;
  const utter = new SpeechSynthesisUtterance(cleaned.slice(0, 4000));
  utter.rate = 1;
  utter.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const en =
    voices.find((v) => v.lang.startsWith("en") && !v.name.includes("Google")) ??
    voices.find((v) => v.lang.startsWith("en")) ??
    voices[0];
  if (en) utter.voice = en;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0?: { transcript?: string };
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
      .SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
      .webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.continuous = false;
  rec.interimResults = true;
  rec.lang =
    typeof navigator !== "undefined" && navigator.language
      ? navigator.language
      : "en-US";
  return rec;
}