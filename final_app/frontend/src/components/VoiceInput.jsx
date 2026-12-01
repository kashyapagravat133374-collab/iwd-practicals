import { useEffect } from "react";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";

// Microphone button for the sentiment form (Practical 9).
// The recognised text is put in the textarea with source = "voice";
// the user can edit it before pressing Analyze.
export default function VoiceInput({ onText, disabled }) {
  const { supported, listening, interim, transcript, error, start, stop } = useSpeechRecognition({ lang: "en-IN" });

  useEffect(() => { if (transcript) onText(transcript); }, [transcript]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!supported) {
    return (
      <div className="alert alert-warn voice-box" role="status">
        Voice input is not supported in this browser (the Web Speech API is available in Chrome and Edge).
        Please type your sentence instead.
      </div>
    );
  }
  return (
    <div className="voice-box">
      <div className="row">
        <button type="button" className={`btn btn-sm ${listening ? "btn-rec" : ""}`} disabled={disabled}
          onClick={listening ? stop : start} aria-pressed={listening}>
          <span className={`mic-dot${listening ? " on" : ""}`} aria-hidden="true" />
          {listening ? "Stop listening" : "Speak"}
        </button>
        <span className="card-note">{listening ? "Listening… (en-IN)" : "Web Speech API · en-IN"}</span>
      </div>
      {interim && <p className="hint voice-interim">“{interim}”</p>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
    </div>
  );
}
