"""Synthesized meme-style SFX + comedy score for the 21 s "Last Chicken Piece" stickman short.

Optional voice clips (ElevenLabs or recorded) are picked up automatically from
F:/remotion/voice/chicken/ if present (wav or mp3):
    amma_angry.*  -> 11.25 s  "டேய்! Guest முன்னாடி மானத்த வாங்காத!"
    amma_sweet.*  -> 13.90 s  "நீ சாப்பிடு கண்ணா."
    kid_full.*    -> 16.35 s  "எனக்கு வேணாம்… vayiru full."
"""
import glob
import math
import os
import subprocess
import wave

import numpy as np
from scipy import signal

SR = 48000
DUR = 21.0  # 504 frames @ 24 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(2112)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.path.join(os.path.dirname(ROOT), "voice", "chicken")
FFMPEG = os.path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
OUT_PUBLIC = os.path.join(ROOT, "public", "chicken", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "chicken", "mix.wav")

VOICE_SLOTS = [("amma_angry", 11.25), ("amma_sweet", 13.90), ("kid_full", 16.35)]


def fr(frame):
    return frame / 24.0


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.98)], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc / (SR / 2), 0.98), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc / (SR / 2), btype="highpass", output="sos")
    return signal.sosfilt(sos, x)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def place(buf, clip, t_sec, gain=1.0, pan=0.0):
    i0 = int(round(t_sec * SR))
    gl = gain * math.cos((pan + 1) * math.pi / 4)
    gr = gain * math.sin((pan + 1) * math.pi / 4)
    c = np.stack([clip * gl, clip * gr], axis=0)
    i1 = min(N, i0 + c.shape[1])
    if i1 > i0 >= 0:
        buf[:, i0:i1] += c[:, : i1 - i0]


def reverb(x, decay=1.2, mix=0.3):
    t = tt(decay)
    ir = RNG.standard_normal(len(t)) * np.exp(-t * 5.5 / decay)
    wet = signal.fftconvolve(x, ir)[: len(x)]
    wet /= max(np.max(np.abs(wet)), 1e-9)
    return x * (1 - mix) + wet * mix * np.max(np.abs(x))


# ---------------------------------------------------------------- SFX
def clink():
    t = tt(0.6)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(2150, 9, 0.5), (3270, 12, 0.35), (4710, 16, 0.25)])


def ting():
    t = tt(1.0)
    x = np.sin(2 * np.pi * 2637 * t) * np.exp(-t * 5) + 0.6 * np.sin(2 * np.pi * 3951 * t) * np.exp(-t * 7)
    return x * (1 + 0.3 * np.sin(2 * np.pi * 9 * t)) * 0.5


def heartbeat():
    t = tt(0.55)
    def thump(t0, amp):
        ts = np.maximum(0, t - t0)
        f = 48 + 40 * np.exp(-ts * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-ts * 18) * (t >= t0) * amp
    return lp(thump(0, 1.0) + thump(0.17, 0.75), 300)


def drone(dur):
    t = tt(dur)
    env = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.4)
    x = np.sin(2 * np.pi * 69 * t) + 0.5 * np.sin(2 * np.pi * 103.5 * t) + 0.3 * np.sin(2 * np.pi * 138 * t)
    return lp(x * (0.75 + 0.25 * np.sin(2 * np.pi * 4.5 * t)), 600) * env * 0.5


def crackle(dur):
    n = int(dur * SR)
    x = np.zeros(n)
    for _ in range(int(dur * 30)):
        i = RNG.integers(0, n - 2400)
        L = RNG.integers(300, 2400)
        x[i : i + L] += RNG.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * RNG.uniform(0.3, 1)
    return hp(x, 1800) * 0.6 + bp(RNG.standard_normal(n), 60, 140) * 0.25


def shing():
    t = tt(1.1)
    f = 2800 + 3200 * np.minimum(1, t / 0.25)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.5
    return x + hp(RNG.standard_normal(len(t)), 5000) * np.exp(-t * 10) * 0.4


def pluck(freq, dur=0.5):
    n = int(dur * SR)
    period = int(SR / freq)
    buf = RNG.uniform(-1, 1, period)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * 0.994
    return out * 0.6


