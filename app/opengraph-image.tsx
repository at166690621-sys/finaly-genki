import { ImageResponse } from "next/og";

export const alt = "Genki — Track meals, movement, and hydration. Small habits. Good days.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "64px 72px", background: "#0c0c0c", color: "#eeede8", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 48, fontWeight: 700 }}>Genki</span>
          <span style={{ fontSize: 22, color: "#b5b5b5" }}>genkifit.online</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 80, fontWeight: 700, letterSpacing: "-3px", lineHeight: 1.05 }}>Small habits. Good days.</div>
          <div style={{ fontSize: 32, color: "#c5c5c5" }}>Track meals, movement, and hydration.</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#b5b5b5", borderTop: "1px solid #404040", paddingTop: 24 }}>Your daily health companion · Available for Android</div>
      </div>
    ),
    size,
  );
}
