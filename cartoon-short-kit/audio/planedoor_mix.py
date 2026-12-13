"""Synthesizes frame-synced Airplane Plug-Door 3D Comedy & Engineering SFX:
- 0.13s instant metallic handle YANK clank + cabin jet hum
- 8.5s Hulk comic grunt strain pulses
- 25.6s soda can pop-fizz + pressurized hiss
- 34.3s 6 heavy SUV stack thuds
- 41.0s wooden bedroom door hinge snap & explosive whoosh blowout
- 52.2s UI check chimes + bathtub rubber stopper SUCTION plop
- 65.8s solid air-lock seal thud + UI check
- 72.5s rhythmic comedy seat-kick THUMPS + golden finale chime
Mixed cleanly with the 79.23s English voiceover."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 79.50  # 2385 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(747)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "planedoor", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "planedoor", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "planedoor", "mix.wav")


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


def make_handle_yank():
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    clank = (
        bp(RNG.standard_normal(n), 800, 4600) * np.exp(-t * 30) * 0.85
        + np.sin(2 * np.pi * 520 * t) * np.exp(-t * 20) * 0.55
        + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 14) * 0.6
    )
    hum = lp(RNG.standard_normal(n), 210) * 0.25 * np.minimum(1, t / 0.2) * np.minimum(1, (1.6 - t) / 0.4)
    return clank + hum


def make_hulk_strain(dur=5.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for dt in (0.6, 2.2, 3.6):
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.7)
        f = 95 - 18 * ts + 8 * np.sin(2 * np.pi * 12 * ts)
        ph = 2 * np.pi * np.cumsum(f) / SR
        out += m * (np.sin(ph) * 0.4 + bp(RNG.standard_normal(n), 220, 900) * 0.35) * np.exp(-ts * 2.5)
    return out


def make_soda_pop_fizz(dur=3.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    pop = (bp(RNG.standard_normal(n), 1500, 7500) * np.exp(-t * 40) * 0.9 + np.sin(2 * np.pi * 620 * t) * np.exp(-t * 28) * 0.45)
    fizz = bp(RNG.standard_normal(n), 2400, 8200) * np.minimum(1, t / 0.08) * np.exp(-t * 0.9) * 0.42
    return pop + fizz


def make_suv_drops(dur=4.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(6):
        dt = 0.2 + k * 0.62
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.45)
        out += m * (np.sin(2 * np.pi * (86 - k * 4) * ts) * np.exp(-ts * 12) * 0.75 + lp(RNG.standard_normal(n), 240) * np.exp(-ts * 16) * 0.5)
    return out


def make_bedroom_blowout(dur=2.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    boom = bp(RNG.standard_normal(n), 220, 4800) * np.exp(-t * 6.5) * 0.9 + np.sin(2 * np.pi * 75 * t) * np.exp(-t * 6) * 0.75
    whoosh = bp(RNG.standard_normal(n), 320, 2600) * np.sin(np.pi * np.clip(t / 1.8, 0, 1)) * 0.55
    return boom + whoosh


def make_tub_plop():
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    f = 180 + 420 * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * 0.65 + bp(RNG.standard_normal(n), 300, 1800) * np.exp(-t * 14) * 0.4


def make_seat_kicks(dur=3.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(5):
        dt = 0.25 + k * 0.6
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.3)
        out += m * (np.sin(2 * np.pi * 92 * ts) * np.exp(-ts * 16) * 0.78 + bp(RNG.standard_normal(n), 280, 1400) * np.exp(-ts * 24) * 0.5)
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
        (0.0, 16.8, [146.83, 220.0, 261.63, 329.63]),
        (16.8, 30.5, [130.81, 196.0, 246.94, 293.66]),
        (30.5, 43.8, [174.61, 220.0, 261.63, 349.23]),
        (43.8, 69.4, [110.0, 164.81, 220.0, 261.63]),
        (69.4, 79.5, [196.0, 246.94, 293.66, 392.0]),
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.45) * np.minimum(1.0, (e - s - tc) / 0.45)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.35) * (0.28 / (1 + 0.2 * k))
        pulse = 0.80 + 0.20 * np.sin(2 * np.pi * 2.2 * tc) ** 2
        sig = lp(pad * env * pulse, 1280)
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
    place(sfx, make_handle_yank(), 0.12, gain=0.68)              # 0.13s instant YANK!
    place(sfx, make_hulk_strain(5.0), 8.60, gain=0.52)           # Hulk grunting in Row 12
    place(sfx, make_soda_pop_fizz(3.6), 25.80, gain=0.58)        # Flying Soda Can pop & fizz
    place(sfx, make_ui_chime(784, 1175), 29.83, gain=0.44)       # ✓ Pressurized Cabin
    place(sfx, make_suv_drops(4.4), 31.80, gain=0.60)            # 6 SUVs drop = 12 Tons
    place(sfx, make_bedroom_blowout(2.6), 41.00, gain=0.68)      # Bedroom door blows out!
    place(sfx, make_ui_chime(880, 1320), 52.17, gain=0.44)       # ✓ Oversized Plug Door
    place(sfx, make_tub_plop(), 55.20, gain=0.60)                # Bathtub rubber stopper suction plop
    place(sfx, make_ui_chime(988, 1480), 68.83, gain=0.45)       # ✓ Inward-First Seal
    place(sfx, make_seat_kicks(3.4), 72.50, gain=0.62)           # Guy kicking seat behind you!
    place(sfx, make_ui_chime(1175, 1760), 76.50, gain=0.45)      # Subscribe & Share chime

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
    print(f"planedoor mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
