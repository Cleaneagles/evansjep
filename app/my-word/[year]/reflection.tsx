"use client";
import { useState } from "react";
export function Reflection({ year }: { year: number }) {
  const [word, setWord] = useState("");
  const [prayer, setPrayer] = useState("");
  const [commitments, setCommitments] = useState("");
  const [status, setStatus] = useState("");
  async function downloadCard() {
    try {
      const img = new Image();
      img.src = "/my-word-2027.svg";
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image export unavailable");
      context.drawImage(img, 0, 0, 1080, 1920);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Image export unavailable");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "my-word-2027.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("PNG declaration card prepared.");
    } catch {
      setStatus("PNG export was unavailable. The SVG card is still available.");
    }
  }
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Word — " + year, url: location.href });
      } else {
        await navigator.clipboard.writeText(location.href);
        setStatus("Link copied.");
      }
    } catch {
      setStatus("Sharing was not completed.");
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          "My Word — " +
            year +
            "\n\n" +
            word +
            "\n\nPrayer\n" +
            prayer +
            "\n\nCommitments\n" +
            commitments,
        ],
        { type: "text/plain" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-reflection-" + year + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <button type="button" onClick={downloadCard}>
        Download declaration card (PNG)
      </button>
      <button type="button" onClick={share}>
        Share declaration
      </button>
      <p role="status">{status}</p>
      <details>
        <summary>Your private reflection</summary>
        <p>
          Nothing is submitted or saved by this page. Download your reflection before leaving. Anyone
          with access to your device or downloaded file may read it.
        </p>
        <label>
          Your word
          <input value={word} onChange={(e) => setWord(e.target.value)} maxLength={200} />
        </label>
        <label>
          Your prayer
          <textarea value={prayer} onChange={(e) => setPrayer(e.target.value)} rows={5} />
        </label>
        <label>
          Your commitments
          <textarea value={commitments} onChange={(e) => setCommitments(e.target.value)} rows={5} />
        </label>
        <button type="button" onClick={download}>
          Download private reflection
        </button>
        <button
          type="button"
          onClick={() => {
            setWord("");
            setPrayer("");
            setCommitments("");
          }}
        >
          Clear reflection
        </button>
      </details>
    </>
  );
}
