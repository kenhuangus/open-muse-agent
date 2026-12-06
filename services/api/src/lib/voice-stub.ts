/**
 * Server-side STT/TTS stub with a clear swap path for Whisper/Kokoro (D5 / FP-17).
 * Set OPEN_MUSE_VOICE_BACKEND=whisper|kokoro when real services are wired.
 */

export type VoiceBackend = "stub" | "whisper" | "kokoro";

export function voiceBackend(): VoiceBackend {
  const v = (process.env.OPEN_MUSE_VOICE_BACKEND ?? "stub").toLowerCase();
  if (v === "whisper" || v === "kokoro") return v;
  return "stub";
}

/** Accepts raw audio bytes; stub returns fixed transcript. */
export function stubStt(audio: Buffer): { text: string; backend: VoiceBackend } {
  void audio;
  return { text: "hello from open-muse stub stt", backend: voiceBackend() };
}

/** Returns WAV-ish bytes (RIFF header + silence payload) for stub TTS. */
export function stubTts(text: string): { audio: Buffer; mimeType: string; backend: VoiceBackend } {
  const payload = Buffer.from(text, "utf8");
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + payload.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(16000, 24);
  header.writeUInt32LE(16000, 28);
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34);
  header.write("data", 36);
  header.writeUInt32LE(payload.length, 40);
  return {
    audio: Buffer.concat([header, payload]),
    mimeType: "audio/wav",
    backend: voiceBackend(),
  };
}

export function voiceRoundtrip(audioIn: Buffer): {
  transcript: string;
  audioOut: Buffer;
  mimeType: string;
  backend: VoiceBackend;
} {
  const stt = stubStt(audioIn);
  const tts = stubTts(stt.text);
  return {
    transcript: stt.text,
    audioOut: tts.audio,
    mimeType: tts.mimeType,
    backend: stt.backend,
  };
}
