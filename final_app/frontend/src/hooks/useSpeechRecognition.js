import { useCallback, useEffect, useRef, useState } from "react";

// Practical 9: Web Speech API (speech-to-text) with feature detection.
// Chrome and Edge expose it as webkitSpeechRecognition; Firefox has none,
// so the page falls back to typing.
const Recognition = typeof window !== "undefined"
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : undefined;

const MESSAGES = {
  "not-allowed": "Microphone permission was denied. Allow the microphone in the browser and try again.",
  "service-not-allowed": "Speech recognition is blocked in this browser. Please type instead.",
  "no-speech": "No speech was detected. Please try again.",
  "audio-capture": "No microphone was found.",
  network: "The speech service could not be reached (network error). Please type instead.",
  aborted: "",
};

export function useSpeechRecognition({ lang = "en-IN" } = {}) {
  const supported = Boolean(Recognition);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const rec = useRef(null);

  useEffect(() => () => rec.current?.abort(), []);

  const start = useCallback(() => {
    if (!supported) return;
    rec.current?.abort();
    const r = new Recognition();
    r.lang = lang;
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onstart = () => { setListening(true); setError(""); setInterim(""); setTranscript(""); };
    r.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += piece; else interimText += piece;
      }
      setInterim(interimText);
      if (finalText) setTranscript(finalText.trim());
    };
    r.onerror = (event) => setError(MESSAGES[event.error] ?? `Speech recognition error: ${event.error}`);
    r.onend = () => { setListening(false); setInterim(""); };
    rec.current = r;
    try { r.start(); } catch (e) { setError(e.message); }
  }, [supported, lang]);

  const stop = useCallback(() => rec.current?.stop(), []);

  return { supported, listening, interim, transcript, error, start, stop };
}
