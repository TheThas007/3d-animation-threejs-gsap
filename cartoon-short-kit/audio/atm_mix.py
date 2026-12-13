"""Synthesizes frame-synced ATM mechanical SFX (rollers, paper flick, ultrasonic scan,
double-note alert, solenoid diverter, optical laser beeps, shutter slide) + subtle ducked
underscore mixed cleanly with the uploaded Tamil voiceover into 48 kHz stereo mix.wav."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 53.00  # 1590 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(500)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "atm", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "atm", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "atm", "mix.wav")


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


def make_roller_whirr(dur=1.4, base_hz=115):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.18)
    motor = (np.sin(2 * np.pi * base_hz * t) * 0.4 + np.sin(2 * np.pi * base_hz * 2.02 * t) * 0.25)
    flutter = bp(RNG.standard_normal(n), 900, 4200) * (0.4 + 0.6 * np.sin(2 * np.pi * 16 * t) ** 2) * 0.38
    return (motor * 0.35 + flutter * 0.65) * env


def make_paper_flick():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    return bp(RNG.standard_normal(n), 1400, 7500) * np.exp(-t * 16) * 0.85


def make_error_buzz():
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    # Double low alert pulse
    b1 = (np.sin(2 * np.pi * 240 * t) + 0.5 * np.sin(2 * np.pi * 360 * t)) * np.exp(-t * 14) * (t < 0.18)
    t2 = np.maximum(0, t - 0.18)
    b2 = (np.sin(2 * np.pi * 210 * t2) + 0.5 * np.sin(2 * np.pi * 315 * t2)) * np.exp(-t2 * 12) * (t >= 0.18)
    return (b1 + b2) * 0.42


def make_ultrasonic_scan(dur=1.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.2)
    pulse = 0.5 + 0.5 * np.sin(2 * np.pi * 8.5 * t)
    tone = np.sin(2 * np.pi * (2400 + 280 * np.sin(2 * np.pi * 4 * t)) * t) * 0.22
    return tone * pulse * env


def make_solenoid_clack():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    click = bp(RNG.standard_normal(n), 600, 5200) * np.exp(-t * 48) * 0.9
    body = np.sin(2 * np.pi * 340 * t) * np.exp(-t * 28) * 0.55
    return click + body


def make_laser_beep(freq=1760):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 22) * 0.55


def make_shutter_slide():
    n = int(0.65 * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / 0.65)
    slide = bp(RNG.standard_normal(n), 500, 3200) * env * 0.45
    servo = np.sin(2 * np.pi * (220 + 140 * t) * t) * env * 0.22
    return slide + servo


def make_ui_chime(f1=880, f2=1320):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 13)
    b = np.sin(2 * np.pi * f2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 10) * (t >= 0.06)
    return (a * 0.5 + b * 0.6) * 0.4


def make_underscore():
    out = np.zeros((2, N), dtype=np.float64)
    chords = [
        (0.0, 11.7, [146.83, 220.0, 261.63, 329.63]),    # Dm7 curiosity
        (11.7, 26.2, [130.81, 196.0, 246.94, 293.66]),   # Cmaj9 engineering build
        (26.2, 35.2, [110.0, 164.81, 220.0, 261.63]),    # Am sensor scan tension
        (35.2, 46.5, [174.61, 220.0, 261.63, 349.23]),   # Fmaj7 resolution
        (46.5, 53.0, [196.0, 246.94, 293.66, 392.0]),    # G major triumphant finish
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.4) * np.minimum(1.0, (e - s - tc) / 0.4)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.4) * (0.28 / (1 + 0.2 * k))
        pulse = 0.8 + 0.2 * np.sin(2 * np.pi * 2.1 * tc) ** 2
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

    # Frame-synced ATM SFX events
    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_roller_whirr(1.8, 125), 1.10, gain=0.45)       # Hook cash dispensing
    place(sfx, make_paper_flick(), 2.20, gain=0.65)
    place(sfx, make_ui_chime(740, 1110), 13.50, gain=0.4)          # ✓ Cash Cassette
    place(sfx, make_roller_whirr(1.7, 110), 14.20, gain=0.48)      # Naive single roller
    place(sfx, make_error_buzz(), 16.08, gain=0.52)                # Double note error!
    place(sfx, make_solenoid_clack(), 19.20, gain=0.55)            # Retard roller drops in
    place(sfx, make_roller_whirr(2.2, 135), 22.80, gain=0.45)      # Counter-rotating separation
    place(sfx, make_paper_flick(), 23.60, gain=0.65)
    place(sfx, make_ui_chime(820, 1230), 24.13, gain=0.4)          # ✓ Retard Roller
    place(sfx, make_ultrasonic_scan(2.4), 28.40, gain=0.5)         # Ultrasonic scan waves
    place(sfx, make_error_buzz(), 30.80, gain=0.58)                # 0.22mm Double note alert!
    place(sfx, make_ui_chime(880, 1320), 33.07, gain=0.4)          # ✓ Thickness Sensor
    place(sfx, make_solenoid_clack(), 35.60, gain=0.72)            # Diverter gate snaps down!
    place(sfx, make_paper_flick(), 38.00, gain=0.68)               # Drops into Reject Tray
    place(sfx, make_ui_chime(988, 1480), 39.47, gain=0.4)          # ✓ Reject Tray
    place(sfx, make_solenoid_clack(), 40.25, gain=0.55)            # Diverter resets flat
    place(sfx, make_paper_flick(), 41.10, gain=0.6)                # Clean single note passes
    place(sfx, make_laser_beep(1568), 43.87, gain=0.58)            # Laser Count 1
    place(sfx, make_laser_beep(2093), 44.80, gain=0.62)            # Laser Count 2
    place(sfx, make_shutter_slide(), 45.20, gain=0.6)              # Metal shutter slides open
    place(sfx, make_ui_chime(1046, 1568), 46.55, gain=0.48)        # Finale completion chime
    place(sfx, make_ui_chime(1175, 1760), 50.65, gain=0.38)        # Subscribe CTA pop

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
    print(f"atm mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
