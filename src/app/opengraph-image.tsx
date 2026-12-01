import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — Premium Indian Hing`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "radial-gradient(circle at 78% 60%, #7a4a1c 0%, #183B2B 45%, #0e2519 100%)",
          color: "#FFF8E9",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 10, color: "#C9A24A" }}>THE GOLDEN AMRIT</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 92, lineHeight: 1.02 }}>Small Pinch.</div>
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1.02, color: "#E4C97F", fontStyle: "italic" }}>Extraordinary Flavour.</div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 28, color: "rgba(255,248,233,0.7)" }}>{siteConfig.tagline}</div>
      </div>
    ),
    size,
  );
}
