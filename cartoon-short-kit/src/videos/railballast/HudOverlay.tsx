// 1080x1920 Remotion HTML+SVG HUD overlay for the 92.40s Tamil Railway Track Ballast (Jallikkal) Short:
// - 0-3.5s High-Retention Viral Tamil Hook Banner ("தண்டவாளத்துல சிமெண்ட் போட்டா என்ன ஆகும்? 😱")
// - 3D-Projected SVG leader lines + bold Tamil/English engineering & comedy callouts
// - Top-left 3-item progressive checklist (? -> ✓)
// - Right-side Live 100 km/h Train Speedometer, 4,000T Weight Badge, 100-Year Hero Badge
// - Golden Tamil Finale Card + Bouncing Subscribe, Follow & Share CTA
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  CALLOUTS,
  CheckStatus,
  F_CTA_START,
  F_HEAVY_TRAIN,
  F_HERO_FINALE,
  F_LOAD_SPREAD,
  RailBallastState,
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
        padding: "8px 14px",
        borderRadius: 12,
        background: done ? "rgba(20, 83, 45, 0.92)" : "rgba(15, 23, 42, 0.85)",
        border: `2px solid ${done ? "#4ade80" : "#f59e0b"}`,
        boxShadow: done ? "0 4px 16px rgba(34,197,94,0.32)" : "0 4px 12px rgba(0,0,0,0.45)",
        marginBottom: 8,
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: 8,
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
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.18 }}>
        <span style={{ color: "#ffffff", fontSize: 20, fontWeight: 800, fontFamily: FONT_TAMIL }}>{label}</span>
        <span style={{ color: done ? "#bbf7d0" : "#fde68a", fontSize: 17, fontWeight: 700, fontFamily: FONT_TAMIL }}>
          {tamil}
        </span>
      </div>
    </div>
  );
};

