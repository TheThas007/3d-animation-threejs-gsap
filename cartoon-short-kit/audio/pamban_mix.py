"""Synthesizes frame-synced Pamban Sea Bridge 3D Comedy & Engineering SFX:
- 0.10s instant steel CLANG + ocean breeze & bascule lift whoosh
- 7.20s rusty iron gate squeak & creak
- 16.00s manual 1914 capstan handwheel ratchet clicks
- 24.00s train chug & comical slip-down slide whistle
- 30.20s deep ocean ship horn + 31.80s steel deck crash boom
- 36.45s crisp scissors SNIP
- 41.50s hinge strain groan -> 43.63s sharp hinge SNAP -> 44.50s giant ocean splash
- 49.80s park see-saw BOING + 52.35s cartoon rising launch whistle
- 61.60s Scherzer gear teeth purr + wooden rocking chair creak
- 73.17s heavy Center Shear Lock CLANK + Indian Railways Express horn & clackety-clack
- 83.20s comic couch toe-stretch pizzicato plucks + Subscribe chime
Mixed cleanly with the 91.17s Tamil ElevenLabs voiceover."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 91.50  # 2745 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(1914)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "pamban", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "pamban", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "pamban", "mix.wav")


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


def make_hook_clang_and_lift(dur=2.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    clang = (
        np.sin(2 * np.pi * 410 * t) * np.exp(-t * 14) * 0.55
        + np.sin(2 * np.pi * 890 * t) * np.exp(-t * 18) * 0.42
        + bp(RNG.standard_normal(n), 900, 5200) * np.exp(-t * 28) * 0.72
        + np.sin(2 * np.pi * 72 * t) * np.exp(-t * 9) * 0.6
    )
    whoosh = bp(RNG.standard_normal(n), 280, 1800) * np.sin(np.pi * np.clip(t / 1.4, 0, 1)) * 0.45
    return clang + whoosh


def make_ocean_waves(dur=6.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.6)
    swell = 0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t) ** 2
    return (bp(RNG.standard_normal(n), 260, 1600) * swell * 0.32 + lp(RNG.standard_normal(n), 140) * 0.28) * env


def make_rusty_gate_squeak(dur=4.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.35)
    # Metallic rusty groan squeak pulses at 0.3s & 2.2s
    squeak = np.zeros(n)
    for st in (0.3, 2.2):
        ts = np.maximum(0.0, t - st)
        m = (t >= st) & (ts < 1.2)
        f = 540 + 180 * np.sin(2 * np.pi * 2.8 * ts) + 70 * np.sin(2 * np.pi * 17 * ts)
        ph = 2 * np.pi * np.cumsum(f) / SR
        squeak += m * (np.sin(ph) * 0.35 + np.sin(2 * ph) * 0.22) * np.exp(-ts * 1.4)
    return squeak * env


def make_capstan_crank(dur=4.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.4)
    out = np.zeros(n)
    for k in range(14):
        dt = 0.1 + k * 0.31
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.14)
        out += m * (bp(RNG.standard_normal(n), 1100, 4800) * np.exp(-ts * 45) * 0.6 + np.sin(2 * np.pi * 520 * ts) * np.exp(-ts * 34) * 0.3)
    return out * env


def make_steep_train_and_slip(dur=4.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    # Chug puffs 0.0 .. 2.4s
    for k in range(8):
        dt = k * 0.28
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (t < 2.5)
        out += m * bp(RNG.standard_normal(n), 320, 2200) * np.exp(-ts * 12) * 0.55
    # Cartoon descending slide whistle 2.7 .. 4.4s!
    ts = np.maximum(0.0, t - 2.7)
    m = (t >= 2.7) & (t < 4.5)
    f = 960 * np.exp(-ts * 0.72) + 220
    ph = 2 * np.pi * np.cumsum(f) / SR
    out += m * np.sin(ph) * 0.42 * np.minimum(1, ts / 0.08) * np.minimum(1, (4.5 - t) / 0.15)
    return out


def make_ship_horn_and_crash(dur=3.6):
    # Deep ship horn at 0.0..1.2s -> massive steel crunch crash at 1.6s!
    n = int(dur * SR)
    t = np.arange(n) / SR
    horn = ((t < 1.25) * (np.sin(2 * np.pi * 118 * t) * 0.45 + np.sin(2 * np.pi * 177 * t) * 0.28)
            * np.minimum(1, t / 0.12) * np.minimum(1, np.maximum(0, 1.25 - t) / 0.2))
    tc = np.maximum(0.0, t - 1.60)
    crash = (t >= 1.60) * (
        bp(RNG.standard_normal(n), 280, 4800) * np.exp(-tc * 6.5) * 0.9
        + np.sin(2 * np.pi * 68 * tc) * np.exp(-tc * 5.0) * 0.8
        + np.sin(2 * np.pi * 540 * tc) * np.exp(-tc * 14.0) * 0.4
    )
    return horn + crash


def make_scissors_snip():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    return (bp(RNG.standard_normal(n), 1800, 8200) * np.exp(-t * 36) * 0.85
            + np.sin(2 * np.pi * 1420 * t) * np.exp(-t * 28) * 0.45)


def make_hinge_snap_and_splash(dur=3.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Pre-groan 0..1.8s -> sharp SNAP at 1.80s -> ocean splash at 2.65s!
    groan = (t < 1.8) * np.sin(2 * np.pi * (160 + 45 * np.sin(2 * np.pi * 4 * t)) * t) * 0.25 * (t / 1.8)
    ts = np.maximum(0.0, t - 1.80)
    snap = (t >= 1.80) * (bp(RNG.standard_normal(n), 1200, 7200) * np.exp(-ts * 42) * 0.95 + np.sin(2 * np.pi * 920 * ts) * np.exp(-ts * 24) * 0.55)
    tp = np.maximum(0.0, t - 2.65)
    splash = (t >= 2.65) * (bp(RNG.standard_normal(n), 260, 3200) * np.exp(-tp * 2.2) * 0.85 + lp(RNG.standard_normal(n), 180) * np.exp(-tp * 2.8) * 0.65)
    return groan + snap + splash


def make_seesaw_boing_and_launch(dur=4.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Comic BOING at t=0.0s
    boing = np.sin(2 * np.pi * (135 + 65 * np.sin(2 * np.pi * 14 * t)) * t) * np.exp(-t * 4.2) * 0.55
    # Rising slide whistle at t=2.55s!
    tl = np.maximum(0.0, t - 2.55)
    m = (t >= 2.55) & (t < 4.1)
    f = 340 + 820 * np.clip(tl / 1.2, 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    whistle = m * np.sin(ph) * 0.42 * np.minimum(1, tl / 0.08) * np.minimum(1, (4.1 - t) / 0.15)
    return boing + whistle


def make_gear_and_rocking(dur=6.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.45)
    # Soft rhythmic gear purr + wooden rocking chair creak
    purr = np.sin(2 * np.pi * 92 * t) * 0.18 + bp(RNG.standard_normal(n), 320, 1600) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t)) * 0.25
    creak = np.zeros(n)
    for k in range(3):
        tc = np.maximum(0.0, t - (2.4 + k * 1.1))
        m = (t >= 2.4 + k * 1.1) & (tc < 0.45)
        creak += m * np.sin(2 * np.pi * (310 + 90 * np.sin(2 * np.pi * 6 * tc)) * tc) * np.exp(-tc * 6) * 0.25
    return (purr + creak) * env


def make_lock_and_indian_train(dur=6.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Heavy metallic Center Lock CLANK at t=0.0s!
    clank = bp(RNG.standard_normal(n), 600, 4800) * np.exp(-t * 28) * 0.85 + np.sin(2 * np.pi * 240 * t) * np.exp(-t * 14) * 0.65
    # Cheerful two-tone Indian locomotive horn at t=1.25s + rhythmic track clack-clack!
    th = np.maximum(0.0, t - 1.25)
    horn = ((t >= 1.25) & (t < 2.25)) * (np.sin(2 * np.pi * 311 * th) * 0.35 + np.sin(2 * np.pi * 392 * th) * 0.35) * np.minimum(1, th / 0.08) * np.minimum(1, (2.25 - t) / 0.15)
    clack = np.zeros(n)
    for k in range(10):
        dt = 1.4 + k * 0.42
        tc = np.maximum(0.0, t - dt)
        clack += (t >= dt) * bp(RNG.standard_normal(n), 450, 2800) * np.exp(-tc * 34) * 0.42
    return clank + horn + clack


def make_couch_plucks(dur=3.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, f in enumerate([392, 440, 494, 523, 587]):
        dt = 0.4 + k * 0.65
        ts = np.maximum(0.0, t - dt)
        out += (t >= dt) * np.sin(2 * np.pi * f * ts) * np.exp(-ts * 12) * 0.35
    return out


def make_ui_chime(f1=880, f2=1320):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 13)
    b = np.sin(2 * np.pi * f2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 10) * (t >= 0.06)
    return (a * 0.5 + b * 0.6) * 0.4


def make_underscore():
    out = np.zeros((2, N), dtype=np.float64)
    chords = [
        (0.0, 7.1, [146.83, 220.0, 261.63, 329.63]),    # Dm7 hook wonder
        (7.1, 23.6, [196.0, 246.94, 293.66, 392.0]),    # G upbeat comedy/1914 wonder
        (23.6, 34.0, [130.81, 164.81, 196.0, 246.94]),   # Cmaj7 tension problem
        (34.0, 55.1, [174.61, 220.0, 261.63, 349.23]),   # Fmaj7 split/seesaw bounce
        (55.1, 78.9, [196.0, 246.94, 293.66, 392.0]),    # G Scherzer brilliance & train
        (78.9, 91.5, [174.61, 220.0, 261.63, 392.0]),    # Golden comedy & finale
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.45) * np.minimum(1.0, (e - s - tc) / 0.45)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.35) * (0.28 / (1 + 0.2 * k))
        pulse = 0.80 + 0.20 * np.sin(2 * np.pi * 2.1 * tc) ** 2
        sig = lp(pad * env * pulse, 1250)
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
    duck = 1.0 - 0.70 * is_talking

    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_hook_clang_and_lift(2.4), 0.08, gain=0.68)           # 0.10s instant "படார்னு" hook!
    place(sfx, make_ocean_waves(6.4), 0.50, gain=0.35)                  # Palk Strait waves
    place(sfx, make_rusty_gate_squeak(4.4), 7.40, gain=0.55)            # Rusty home gate squeak
    place(sfx, make_capstan_crank(4.5), 16.00, gain=0.55)               # 4 workers manual capstan cranks
    place(sfx, make_steep_train_and_slip(4.8), 24.00, gain=0.55)        # Steep train chug + comic slide whistle
    place(sfx, make_ship_horn_and_crash(3.6), 30.20, gain=0.65)         # Ship horn + 31.80s crash boom!
    place(sfx, make_scissors_snip(), 36.45, gain=0.65)                  # Scissors SNIP!
    place(sfx, make_ui_chime(784, 1175), 38.50, gain=0.44)              # ✓ Dual Split Span
    place(sfx, make_hinge_snap_and_splash(3.8), 41.80, gain=0.68)       # 43.63s Hinge SNAP + 44.50s splash!
    place(sfx, make_seesaw_boing_and_launch(4.4), 49.80, gain=0.60)     # Park see-saw BOING + launch whistle!
    place(sfx, make_ui_chime(880, 1320), 60.83, gain=0.44)              # ✓ Rear Counterweight
    place(sfx, make_gear_and_rocking(6.2), 61.60, gain=0.50)            # Quadrant gear purr + grandpa rocking chair
    place(sfx, make_ui_chime(988, 1480), 68.83, gain=0.44)              # ✓ Rolling Gear Track
    place(sfx, make_lock_and_indian_train(6.2), 73.15, gain=0.65)       # Iron shear lock CLANK + Indian train!
    place(sfx, make_ui_chime(1046, 1568), 73.73, gain=0.45)             # ✓ Center Shear Lock
    place(sfx, make_couch_plucks(3.8), 83.20, gain=0.45)                # Comic toe-stretch plucks
    place(sfx, make_ui_chime(1175, 1760), 88.25, gain=0.45)             # Subscribe & Share CTA chime

    music = make_underscore() * (0.14 * duck)
    mix = voice + sfx * 0.45 + music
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
    print(f"pamban mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
