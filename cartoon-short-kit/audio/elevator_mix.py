"""Synthesizes frame-synced mechanical SFX + subtle engineering underscore and mixes
with the Tamil ElevenLabs voiceover into a 48 kHz stereo master (mix.wav)."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 39.50  # 1185 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(2026)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "elevator", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "elevator", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "elevator", "mix.wav")


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.98)], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc / (SR / 2), 0.98), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = signal.butter(order, max(fc / (SR / 2), 0.0005), btype="highpass", output="sos")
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


def make_cable_snap(power=1.0):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    # Sharp steel crack + high metallic whip twang
    crack = bp(RNG.standard_normal(n), 900, 7500) * np.exp(-t * 42)
    twang = (
        np.sin(2 * np.pi * (820 + 260 * np.exp(-t * 20)) * t) * 0.5
        + np.sin(2 * np.pi * 1640 * t) * 0.3
        + np.sin(2 * np.pi * 2950 * t) * 0.2
    ) * np.exp(-t * 14)
    thump = np.sin(2 * np.pi * (140 * np.exp(-t * 12) + 45) * t) * np.exp(-t * 18)
    return (crack * 0.9 + twang * 0.65 + thump * 0.5) * power


def make_creak(dur=1.1):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / dur) ** 1.5
    f0 = 180 + 90 * (t / dur) + 18 * np.sin(2 * np.pi * 11 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    raw = np.sin(ph) + 0.5 * np.sin(2.7 * ph) + 0.3 * np.sin(4.1 * ph)
    return bp(raw, 250, 2600) * env * 0.28


def make_fall_whoosh(dur=4.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = RNG.standard_normal(n)
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.45)
    # Rising air-rush + low elevator shaft rumble
    wind = bp(noise, 260, 1400) * (0.25 + 0.75 * (t / dur))
    rumble = lp(noise, 140) * 0.65
    return (wind * 0.45 + rumble * 0.55) * env


def make_governor_whirr_and_lock(dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Spinning wheel teeth accelerating into hard metallic ratchet CLACK at t=1.25s
    lock_t = 1.25
    mask_spin = t < lock_t
    f_spin = 65 + 170 * (np.minimum(t, lock_t) / lock_t) ** 1.6
    ph = 2 * np.pi * np.cumsum(f_spin) / SR
    whirr = (np.sin(ph) + 0.4 * np.sin(3 * ph)) * mask_spin * np.minimum(1, t / 0.25) * 0.25

    t_lock = np.maximum(0.0, t - lock_t)
    mask_lock = t >= lock_t
    clack = (
        bp(RNG.standard_normal(n), 700, 6000) * np.exp(-t_lock * 55) * 0.9
        + np.sin(2 * np.pi * 520 * t_lock) * np.exp(-t_lock * 24) * 0.7
        + np.sin(2 * np.pi * 1480 * t_lock) * np.exp(-t_lock * 30) * 0.45
    ) * mask_lock
    return whirr + clack


def make_wedge_brake(dur=1.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Heavy steel clamp slam + high-friction decelerating metal screech -> dead stop!
    slam = (np.sin(2 * np.pi * 95 * np.exp(-t * 14) * t) * 0.9 + bp(RNG.standard_normal(n), 400, 3500) * 0.7) * np.exp(-t * 28)
    screech_env = np.minimum(1, t / 0.06) * np.exp(-t * 2.6)
    f_s = 1950 * np.exp(-t * 0.55) + 420
    ph = 2 * np.pi * np.cumsum(f_s) / SR
    screech = (np.sin(ph) * 0.45 + np.sin(1.49 * ph) * 0.3 + bp(RNG.standard_normal(n), 1500, 5200) * 0.35) * screech_env
    return slam * 0.9 + screech * 0.38


def make_hydraulic_buffer(dur=2.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Soft damped rubber-pad contact thud + smooth pressurized oil hiss tapering to silence
    thud = np.sin(2 * np.pi * (82 * np.exp(-t * 8) + 34) * t) * np.exp(-t * 11) * 0.85
    hiss_env = np.minimum(1, t / 0.14) * np.exp(-t * 1.15)
    hiss = bp(RNG.standard_normal(n), 850, 4800) * hiss_env * 0.36
    oil_gurgle = bp(RNG.standard_normal(n), 220, 750) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * hiss_env * 0.3
    return thud + hiss + oil_gurgle


def make_ui_chime(freq1=880, freq2=1320):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * freq1 * t) * np.exp(-t * 12)
    b = np.sin(2 * np.pi * freq2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 9) * (t >= 0.06)
    return (a * 0.55 + b * 0.65) * 0.42


def make_elevator_ding():
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    # Classic pleasant two-tone elevator arrival chime (B5 -> E6)
    n1 = (np.sin(2 * np.pi * 987.77 * t) + 0.15 * np.sin(2 * np.pi * 1975.5 * t)) * np.exp(-t * 4.5)
    t2 = np.maximum(0, t - 0.22)
    n2 = (np.sin(2 * np.pi * 1318.5 * t2) + 0.15 * np.sin(2 * np.pi * 2637.0 * t2)) * np.exp(-t2 * 3.8) * (t >= 0.22)
    return (n1 * 0.5 + n2 * 0.6) * 0.45


def make_underscore():
    """Subtle clean modern tech-explainer pad + gentle pulse (heavily ducked under speech)."""
    t = np.arange(N) / SR
    out = np.zeros((2, N), dtype=np.float64)
    # Warm subtle chord progression shifting from curious minor (0..26s) to bright major resolution (26..39.5s)
    chords = [
        (0.0, 8.5, [146.83, 220.0, 261.63, 329.63]),    # Dm7 (curiosity)
        (8.5, 16.2, [130.81, 196.0, 246.94, 293.66]),   # Cmaj9 (reassurance)
        (16.2, 26.0, [110.0, 164.81, 220.0, 261.63]),   # Am tension pulse
        (26.0, 34.0, [174.61, 220.0, 261.63, 349.23]),  # Fmaj7 lift
        (34.0, 39.5, [196.0, 246.94, 293.66, 392.0]),   # G major triumph
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.4) * np.minimum(1.0, (e - s - tc) / 0.4)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.5) * (0.28 / (1 + 0.2 * k))
        # Subtle rhythmic 120 BPM pulse
        pulse = 0.78 + 0.22 * np.sin(2 * np.pi * 2.0 * tc) ** 2
        sig = lp(pad * env * pulse, 1200)
        out[0, i0:i1] += sig * 0.95
        out[1, i0:i1] += sig * 1.05
    return out


def main():
    # 1. Load 48 kHz mono voiceover
    with wave.open(VOICE_WAV, "rb") as wf:
        assert wf.getframerate() == SR
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    voice_m = np.zeros(N, dtype=np.float64)
    m_len = min(N, len(raw))
    voice_m[:m_len] = raw[:m_len]

    # Normalize voice RMS cleanly to -16 dBFS (clear broadcast speech level)
    active = np.abs(voice_m) > 0.012
    v_rms = math.sqrt(float(np.mean(voice_m[active] ** 2))) if np.any(active) else 0.1
    voice_gain = 10 ** (-16.0 / 20.0) / max(v_rms, 1e-6)
    voice_m *= voice_gain
    voice = np.stack([voice_m, voice_m], axis=0)

    # Smooth speech-activity ducking envelope (-10 dB duck under voice so narration is 100% crisp)
    speech_env = ndimage.uniform_filter1d(np.abs(voice_m), size=int(0.18 * SR))
    is_talking = np.clip((speech_env - 0.008) / 0.02, 0.0, 1.0)
    duck = 1.0 - 0.68 * is_talking

    # 2. Build frame-synced SFX stem
    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_ui_chime(660, 990), 8.65, gain=0.45)
    place(sfx, make_creak(1.1), 13.75, gain=0.65)
    place(sfx, make_cable_snap(0.85), 14.87, gain=0.72, pan=-0.2)
    place(sfx, make_cable_snap(1.0), 15.50, gain=0.80, pan=0.2)
    place(sfx, make_cable_snap(1.35), 16.23, gain=0.95, pan=0.0)
    place(sfx, make_fall_whoosh(4.5), 16.30, gain=0.42)
    place(sfx, make_governor_whirr_and_lock(1.65), 19.62, gain=0.72, pan=0.18)
    place(sfx, make_ui_chime(880, 1320), 21.05, gain=0.42)
    place(sfx, make_wedge_brake(1.6), 25.80, gain=0.78, pan=0.25)
    place(sfx, make_ui_chime(988, 1480), 26.05, gain=0.42)
    place(sfx, make_hydraulic_buffer(2.6), 30.80, gain=0.72, pan=0.0)
    place(sfx, make_ui_chime(1046, 1568), 31.85, gain=0.42)
    place(sfx, make_elevator_ding(), 34.35, gain=0.58)

    # 3. Build subtle ducked underscore bed
    music = make_underscore() * (0.14 * duck)

    # 4. Combine & soft-limit to <= -1.2 dBFS (zero clipping!)
    mix = voice + sfx * 0.48 + music
    peak = float(np.max(np.abs(mix)))
    ceil = 10 ** (-1.2 / 20.0)
    if peak > ceil:
        mix = np.tanh(mix / ceil * 0.95) * ceil
    # Gentle 0.15s end fade
    fade_n = int(0.15 * SR)
    mix[:, -fade_n:] *= np.linspace(1.0, 0.0, fade_n)

    # Write 16-bit 48 kHz stereo WAV to both public/elevator/mix.wav and out/elevator/mix.wav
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
    print(f"mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
