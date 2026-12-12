import { ImageResponse } from "next/og";
import { identity } from "@/lib/identity";

export const alt = identity.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function SocialImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        background: "#f7f6f2",
        color: "#263b32",
        border: "28px solid #e5e2da",
        padding: 85,
      }}
    >
      <div style={{ fontSize: 27, letterSpacing: 7, textTransform: "uppercase", marginBottom: 30 }}>
        {identity.name}
      </div>
      <div style={{ fontSize: 67, lineHeight: 1.03, maxWidth: 930 }}>{identity.positioning}</div>
    </div>,
    size,
  );
}
