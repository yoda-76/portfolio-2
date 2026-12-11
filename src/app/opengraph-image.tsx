import { ImageResponse } from "next/og";

export const alt = "Yadvendra Sharma — Backend Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0a0a0a", color: "#fafafa", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, border: "2px solid #262626" }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, color: "#6b6b6b" }}>YS / PORTFOLIO</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>
            I build systems that move&nbsp;<span style={{ color: "#ff3b3b" }}>money</span>
          </div>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3, color: "#6b6b6b" }}>and process markets.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#a3a3a3" }}>
          <span>Yadvendra Sharma · Backend Engineer</span>
          <span style={{ color: "#ff3b3b" }}>● open to work</span>
        </div>
      </div>
    ),
    size,
  );
}
