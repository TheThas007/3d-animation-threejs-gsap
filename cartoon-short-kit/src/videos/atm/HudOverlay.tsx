// 1080x1920 Remotion HTML+SVG HUD overlay for the ATM Cash Dispenser 3D Cutaway Short:
// - Top-left 5-item progressive checklist (? -> ✓)
// - 3D-to-2D projected SVG leader lines + bold Tamil/English callout labels
// - Ultrasonic thickness gauge (0.11mm vs 0.22mm DOUBLE), laser bill counter (₹500 -> ₹1,000),
//   hook curiosity badge (+₹500 ???), finale banner, and Subscribe & Share CTA pill.
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AtmState,
  CALLOUTS,
  CheckStatus,
  F_CTA_SHOW,
  F_FINALE,
  camAt,
  clamp,
  projectToScreen,
  ramp,
} from "./timeline";

const FONT_TAMIL = "'Nirmala UI', 'Segoe UI', sans-serif";

const CheckItem: React.FC<{ label: string; tamil: string; status: CheckStatus }> = ({ label, tamil, status }) => {
  if (status === "hidden") return null;
  const done = status === "done";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 14px",
        borderRadius: 11,
        background: done ? "rgba(20, 83, 45, 0.90)" : "rgba(24, 24, 27, 0.80)",
        border: `2px solid ${done ? "#4ade80" : "#f59e0b"}`,
        boxShadow: done ? "0 4px 16px rgba(34,197,94,0.3)" : "0 4px 12px rgba(0,0,0,0.4)",
        marginBottom: 7,
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: done ? "#22c55e" : "#d97706",
          color: "#052e16",
          fontWeight: 900,
          fontSize: 19,
          fontFamily: FONT_TAMIL,
          flexShrink: 0,
        }}
      >
        {done ? "✓" : "?"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.12 }}>
        <span style={{ color: "#ffffff", fontSize: 22, fontWeight: 800, fontFamily: FONT_TAMIL }}>{label}</span>
        <span style={{ color: done ? "#bbf7d0" : "#fde68a", fontSize: 17, fontWeight: 700, fontFamily: FONT_TAMIL }}>
          {tamil}
        </span>
      </div>
    </div>
  );
};

