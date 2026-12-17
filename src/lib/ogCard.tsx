import { ImageResponse } from "next/og";

export interface OgCardConfig {
  badge: string;
  title: string;
  subtitle: string;
  footerRight: string;
}

export function renderS7farOgCard(config: OgCardConfig) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "linear-gradient(135deg, #050507 0%, #0e0e14 55%, #1d0408 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "22px",
            border: "2px solid rgba(229, 9, 20, 0.55)",
            borderRadius: "24px",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(229, 9, 20, 0.7)",
              background: "rgba(229, 9, 20, 0.14)",
              color: "#ff5a66",
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "4px",
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                background: "#e50914",
              }}
            />
            {config.badge}
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "5px",
              color: "#d4d4dc",
            }}
          >
            SB7 · 04
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", zIndex: 2 }}>
          <div
            style={{
              fontSize: "92px",
              fontWeight: 900,
              letterSpacing: "-2px",
              lineHeight: 1.02,
              color: "#ffffff",
            }}
          >
            {config.title}
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 600,
              color: "#d4d4dc",
              maxWidth: "920px",
              lineHeight: 1.35,
            }}
          >
            {config.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            zIndex: 2,
          }}
        >
          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "3px",
              color: "rgba(255,255,255,0.7)",
            }}
          >
            T.ME/SAFARHALLIEV · S7FAR GLOBAL PORTAL
          </div>
          <div
            style={{
              fontSize: "20px",
              fontWeight: 800,
              letterSpacing: "3px",
              color: "#e50914",
            }}
          >
            {config.footerRight}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
