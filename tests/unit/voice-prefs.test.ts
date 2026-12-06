import { describe, it, expect, beforeEach, vi } from "vitest";
import { VOICE_PREFS_KEY, loadVoicePrefs, saveVoicePrefs } from "../../apps/web/src/lib/voice";

describe("voice prefs", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });
    vi.stubGlobal("window", { localStorage });
  });

  it("defaults speakReplies to false", () => {
    expect(loadVoicePrefs().speakReplies).toBe(false);
  });

  it("round-trips preferences", () => {
    saveVoicePrefs({ speakReplies: true, autoSendAfterListen: false });
    const raw = localStorage.getItem(VOICE_PREFS_KEY);
    expect(raw).toContain("speakReplies");
    expect(loadVoicePrefs().speakReplies).toBe(true);
    expect(loadVoicePrefs().autoSendAfterListen).toBe(false);
  });
});