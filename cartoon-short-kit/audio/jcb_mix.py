"""Synthesizes frame-synced JCB Hydraulic Excavator SFX (hydraulic lift hum, straining gear
grind + sharp tooth snap, high-pressure twin-gear pump hum, Pascal pressurized oil surge,
spool valve click + directional hiss, 3-cylinder heavy rock hoist, relief valve overload chirp
+ spring pop bypass hiss) mixed cleanly with the 60s Tamil ElevenLabs voiceover."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 60.50  # 1815 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(310)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "jcb", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "jcb", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "jcb", "mix.wav")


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


def make_hydraulic_lift(dur=3.8, pitch_start=95, pitch_end=155):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.45)
    f = pitch_start + (pitch_end - pitch_start) * (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    hum = np.sin(ph) * 0.4 + np.sin(2 * ph) * 0.22 + np.sin(3 * ph) * 0.1
    hiss = bp(RNG.standard_normal(n), 700, 3200) * 0.32
    diesel = lp(RNG.standard_normal(n), 95) * 0.45
    return (hum * 0.45 + hiss * 0.35 + diesel * 0.35) * env


def make_gear_strain_and_snap(dur=4.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    snap_t = 3.25
    mask_pre = t < snap_t
    f = 135 - 55 * (np.minimum(t, snap_t) / snap_t) + 14 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    grind = (np.sin(ph) * 0.45 + bp(RNG.standard_normal(n), 450, 2800) * 0.4) * mask_pre * np.minimum(1, t / 0.4)

    ts = np.maximum(0, t - snap_t)
    mask_s = t >= snap_t
    crack = (
        bp(RNG.standard_normal(n), 1000, 7800) * np.exp(-ts * 38) * 1.0
        + np.sin(2 * np.pi * 1120 * ts) * np.exp(-ts * 18) * 0.65
        + np.sin(2 * np.pi * 2460 * ts) * np.exp(-ts * 24) * 0.4
        + np.sin(2 * np.pi * 95 * ts) * np.exp(-ts * 14) * 0.75
    ) * mask_s
    return grind * 0.55 + crack


def make_pump_whirr(dur=4.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.4)
    f = 140 + 80 * (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    whine = (np.sin(ph) * 0.4 + np.sin(2.5 * ph) * 0.25) * 0.35
    oil_flow = bp(RNG.standard_normal(n), 400, 2200) * (0.65 + 0.35 * np.sin(2 * np.pi * 6 * t)) * 0.42
    return (whine + oil_flow) * env


def make_valve_click():
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    return (bp(RNG.standard_normal(n), 750, 5200) * np.exp(-t * 45) * 0.8 + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 26) * 0.5)


def make_relief_pop_and_hiss(dur=2.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Sharp overload warning chirp + spring pop + pressurized oil bypass hiss!
    pop = (np.sin(2 * np.pi * 480 * t) * np.exp(-t * 25) * 0.7 + bp(RNG.standard_normal(n), 900, 6200) * np.exp(-t * 40) * 0.8)
    hiss = bp(RNG.standard_normal(n), 1100, 5800) * np.minimum(1, t / 0.1) * np.exp(-t * 1.1) * 0.55
    return pop + hiss


def make_ui_chime(f1=880, f2=1320):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 13)
    b = np.sin(2 * np.pi * f2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 10) * (t >= 0.06)
    return (a * 0.5 + b * 0.6) * 0.4


def make_underscore():
    out = np.zeros((2, N), dtype=np.float64)
    chords = [
        (0.0, 13.1, [146.83, 220.0, 261.63, 329.63]),    # Dm7 heavy power hook
        (13.1, 26.3, [130.81, 196.0, 246.94, 293.66]),   # Cmaj9 engineering build
        (26.3, 36.5, [174.61, 220.0, 261.63, 349.23]),   # Fmaj7 Pascal wonder
        (36.5, 53.4, [110.0, 164.81, 220.0, 261.63]),    # Am mechanical precision
        (53.4, 60.5, [196.0, 246.94, 293.66, 392.0]),    # G major triumphant finish
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.4) * np.minimum(1.0, (e - s - tc) / 0.4)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.4) * (0.28 / (1 + 0.2 * k))
        pulse = 0.8 + 0.2 * np.sin(2 * np.pi * 2.0 * tc) ** 2
        sig = lp(pad * env * pulse, 1200)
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

    # Frame-synced JCB Hydraulic SFX events
    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_hydraulic_lift(4.5, 85, 145), 0.70, gain=0.45)       # Hook 10-ton boulder lift
    place(sfx, make_gear_strain_and_snap(4.2), 14.08, gain=0.72)         # Gear grind -> SNAP at 17.33s!
    place(sfx, make_pump_whirr(5.0), 20.10, gain=0.45)                   # High-pressure twin-gear pump
    place(sfx, make_ui_chime(740, 1110), 24.93, gain=0.40)               # ✓ Hydraulic Pump
    place(sfx, make_hydraulic_lift(4.2, 110, 195), 29.40, gain=0.45)     # Pascal 1x -> 10x hydraulic surge
    place(sfx, make_ui_chime(820, 1230), 34.60, gain=0.40)               # ✓ Pascal Piston
    place(sfx, make_valve_click(), 37.80, gain=0.65)                     # Driver joystick shift #1
    place(sfx, make_valve_click(), 39.67, gain=0.68)                     # Driver joystick shift #2
    place(sfx, make_ui_chime(880, 1320), 43.00, gain=0.40)               # ✓ Spool Valve
    place(sfx, make_hydraulic_lift(3.8, 95, 175), 44.50, gain=0.52)      # 3-Stage Boom/Dipper/Bucket lift!
    place(sfx, make_ui_chime(988, 1480), 48.20, gain=0.40)               # ✓ 3-Stage Cylinders
    place(sfx, make_relief_pop_and_hiss(2.6), 50.25, gain=0.68)          # 360 BAR spike -> Relief Valve Bypass!
    place(sfx, make_ui_chime(1046, 1568), 52.40, gain=0.45)              # ✓ Relief Valve
    place(sfx, make_ui_chime(1175, 1760), 58.20, gain=0.38)              # Subscribe & Share CTA pop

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
    print(f"jcb mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
