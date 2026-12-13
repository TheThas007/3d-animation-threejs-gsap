"""Synthesizes frame-synced Tamil Railway Track Ballast (Jallikkal) 3D Comedy & Engineering SFX:
- 0.10s instant railway horn + brake slam hook punch ("வெயிட்!")
- 1.60s concrete crack + buckled rail metallic groan
- 4.80s city highway car/bus whoosh
- 9.10s 4,000-ton Indian locomotive dual-horn + rhythmic track rumble
- 15.55s empty-wallet comic spring/coin clink ("சிமெண்ட் வாங்க காசு இல்லையா?")
- 20.80s concrete slab shatter + steel warp twang
- 27.50s 100 km/h high-speed express pass-by + seismic bass tremor
- 35.40s crushed granite ballast load crunch + 41.40s UI check #1
- 48.20s rolling pebbles marble clatter + comic ice-skating slide whistle ("ஐஸ் ஸ்கேட்டிங் ஆடிடும்!")
- 57.20s angular stone teeth lock crunch + spring cushion thump + 62.50s UI check #2
- 64.10s monsoon thunder + heavy rain drainage trickle + 73.95s UI check #3
- 75.20s tar-road pothole splash + rubber ducky squeak ("நீச்சல் குளம் மாதிரி குழி!")
- 80.20s heroic express horn + 87.00s Subscribe/Follow finale chime
Mixed cleanly at 48kHz stereo with out/railballast/voice_48k.wav."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 92.40  # 2772 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(4000)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "railballast", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "railballast", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "railballast", "mix.wav")


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.98)], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc / (SR / 2), 0.98), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def place(buf, clip, t_sec, gain=1.0, pan=0.0):
    i0 = int(round(t_sec * SR))
    if clip.ndim == 1:
        gl = gain * math.cos((pan + 1) * math.pi / 4)
        gr = gain * math.sin((pan + 1) * math.pi / 4)
        c = np.stack([clip * gl, clip * gr], axis=0)
    else:
        c = clip * gain
    i1 = min(N, i0 + c.shape[1])
    if i1 > i0 and i0 >= 0:
        buf[:, i0:i1] += c[:, : i1 - i0]


def make_train_hook_horn():
    n = int(1.35 * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.03) * np.exp(-np.maximum(0, t - 0.55) * 4.5)
    # Indian locomotive dual-chime horn (311 Hz + 370 Hz + harmonics) + metallic slam
    horn = (
        np.sin(2 * np.pi * 311 * t) * 0.42
        + np.sin(2 * np.pi * 370 * t) * 0.38
        + np.sin(2 * np.pi * 622 * t) * 0.18
        + np.sin(2 * np.pi * 740 * t) * 0.15
    ) * env
    slam = bp(RNG.standard_normal(n), 180, 3800) * np.exp(-t * 22) * 0.75 + np.sin(2 * np.pi * 92 * t) * np.exp(-t * 14) * 0.65
    return horn * 0.7 + slam * 0.8


def make_concrete_crack(dur=2.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = bp(RNG.standard_normal(n), 350, 5200) * np.exp(-t * 8.5) * 0.85
    for dt in (0.18, 0.48, 0.85):
        ts = np.maximum(0.0, t - dt)
        m = t >= dt
        out += m * bp(RNG.standard_normal(n), 600, 6200) * np.exp(-ts * 16) * 0.65
    groan_f = 165 - 45 * np.clip(t / dur, 0, 1)
    ph = 2 * np.pi * np.cumsum(groan_f) / SR
    out += np.sin(ph) * np.exp(-t * 2.2) * 0.45
    return out


def make_city_whoosh(dur=2.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6
    return bp(RNG.standard_normal(n), 160, 1600) * env * 0.55


def make_train_rumble(dur=5.2, fast=False):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.5)
    rumble = lp(RNG.standard_normal(n), 190) * 0.55
    rate = 4.6 if fast else 3.2
    clacks = np.zeros(n)
    step = 1.0 / rate
    k = 0
    while k * step < dur - 0.1:
        for sub in (0.0, 0.11):
            dt = k * step + sub
            ts = np.maximum(0.0, t - dt)
            m = (t >= dt) & (ts < 0.12)
            clacks += m * bp(RNG.standard_normal(n), 500, 3400) * np.exp(-ts * 42) * 0.48
        k += 1
    return (rumble + clacks) * env


def make_empty_wallet_boing():
    n = int(0.95 * SR)
    t = np.arange(n) / SR
    f = 240 + 180 * np.sin(2 * np.pi * 9.5 * t) * np.exp(-t * 3.5)
    ph = 2 * np.pi * np.cumsum(f) / SR
    boing = np.sin(ph) * np.exp(-t * 4.2) * 0.55
    coin = np.sin(2 * np.pi * 2450 * t) * np.exp(-t * 20) * 0.35
    return boing + coin


def make_gravel_crunch(dur=2.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1))
    grains = bp(RNG.standard_normal(n), 900, 6800) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t) ** 2)
    thud = np.sin(2 * np.pi * 88 * t) * np.exp(-t * 6) * 0.5
    return grains * env * 0.52 + thud


def make_ice_skate_slip(dur=2.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Rolling marble rattle + comedic upward/downward slip whistle!
    marbles = bp(RNG.standard_normal(n), 1400, 5600) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * t)) * np.exp(-t * 1.1) * 0.45
    wf = 520 + 440 * np.sin(2 * np.pi * 1.3 * t)
    ph = 2 * np.pi * np.cumsum(wf) / SR
    whistle = np.sin(ph) * np.sin(np.pi * np.clip(t / 1.9, 0, 1)) * 0.42
    return marbles + whistle


def make_spring_lock():
    n = int(1.5 * SR)
    t = np.arange(n) / SR
    lock = bp(RNG.standard_normal(n), 700, 4800) * np.exp(-t * 18) * 0.75 + np.sin(2 * np.pi * 115 * t) * np.exp(-t * 12) * 0.6
    ts = np.maximum(0.0, t - 0.35)
    m = t >= 0.35
    spring = m * np.sin(2 * np.pi * (160 + 40 * np.sin(2 * np.pi * 7 * ts)) * ts) * np.exp(-ts * 4.5) * 0.45
    return lock + spring


def make_monsoon_rain(dur=4.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    thunder = lp(RNG.standard_normal(n), 240) * np.exp(-t * 2.2) * 0.75
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.5)
    rain = bp(RNG.standard_normal(n), 1200, 7500) * env * 0.38
    return thunder + rain


def make_pothole_splash_duck():
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    splash = bp(RNG.standard_normal(n), 450, 4600) * np.exp(-t * 5.5) * 0.65
    # Cute rubber ducky double squeak!
    sq = np.zeros(n)
    for dt, f0 in ((0.45, 920), (0.72, 1060)):
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.20)
        f = f0 + 180 * np.sin(np.pi * np.clip(ts / 0.20, 0, 1))
        ph = 2 * np.pi * np.cumsum(f) / SR
        sq += m * (np.sin(ph) * 0.45 + np.sin(2 * ph) * 0.2) * np.sin(np.pi * np.clip(ts / 0.20, 0, 1))
    return splash + sq


def make_ui_chime(f1=880, f2=1320):
    n = int(0.44 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 13)
    b = np.sin(2 * np.pi * f2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 10) * (t >= 0.06)
    return (a * 0.5 + b * 0.6) * 0.42


def make_underscore():
    out = np.zeros((2, N), dtype=np.float64)
    chords = [
        (0.0, 15.2, [146.83, 220.0, 261.63, 329.63]),   # D minor suspense hook
        (15.2, 27.0, [130.81, 196.0, 246.94, 293.66]),  # C / G transition
        (27.0, 47.4, [174.61, 220.0, 261.63, 349.23]),  # F major engineering drive
        (47.4, 63.8, [146.83, 196.0, 246.94, 293.66]),  # Playful bounce for ice-skating & spring lock
        (63.8, 79.5, [110.0, 164.81, 220.0, 261.63]),   # A minor monsoon -> pothole comedy
        (79.5, 92.4, [196.0, 246.94, 293.66, 392.0]),   # G major heroic railway finale
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.45) * np.minimum(1.0, (e - s - tc) / 0.45)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.35) * (0.28 / (1 + 0.2 * k))
        pulse = 0.78 + 0.22 * np.sin(2 * np.pi * 2.4 * tc) ** 2
        sig = lp(pad * env * pulse, 1320)
        out[0, i0:i1] += sig * 0.96
        out[1, i0:i1] += sig * 1.04
    return out


def main():
    with wave.open(VOICE_WAV, "rb") as wf:
        assert wf.getframerate() == SR
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    voice_m = np.zeros(N, dtype=np.float64)
    m_len = min(N, len(raw))
    voice_m[:m_len] = raw[:m_len]

    active = np.abs(voice_m) > 0.012
    v_rms = math.sqrt(float(np.mean(voice_m[active] ** 2))) if np.any(active) else 0.1
    voice_m *= (10 ** (-16.0 / 20.0)) / max(v_rms, 1e-6)
    voice = np.stack([voice_m, voice_m], axis=0)

    speech_env = ndimage.uniform_filter1d(np.abs(voice_m), size=int(0.18 * SR))
    is_talking = np.clip((speech_env - 0.008) / 0.02, 0.0, 1.0)
    duck = 1.0 - 0.72 * is_talking

    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_train_hook_horn(), 0.08, gain=0.66)           # 0.10s "வெயிட்!" instant horn + slam
    place(sfx, make_concrete_crack(2.0), 1.65, gain=0.56)         # Concrete road cracking on rails
    place(sfx, make_city_whoosh(2.4), 4.90, gain=0.46)            # Cars & buses on tar/cement road
    place(sfx, make_train_rumble(5.0, fast=False), 9.10, gain=0.50)  # 4,000-ton train on ballast
    place(sfx, make_empty_wallet_boing(), 15.60, gain=0.58)       # "சிமெண்ட் வாங்க காசு இல்லையா?"
    place(sfx, make_concrete_crack(2.2), 20.80, gain=0.62)        # "ரோடு வெடிச்சு தண்டவாளமே நெளிஞ்சு போயிடும்!"
    place(sfx, make_train_rumble(5.4, fast=True), 27.50, gain=0.54)  # 100 km/h speed & earth vibration
    place(sfx, make_gravel_crunch(2.2), 35.50, gain=0.54)         # Concrete sleepers spreading weight to stones
    place(sfx, make_ui_chime(784, 1175), 41.40, gain=0.45)        # ✓ 1. 4,000T Load Distribution
    place(sfx, make_ice_skate_slip(2.8), 48.20, gain=0.60)        # "ட்ரெயினே ஐஸ் ஸ்கேட்டிங் ஆடிடும்!"
    place(sfx, make_spring_lock(), 57.20, gain=0.60)              # Sharp stones lock like teeth + spring mattress
    place(sfx, make_ui_chime(880, 1320), 62.50, gain=0.45)        # ✓ 2. Sharp Stone Interlock
    place(sfx, make_monsoon_rain(4.4), 64.00, gain=0.54)          # Monsoon rain pouring & draining
    place(sfx, make_ui_chime(988, 1480), 73.95, gain=0.45)        # ✓ 3. Drainage & Weed Shield
    place(sfx, make_pothole_splash_duck(), 75.30, gain=0.62)      # Swimming-pool pothole splash + duck squeak!
    place(sfx, make_train_hook_horn(), 80.20, gain=0.44)          # 100-year railway secret hero horn
    place(sfx, make_ui_chime(1175, 1760), 87.00, gain=0.46)       # Subscribe, Follow & Share chime
    place(sfx, make_ui_chime(1320, 1976), 91.85, gain=0.42)       # Crisp tail sparkle chime through 92.40s

    music = make_underscore() * (0.14 * duck)
    mix = voice + sfx * 0.44 + music
    peak = float(np.max(np.abs(mix)))
    ceil = 10 ** (-1.2 / 20.0)
    if peak > ceil:
        mix = np.tanh(mix / ceil * 0.95) * ceil
    fade_n = int(0.15 * SR)
    mix[:, -fade_n:] *= np.linspace(1.0, 0.0, fade_n)

    pcm = np.clip(mix.T * 32767.0, -32768, 32767).astype(np.int16)
    for target in (OUT_PUBLIC, OUT_MASTER):
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with wave.open(target, "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())
    rms_db = 20 * math.log10(max(float(np.sqrt(np.mean(mix ** 2))), 1e-9))
    peak_db = 20 * math.log10(max(float(np.max(np.abs(mix))), 1e-9))
    print(f"railballast mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
