"use client";

import { useEffect, useRef, useState } from "react";

export function PublicationListening() {
  const [available, setAvailable] = useState(false);
  const [rate, setRate] = useState(1);
  const [status, setStatus] = useState("Ready");
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    setAvailable("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    return () => { if (current.current) window.speechSynthesis.cancel(); };
  }, []);
  function stop() {
    current.current = null;
    window.speechSynthesis.cancel();
    setStatus("Stopped");
  }
  function play() {
    const synth = window.speechSynthesis;
    const voice = synth.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith("en"));
    if (!voice) { setStatus("No local English voice available on this device."); return; }
    const text = Array.from(document.querySelectorAll<HTMLElement>("[data-listening-section]")).map(section => section.textContent ?? "").join("\n");
    if (!text.trim()) return;
    stop();
    const parts = text.match(/[^.!?]+[.!?]*|[.!?]+/g) ?? [text];
    let index = 0;
    const localVoice = voice;
    function next() {
      const part = parts[index++];
      if (!part) { current.current = null; setStatus("Finished"); return; }
      const utterance = new SpeechSynthesisUtterance(part);
      utterance.voice = localVoice;
      utterance.rate = rate;
      current.current = utterance;
      utterance.onend = () => { if (current.current === utterance) next(); };
      utterance.onerror = () => { if (current.current === utterance) { current.current = null; setStatus("Playback unavailable"); } };
      synth.speak(utterance);
    }
    setStatus("Playing");
    next();
  }
  return (
    <section aria-label="Listen to publication">
      <h2>Listen</h2>
      {available ? <>
        <label>Playback speed <select value={rate} onChange={e => setRate(Number(e.target.value))} disabled={status === "Playing" || status === "Paused"}>
          <option value={0.8}>0.8x</option><option value={1}>1x</option><option value={1.25}>1.25x</option><option value={1.5}>1.5x</option>
        </select></label>
        <div className="reading-controls">
          <button type="button" onClick={play}>Start listening</button>
          <button type="button" disabled={status !== "Playing"} onClick={() => { window.speechSynthesis.pause(); setStatus("Paused"); }}>Pause</button>
          <button type="button" disabled={status !== "Paused"} onClick={() => { window.speechSynthesis.resume(); setStatus("Playing"); }}>Resume</button>
          <button type="button" onClick={stop}>Stop</button>
        </div>
        <p role="status">{status}</p>
        <p>Device-generated narration using an available local English voice. Not an author recording.</p>
      </> : <p>Listening is unavailable in this browser. The complete text remains accessible.</p>}
    </section>
  );
}
