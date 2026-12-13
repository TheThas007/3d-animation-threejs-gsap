# 🎬 Tamil 3D Video Animation Studio

![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3) ![Three.js](https://img.shields.io/badge/Three.js-r187-black) ![React Three Fiber](https://img.shields.io/badge/React%20Three%20Fiber-9-61dafb) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6) ![Language](https://img.shields.io/badge/Language-Tamil%20%7C%20English-orange)

> **தமிழ் 3D வீடியோ அனிமேஷன்** — open-source studio for making realistic **3D video animation** (Tamil science & engineering explainer shorts) with code (Remotion + Three.js).

Realistic **3D** vertical short-form videos (**YouTube Shorts · Instagram Reels · Facebook Reels**) that explain everyday engineering and science in simple **Tamil** with comedy — every video opens with a **0–3 second viral hook**.

**Keywords:** Tamil 3D video animation, 3D animation with code, Tamil shorts, Tamil science videos, Remotion template, Three.js video rendering, React Three Fiber, programmatic video generation, engineering explainers, YouTube Shorts automation, Instagram Reels 3D, Tamil voice-over, PBR rendering, vertical video 1440x2560.

Built with **Remotion + Three.js + React Three Fiber**, rendered at **2K vertical (1440×2560, 30 fps)** with PBR materials, image-based lighting, bloom and ACES tone mapping, plus a synthesized frame-synced SFX + ducked-music mix on top of the voice-over.

## 📺 Videos in this studio

| Composition | Topic |
| --- | --- |
| `BridgeShort` | "The Bridge That Fell for a Song" (original template short) |
| `ElevatorShort` | Elevator safety brakes |
| `AtmShort` | ATM cash dispenser |
| `JcbShort` | JCB hydraulic arm |
| `HeliShort` | Helicopter tail rotor |
| `IranaimaduShort` | Iranaimadu tank, Kilinochchi |
| `PambanShort` | Pamban sea bridge (Tamil) |
| `PlaneDoorShort` | Why a plane door can't be opened mid-flight (English) |
| `ChickenShort` | "Last Chicken Piece" — 2D stickman comedy |
| `RailBallastShort` | Why railway tracks use ballast stones — ஜல்லிக்கல் (Tamil) |

## 🧱 Project layout

```text
.
├── cartoon-short-kit/        # Remotion + R3F project
│   ├── src/
│   │   ├── Root.tsx          # Registers every composition
│   │   └── videos/<slug>/    # timeline.ts · world.ts · actors.ts · textures.ts · HudOverlay.tsx · <Name>Short.tsx
│   ├── audio/                # Python SFX synth + per-video mixers (<slug>_mix.py)
│   ├── scripts/              # Still renderers, merge & QA scripts
│   └── public/               # PBR textures, HDRIs, music beds
├── assets/                   # CC0 textures / HDRIs + CREDITS.md
├── voice/                    # Tamil ElevenLabs voice-overs
├── VIRAL_GROWTH_PLAYBOOK.md  # Titles, captions, pinned comments, hashtags, next 0–3s hook scripts
└── .agents/                  # Agent rules & skills for this workspace
```

## 🚀 Quick start

```powershell
cd cartoon-short-kit
npm install
uv venv .venv --python python
uv pip install --python .venv\Scripts\python.exe -r requirements.txt

npx tsc --noEmit            # type-check
npm run studio              # open Remotion Studio
```

### Render a video (2K master)

```powershell
# 1. Convert the voice-over to 48 kHz WAV -> out/<slug>/voice_48k.wav, then build the mix
.\.venv\Scripts\python.exe audio\railballast_mix.py

# 2. Render 1440x2560 (scale must be an exact ratio of 1080x1920)
npx remotion render src/index.ts RailBallastShort out/railballast/video_raw.mp4 `
  --codec h264 --crf 16 --scale 1.3333333333333333 --gl angle

# 3. Mux audio (48 kHz stereo AAC)
ffmpeg -i out/railballast/video_raw.mp4 -i out/railballast/mix.wav `
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest out/railballast/final.mp4
```

> Rendered `.mp4` files, `out/`, generated `mix.wav` files and the third-party `skills/` clones are intentionally **not** committed — they are fully reproducible.

## 🎯 Content formula

1. **0–3 s hook** — shock / curiosity line + on-screen banner + instant SFX.
2. **Simple explanation** — "வாங்க எப்படி இது ஒர்க் ஆகுதுன்னு பார்ப்போம்!" with a realistic 3D cutaway.
3. **Comedy beats** — relatable everyday jokes (empty wallet, ice-skating train, swimming-pool pothole…).
4. **Checklist HUD** — `?` → `✓` items that keep viewers watching.
5. **CTA** — Subscribe · Follow · Share.

See [`VIRAL_GROWTH_PLAYBOOK.md`](VIRAL_GROWTH_PLAYBOOK.md) for upload metadata and upcoming scripts.

## 🙏 Credits

Textures / HDRIs are CC0 — see [`assets/CREDITS.md`](assets/CREDITS.md).