def comedy_pizz(dur):
    out = np.zeros(int(dur * SR))
    notes = [262, 330, 392, 330, 349, 440, 523, 440, 392, 330, 294, 330, 262, 196, 262, 0]
    step = 0.2
    for k in range(int(dur / step)):
        f = notes[k % len(notes)]
        if f == 0:
            continue
        p = pluck(f, 0.45)
        i0 = int(k * step * SR)
        i1 = min(len(out), i0 + len(p))
        out[i0:i1] += p[: i1 - i0]
        if k % 4 == 0:
            b = pluck(f / 2, 0.5) * 0.8
            i1 = min(len(out), i0 + len(b))
            out[i0:i1] += b[: i1 - i0]
    return out


def slow_whoosh(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = RNG.standard_normal(n)
    out = np.zeros(n)
    blk = 2400
    for i in range(0, n, blk):
        c = 300 + 1500 * math.sin(math.pi * i / n)
        seg = bp(noise[i : i + blk + 2400], c * 0.7, c * 1.4)[: blk]
        out[i : i + len(seg)] = seg
    return out * np.sin(np.pi * t / dur) * 0.8


def choir(dur):
    t = tt(dur)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 0.3)
    src = np.zeros_like(t)
    for f in [220, 261.6, 329.6, 440, 110]:
        for det in (-0.4, 0.4):
            src += signal.sawtooth(2 * np.pi * (f + det) * t + RNG.uniform(0, 6))
    vowel = bp(src, 600, 800) * 1.0 + bp(src, 1100, 1300) * 0.5 + bp(src, 2400, 2800) * 0.2
    return reverb(vowel * env * 0.12, 2.0, 0.45)


def slap():
    t = tt(0.35)
    crack = hp(RNG.standard_normal(len(t)), 1200) * np.exp(-t * 60)
    body = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 35) * 0.6
    return (crack + body) * 1.1


def vine_boom():
    t = tt(1.6)
    f = 45 + 80 * np.exp(-t * 12)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    x = np.tanh(x * 2.5) * 0.8
    return reverb(x, 1.4, 0.35)


def pling():
    t = tt(1.0)
    return (np.sin(2 * np.pi * 1568 * t) * np.exp(-t * 6) + 0.5 * np.sin(2 * np.pi * 2349 * t) * np.exp(-t * 8)) * 0.5


def crunch():
    n = int(0.35 * SR)
    x = np.zeros(n)
    for k in range(7):
        i = int(k * 0.045 * SR)
        L = int(0.03 * SR)
        x[i : i + L] += bp(RNG.standard_normal(L), 900, 5500) * np.exp(-np.arange(L) / (L / 3))
    return x * 1.2


def bin_thud():
    t = tt(0.7)
    low = np.sin(2 * np.pi * (85 + 40 * np.exp(-t * 20)) * t) * np.exp(-t * 9)
    rattle = bp(RNG.standard_normal(len(t)), 700, 3000) * np.exp(-t * 14) * 0.5
    metal = np.sin(2 * np.pi * 620 * t) * np.exp(-t * 11) * 0.3
    return low + rattle + metal


def bell_toll():
    t = tt(4.0)
    base = 196
    x = sum(np.sin(2 * np.pi * base * r * t) * np.exp(-t * d) * a for r, d, a in [(0.5, 0.6, 0.6), (1, 0.9, 1.0), (1.19, 1.2, 0.5), (1.5, 1.4, 0.4), (2.0, 1.8, 0.35), (2.74, 2.6, 0.25)])
    return reverb(x * 0.45, 2.5, 0.4)


def cry_wail(dur):
    """Cartoon 'waaah' sob: glottal saw with pitch glide, vibrato and an a->u formant morph."""
    t = tt(dur)
    sobs = np.zeros_like(t)
    starts = [0.0, 0.9, 1.7]
    for s0 in starts:
        ts = t - s0
        m = (ts >= 0) & (ts < 0.85)
        f0 = 470 - 160 * np.clip(ts / 0.85, 0, 1) + 14 * np.sin(2 * np.pi * 7 * ts)
        ph = 2 * np.pi * np.cumsum(np.where(m, f0, 0)) / SR
        env = np.where(m, np.minimum(1, ts / 0.05) * np.minimum(1, (0.85 - ts) / 0.2), 0)
        sobs += signal.sawtooth(ph) * env
    a = bp(sobs, 700, 1100) + 0.6 * bp(sobs, 1200, 1700) + 0.2 * bp(sobs, 2500, 3000)
    return reverb(a * 0.6, 0.8, 0.25)