export const HudOverlay: React.FC<{ frame: number; st: RailBallastState }> = ({ frame, st }) => {
  const pose = camAt(frame);

  const activeCallouts = CALLOUTS.filter((c) => frame >= c.start && frame <= c.end).map((c) => {
    const fadeIn = ramp(frame, c.start, c.start + 8);
    const fadeOut = 1 - ramp(frame, c.end - 8, c.end);
    const alpha = clamp(fadeIn * fadeOut);
    const [ax, ay] = projectToScreen(c.anchor(st), pose);
    const lx = (c.labelPos[0] / 100) * 1080;
    const ly = (c.labelPos[1] / 100) * 1920;
    return { c, alpha, ax: clamp(ax, 70, 1010), ay: clamp(ay, 180, 1720), lx, ly };
  });

  const flashAlpha = frame >= 3 && frame <= 7 ? (1 - (frame - 3) / 5) * 0.40 : 0;
  const hookBannerAlpha = frame < 108 ? ramp(frame, 0, 7) * (1 - ramp(frame, 92, 107)) : 0;

  const speedPct = clamp(st.trainSpeedKmh / 115);
  const speedColor = st.trainSpeedKmh >= 95 ? "#ef4444" : "#fbbf24";

  const tonAlpha = st.show4000TonBadge
    ? frame < 600
      ? ramp(frame, F_HEAVY_TRAIN + 12, F_HEAVY_TRAIN + 26)
      : ramp(frame, F_LOAD_SPREAD + 15, F_LOAD_SPREAD + 28)
    : 0;
  const heroAlpha = st.show100YrBadge ? ramp(frame, F_HERO_FINALE + 12, F_HERO_FINALE + 26) : 0;
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_CTA_START - 4, F_CTA_START + 12) : 0;
  const ctaAlpha = st.showSubscribeCta ? ramp(frame, F_CTA_START + 10, F_CTA_START + 24) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 0. Instant 0.1s Hook Flash on "வெயிட்!" */}
      {flashAlpha > 0.01 && <AbsoluteFill style={{ background: `rgba(255, 251, 235, ${flashAlpha})` }} />}

      {/* 1. 0-3.5s High-Retention Tamil Viral Hook Banner (YT Shorts / IG Reels / FB Reels) */}
      {hookBannerAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 124,
            transform: `translateX(-50%) scale(${0.93 + Math.min(1, frame / 10) * 0.07})`,
            opacity: hookBannerAlpha,
            padding: "14px 26px",
            borderRadius: 18,
            background: "linear-gradient(90deg, #dc2626 0%, #991b1b 100%)",
            border: "3.5px solid #fde047",
            boxShadow: "0 14px 36px rgba(0,0,0,0.60)",
            textAlign: "center",
            width: 960,
          }}
        >
          <div
            style={{
              fontFamily: FONT_TAMIL,
              fontSize: 33,
              fontWeight: 900,
              color: "#ffffff",
              lineHeight: 1.25,
              textShadow: "0 3px 8px rgba(0,0,0,0.85)",
            }}
          >
            தண்டவாளத்துல சிமெண்ட் போட்டா என்ன ஆகும்? 😱
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 19, fontWeight: 800, color: "#fef08a", marginTop: 3 }}>
            4,000 TON RAILWAY SECRET · WAIT TILL THE END! 🚂🪨
          </div>
        </div>
      )}

      {/* 2. 3D-Projected SVG Callout Leader Lines */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {activeCallouts.map(({ c, alpha, ax, ay, lx, ly }) => {
          const accent = c.accent || "#ffd54f";
          const midY = ly + (ay > ly ? 52 : -52);
          return (
            <g key={c.id} opacity={alpha}>
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke="#0f172a" strokeWidth={7} strokeLinecap="round" />
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
              <circle cx={ax} cy={ay} r={14} fill="rgba(15,23,42,0.85)" stroke={accent} strokeWidth={3.5} />
              <circle cx={ax} cy={ay} r={6} fill="#ffffff" />
            </g>
          );
        })}
      </svg>

      {/* 3. Bold Tamil + English Callout Cards */}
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
              width: 940,
              padding: "13px 22px",
              borderRadius: 16,
              background: "rgba(15, 23, 42, 0.90)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 10px 28px rgba(0,0,0,0.52)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: c.tamil.length > 34 ? 27 : 31,
                fontWeight: 900,
                color: accent,
                textShadow: "0 3px 6px rgba(0,0,0,0.95)",
                lineHeight: 1.24,
              }}
            >
              {c.tamil}
            </div>
            {c.sub && (
              <div style={{ fontFamily: FONT_TAMIL, fontSize: 19, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
                {c.sub}
              </div>
            )}
          </div>
        );
      })}

      {/* 4. Top-Left 3-Item Progressive Engineering Checklist HUD */}
      {st.checklist.visible && (
        <div style={{ position: "absolute", top: 118, left: 30, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <CheckItem label="4,000T Load Spread" tamil="4,000 டன் பாரம் பிரிப்பு" status={st.checklist.load} />
          <CheckItem label="Sharp Stone Lock" tamil="பல்லு மாதிரி கல் லாக்" status={st.checklist.lock} />
          <CheckItem label="Rain & Weed Shield" tamil="மழை நீர் & செடி தடுப்பு" status={st.checklist.drain} />
        </div>
      )}

      {/* 5. Right-Side Live 100 km/h Train Speed & Tremor Gauge */}
      {st.showSpeedGauge && (
        <div
          style={{
            position: "absolute",
            right: 28,
            top: 390,
            width: 178,
            padding: "14px 12px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.88)",
            border: `2.5px solid ${speedColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 10px 26px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_TAMIL, fontSize: 17, fontWeight: 800 }}>ரயில் வேகம்</div>
          <div style={{ width: 24, height: 170, borderRadius: 12, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: `${speedPct * 100}%`,
                background: `linear-gradient(180deg, ${speedColor} 0%, #f97316 100%)`,
                borderRadius: 12,
              }}
            />
          </div>
          <div style={{ color: speedColor, fontFamily: FONT_TAMIL, fontSize: 28, fontWeight: 900 }}>
            {st.trainSpeedKmh} km/h
          </div>
          <div style={{ color: "#fde68a", fontFamily: FONT_TAMIL, fontSize: 15, fontWeight: 800 }}>பூமி அதிர்வு ⚡</div>
        </div>
      )}

      {/* 6. 4,000 TONS Heavy Train Badge */}
      {tonAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 30,
            top: 124,
            opacity: tonAlpha,
            padding: "12px 20px",
            borderRadius: 16,
            background: "linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)",
            border: "2.5px solid #fbbf24",
            boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 30, fontWeight: 900, color: "#fde047" }}>4,000 TONS</div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 17, fontWeight: 800, color: "#e2e8f0" }}>= 2,500 கார்கள் எடை!</div>
        </div>
      )}

      {/* 7. 100+ Years Secret Hero Badge */}
      {heroAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 132,
            transform: "translateX(-50%)",
            opacity: heroAlpha,
            padding: "14px 28px",
            borderRadius: 18,
            background: "linear-gradient(90deg, #14532d 0%, #166534 100%)",
            border: "3px solid #fde047",
            boxShadow: "0 12px 30px rgba(0,0,0,0.55)",
            textAlign: "center",
            width: 920,
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 31, fontWeight: 900, color: "#fef08a" }}>
            100+ வருஷ ரயில்வேயின் ரகசிய ஹீரோ = ஜல்லிக்கல்! 🏆🪨
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 19, fontWeight: 700, color: "#dcfce7", marginTop: 4 }}>
            வெயில் · மழை · 4,000 டன் அதிர்வு — எல்லாத்தையும் தாங்கும் கவசம்!
          </div>
        </div>
      )}

      {/* 8. Golden Tamil Finale Banner + Bouncing SUBSCRIBE · FOLLOW · SHARE CTA */}
      {finaleAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 138,
            transform: "translateX(-50%)",
            opacity: finaleAlpha,
            padding: "16px 28px",
            borderRadius: 18,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #fbbf24",
            boxShadow: "0 14px 36px rgba(0,0,0,0.6)",
            textAlign: "center",
            width: 930,
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 32, fontWeight: 900, color: "#fde047", lineHeight: 1.25 }}>
            புதுசா தெரிஞ்சுக்கிட்டீங்களா? மறக்காம ஷேர் பண்ணுங்க! 🚂🔥
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
            உங்க டிரெயின் டிராவல் ஃப்ரெண்டுக்கு இப்பவே அனுப்புங்க!
          </div>
        </div>
      )}

      {ctaAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 165,
            transform: `translateX(-50%) scale(${1 + Math.sin(frame * 0.24) * 0.045})`,
            opacity: ctaAlpha,
            padding: "18px 36px",
            borderRadius: 999,
            background: "linear-gradient(90deg, #dc2626 0%, #ea580c 100%)",
            border: "3.5px solid #fef08a",
            boxShadow: "0 14px 36px rgba(220,38,38,0.55)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 32, fontWeight: 900, color: "#ffffff", whiteSpace: "nowrap" }}>
            SUBSCRIBE · FOLLOW · SHARE 🔔❤️
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
