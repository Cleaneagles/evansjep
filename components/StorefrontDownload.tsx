"use client";

import { useState } from "react";

export function StorefrontDownload() {
  const [status, setStatus] = useState("");
  async function downloadTemplate() {
    try {
      const { createStorefrontDocument } = await import("@/lib/storefront-document");
      const url = URL.createObjectURL(new Blob([createStorefrontDocument()], { type: "text/html;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "evans-jep-storefront-starter.html";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Template prepared. Open the downloaded HTML file in your browser.");
    } catch {
      setStatus("The download could not be prepared. Please try again.");
    }
  }
  return (
    <div>
      <button type="button" onClick={downloadTemplate}>Download the HTML starter</button>
      <p role="status">{status}</p>
    </div>
  );
}