def sad_pad(dur):
    t = tt(dur)
    env = np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.6)
    x = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([220, 261.6, 329.6, 392]))
    return lp(x * env, 900) * 0.18


def ambience(dur):
    n = int(dur * SR)
    return lp(RNG.standard_normal(n), 500) * 0.05


# ---------------------------------------------------------------- voice
def load_voice(name):
    hits = sorted(glob.glob(os.path.join(VOICE_DIR, name + ".*")))
    if not hits:
        return None
    cmd = [FFMPEG, "-v", "error", "-i", hits[0], "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    v = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    act = np.abs(v) > 0.012
    rms = math.sqrt(float(np.mean(v[act] ** 2))) if np.any(act) else 0.1
    return v * (10 ** (-15.0 / 20.0)) / max(rms, 1e-6)


def main():
    sfx = np.zeros((2, N))
    music = np.zeros((2, N))
    voice = np.zeros((2, N))

    place(sfx, ambience(10.0), 0.0, 1.0)
    place(sfx, clink(), 0.25, 0.5, -0.4)
    place(sfx, clink(), 0.9, 0.35, 0.5)
    place(sfx, ting(), fr(10), 0.45, 0.1)
    place(sfx, ting(), fr(32), 0.35, -0.1)
    place(music, comedy_pizz(6.4), 0.0, 0.35)

    for b in (50, 62, 74, 86, 98, 110, 122, 134, 146):  # heartbeat across shots 2-4
        place(sfx, heartbeat(), fr(b), 0.9)
    place(sfx, drone(3.3), fr(84), 0.5)
    place(sfx, shing(), fr(120), 0.5)
    place(sfx, crackle(1.5), fr(120), 0.55)

    place(music, choir(3.6), fr(156), 1.0)
    place(sfx, slow_whoosh(3.5), fr(156), 0.55)

    place(sfx, slap(), fr(243), 0.95, -0.3)
    place(sfx, slap(), fr(246), 0.85, 0.3)
    place(sfx, vine_boom(), fr(243), 0.9)

    place(sfx, pling(), fr(348), 0.45, 0.2)
    place(sfx, crunch(), fr(388), 0.8)
    place(sfx, bin_thud(), fr(429), 0.85)

    place(sfx, cry_wail(2.6), fr(440), 0.55)
    place(sfx, bell_toll(), fr(452), 0.7)
    place(music, sad_pad(2.6), fr(440), 0.6)

    found = []
    for name, t0 in VOICE_SLOTS:
        v = load_voice(name)
        if v is not None:
            place(voice, v, t0, 1.0)
            found.append(name)

    talk_env = signal.convolve(np.abs(voice[0]), np.ones(int(0.18 * SR)) / int(0.18 * SR), mode="same")
    duck = 1.0 - 0.6 * np.clip((talk_env - 0.008) / 0.02, 0, 1)

    mix = voice + sfx * duck + music * duck
    ceil = 10 ** (-1.0 / 20.0)
    peak = float(np.max(np.abs(mix)))
    mix *= 0.89 / max(peak, 1e-9)
    mix = np.tanh(mix / ceil) * ceil
    fade = int(0.08 * SR)
    mix[:, -fade:] *= np.linspace(1, 0, fade)
    # Silence on the final cut-to-blank frames (498-504) after the last sob.
    cut = int(fr(500) * SR)
    mix[:, cut:] *= np.linspace(1, 0, N - cut) ** 3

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
    print(f"chicken mix.wav written ({DUR:.2f}s) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")
    print("voice clips used:", found if found else f"none (drop amma_angry/amma_sweet/kid_full into {VOICE_DIR})")


if __name__ == "__main__":
    main()