export const HudOverlay: React.FC<{ frame: number; st: AtmState }> = ({ frame, st }) => {
  const pose = camAt(frame);

  const activeCallouts = CALLOUTS.filter((c) => frame >= c.start && frame <= c.end).map((c) => {
    const fadeIn = ramp(frame, c.start, c.start + 8);
    const fadeOut = 1 - ramp(frame, c.end - 8, c.end);
    const alpha = clamp(fadeIn * fadeOut);
    const [ax, ay] = projectToScreen(c.anchor(st), pose);
    const lx = (c.labelPos[0] / 100) * 1080;
    const ly = (c.labelPos[1] / 100) * 1920;
    return { c, alpha, ax: clamp(ax, 60, 1020), ay: clamp(ay, 160, 1740), lx, ly };
  });

  const thickColor = st.thicknessMm > 0.16 ? "#ef4444" : st.thicknessMm > 0.05 ? "#22c55e" : "#38bdf8";
  const thickPct = clamp(st.thicknessMm / 0.28);
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_FINALE + 12, F_FINALE + 30) : 0;
  const ctaAlpha = st.showSubscribeCta ? ramp(frame, F_CTA_SHOW, F_CTA_SHOW + 14) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 1. 3D-Projected SVG Callout Leader Lines */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {activeCallouts.map(({ c, alpha, ax, ay, lx, ly }) => {
          const accent = c.accent || "#ffd54f";
          const midY = ly + (ay > ly ? 48 : -48);
          return (
            <g key={c.id} opacity={alpha}>
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke="#0f172a" strokeWidth={7} strokeLinecap="round" />
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
              <circle cx={ax} cy={ay} r={14} fill="rgba(15,23,42,0.78)" stroke={accent} strokeWidth={3.5} />
              <circle cx={ax} cy={ay} r={6} fill="#ffffff" />
            </g>
          );
        })}
      </svg>

      {/* 2. Bold Tamil + English Engineering Callouts */}
      {activeCallouts.map(({ c, alpha, lx, ly }) => {
        const accent = c.accent || "#ffd54f";
        return (
          <div
            key={c.id}
            style={{
              position: "absolute",
              left: lx,
              top: ly,
              transform: "translate(-50%, -50%)",
              opacity: alpha,
              textAlign: "center",
              maxWidth: 920,
              padding: "12px 26px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.85)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: c.tamil.length > 20 ? 31 : 36,
                fontWeight: 900,
                color: accent,
                textShadow: "0 3px 6px rgba(0,0,0,0.95)",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {c.tamil}
            </div>
            {c.sub && (
              <div style={{ fontFamily: FONT_TAMIL, fontSize: 21, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
                {c.sub}
              </div>
            )}
          </div>
        );
      })}

      {/* 3. Top-Left 5-Item Progressive Engineering Checklist HUD */}
      {st.checklist.visible && (
        <div style={{ position: "absolute", top: 118, left: 34, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <CheckItem label="Cash Cassette" tamil="பணப் பெட்டி" status={st.checklist.cassette} />
          <CheckItem label="Retard Roller" tamil="பிரிக்கும் ரோலர்" status={st.checklist.retard} />
          <CheckItem label="Thickness Sensor" tamil="தடிமன் சென்சார்" status={st.checklist.sensor} />
          <CheckItem label="Reject Tray" tamil="ரிஜெக்ட் ட்ரே" status={st.checklist.reject} />
          <CheckItem label="Laser Counter" tamil="லேசர் கவுண்டர்" status={st.checklist.laser} />
        </div>
      )}

      {/* 4. Hook Curiosity Badge ("+₹500 ???") */}
      {st.hookBonusBadge > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "70%",
            transform: `translate(-50%, -50%) scale(${0.86 + st.hookBonusBadge * 0.16})`,
            opacity: st.hookBonusBadge,
            padding: "18px 36px",
            borderRadius: 20,
            background: "rgba(15, 23, 42, 0.88)",
            border: "4px solid #ffd54f",
            boxShadow: "0 12px 36px rgba(0,0,0,0.55)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 56, fontWeight: 900, color: "#ffd54f", lineHeight: 1.1 }}>
            +₹500 எக்ஸ்ட்ரா?
          </div>
        </div>
      )}

      {/* 5. Live Ultrasonic Thickness Gauge (Right Side during Shots 5 & 6) */}
      {st.showThicknessMeter && (
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 470,
            width: 148,
            padding: "16px 12px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.85)",
            border: `2.5px solid ${thickColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 800 }}>தடிமன்</div>
          <div style={{ width: 24, height: 210, borderRadius: 12, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            {/* 0.11mm single-note threshold marker line */}
            <div style={{ position: "absolute", bottom: "40%", left: 0, right: 0, height: 3, background: "#4ade80", zIndex: 2 }} />
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${thickPct * 100}%`,
                background: thickColor,
                borderRadius: 12,
              }}
            />
          </div>
          <div style={{ color: thickColor, fontFamily: "monospace", fontSize: 26, fontWeight: 900 }}>
            {st.thicknessMm.toFixed(2)} mm
          </div>
          <div style={{ color: thickColor, fontFamily: FONT_TAMIL, fontSize: 18, fontWeight: 800 }}>
            {st.thicknessMm > 0.16 ? "DOUBLE ✗" : st.thicknessMm > 0.05 ? "1 NOTE ✓" : "SCAN..."}
          </div>
        </div>
      )}

      {/* 6. Live Optical Laser Bill Counter Badge (Right Side during Shot 7) */}
      {st.showCounterBadge && (
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 520,
            width: 176,
            padding: "18px 14px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.88)",
            border: "3px solid #4ade80",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 28px rgba(34,197,94,0.35)",
          }}
        >
          <div style={{ color: "#bbf7d0", fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 800 }}>எண்ணிக்கை</div>
          <div style={{ color: "#4ade80", fontFamily: "monospace", fontSize: 44, fontWeight: 900, lineHeight: 1, whiteSpace: "nowrap" }}>
            {st.dispenseCount} / 2
          </div>
          <div style={{ color: "#ffd54f", fontFamily: FONT_TAMIL, fontSize: 28, fontWeight: 900 }}>
            ₹{(st.dispenseCount * 500).toLocaleString("en-IN")}
          </div>
        </div>
      )}

      {/* 7. Signature Bottom-Center Tamil Finale Payoff Banner + Subscribe & Share CTA */}
      {finaleAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 52,
            right: 52,
            bottom: 220,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              width: "100%",
              opacity: finaleAlpha,
              transform: `translateY(${(1 - finaleAlpha) * 26}px)`,
              padding: "22px 28px",
              borderRadius: 22,
              background: "linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(20,83,45,0.92) 100%)",
              border: "3.5px solid #ffd54f",
              boxShadow: "0 14px 40px rgba(0,0,0,0.58)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: 40,
                fontWeight: 900,
                color: "#ffd54f",
                textShadow: "0 3px 8px rgba(0,0,0,0.95)",
                lineHeight: 1.3,
              }}
            >
              நீங்கள் Zero-ல இருந்து ஒரு ATM மெஷினை செஞ்சுட்டீங்க!
            </div>
          </div>

          {ctaAlpha > 0.01 && (
            <div
              style={{
                opacity: ctaAlpha,
                transform: `scale(${0.85 + ctaAlpha * 0.15})`,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "14px 34px",
                borderRadius: 999,
                background: "linear-gradient(90deg, #dc2626 0%, #ef4444 100%)",
                border: "3px solid #ffffff",
                boxShadow: "0 10px 30px rgba(220,38,38,0.55)",
              }}
            >
              <span style={{ color: "#ffffff", fontSize: 30, fontWeight: 900, fontFamily: FONT_TAMIL, letterSpacing: 0.6 }}>
                ▶ SUBSCRIBE & SHARE
              </span>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
