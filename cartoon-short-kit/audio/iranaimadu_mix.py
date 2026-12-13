"""Synthesizes frame-synced Iranaimadu Tank (Kilinochchi, 1902) Civil & Hydraulic SFX:
calm reservoir lapping waves, plain-mud dam seepage rumble & breach blowout, compacted clay
core thud & granite riprap stone placement clacks, iron sluice handwheel crank + turbulent
pressure-chamber water swirl + calm culvert stream, Left/Right canal regulator lift & rushing
irrigation water, monsoon storm rain + motorized radial spillway hoist & roaring white-foam
flood cascade — mixed cleanly with the 73.9s Tamil ElevenLabs voiceover."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 74.50  # 2235 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(1902)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "iranaimadu", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "iranaimadu", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "iranaimadu", "mix.wav")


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


def make_water_lap(dur=10.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.6)
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.42 * t) ** 2
    surf = bp(RNG.standard_normal(n), 280, 1800) * swell * 0.36
    deep = lp(RNG.standard_normal(n), 140) * 0.30
    return (surf + deep) * env


def make_bund_breach(dur=5.8):
    # Rising pressure groan -> mud collapse rumble + roaring breach surge!
    n = int(dur * SR)
    t = np.arange(n) / SR
    burst_t = 2.0
    env = np.minimum(1.0, t / 0.3) * np.minimum(1.0, (dur - t) / 0.45)
    pre = (t < burst_t) * lp(RNG.standard_normal(n), 180) * np.clip(t / burst_t, 0, 1) * 0.55
    tb = np.maximum(0.0, t - burst_t)
    crack = (t >= burst_t) * (
        bp(RNG.standard_normal(n), 200, 2600) * np.exp(-tb * 8.0) * 0.85
        + np.sin(2 * np.pi * 78 * tb) * np.exp(-tb * 5.0) * 0.7
    )
    rush = (t >= burst_t) * (
        bp(RNG.standard_normal(n), 260, 2400) * 0.52
        + lp(RNG.standard_normal(n), 190) * 0.55
    ) * np.minimum(1.0, tb / 0.25)
    return (pre + crack + rush) * env


def make_clay_and_stones(dur=8.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n, dtype=np.float64)
    # Heavy compacted clay core earth thuds (0.8s, 2.2s, 3.6s)
    for dt in (0.8, 2.2, 3.6):
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.6)
        out += m * (np.sin(2 * np.pi * 68 * ts) * np.exp(-ts * 10) * 0.65 + lp(RNG.standard_normal(n), 240) * np.exp(-ts * 14) * 0.5)
    # Crisp interlocking granite riprap stone lock clacks (5.2s..7.8s)
    for k in range(7):
        dt = 5.2 + k * 0.36
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.25)
        out += m * (bp(RNG.standard_normal(n), 750, 4200) * np.exp(-ts * 32) * 0.55 + np.sin(2 * np.pi * (380 + k * 25) * ts) * np.exp(-ts * 26) * 0.32)
    return out


def make_sluice_handwheel_and_flow(dur=6.2):
    # Metallic handwheel ratchet crank (0..2.2s) -> turbulent chamber water swirl softening into smooth culvert flow!
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.2) * np.minimum(1.0, (dur - t) / 0.45)
    crank = np.zeros(n, dtype=np.float64)
    for k in range(9):
        dt = 0.05 + k * 0.24
        ts = np.maximum(0.0, t - dt)
        m = (t >= dt) & (ts < 0.16)
        crank += m * (bp(RNG.standard_normal(n), 950, 5200) * np.exp(-ts * 42) * 0.62 + np.sin(2 * np.pi * 540 * ts) * np.exp(-ts * 30) * 0.32)
    # Water rushes in turbulent (1.0..3.0s) then smooths out cleanly!
    flow_env = np.clip((t - 0.5) / 0.8, 0.0, 1.0)
    turb = bp(RNG.standard_normal(n), 320, 2600) * np.exp(-np.maximum(0.0, t - 2.4) * 0.65) * 0.48
    calm = bp(RNG.standard_normal(n), 450, 1900) * 0.30
    return (crank + (turb + calm) * flow_env) * env


def make_canal_stream(dur=6.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.5)
    # Regulator gate metallic lift click at t=0.5s
    ts = np.maximum(0.0, t - 0.5)
    click = (t >= 0.5) * (bp(RNG.standard_normal(n), 800, 4600) * np.exp(-ts * 32) * 0.65 + np.sin(2 * np.pi * 320 * ts) * np.exp(-ts * 20) * 0.4)
    ripple = bp(RNG.standard_normal(n), 500, 3200) * (0.65 + 0.35 * np.sin(2 * np.pi * 1.4 * t)) * 0.34
    body = lp(RNG.standard_normal(n), 380) * 0.25
    return click + (ripple + body) * env


def make_monsoon_and_radial_spillway(dur=9.8):
    # Monsoon rain hiss (0..9.8s) + electric winch hum & roaring white-foam spillway cataract at t=4.8s (F_FLOOD_PEAK)!
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.6)
    rain = bp(RNG.standard_normal(n), 1400, 6800) * 0.26
    # Distant soft monsoon thunder rumble at t=1.1s
    tt = np.maximum(0.0, t - 1.1)
    thunder = (t >= 1.1) * lp(RNG.standard_normal(n), 95) * np.exp(-tt * 0.85) * 0.65
    # Electric winch hum + roaring radial spillway discharge starting at t=4.8s!
    ts = np.maximum(0.0, t - 4.8)
    winch = ((t >= 4.8) & (t < 7.2)) * (np.sin(2 * np.pi * 165 * ts) * 0.20 + np.sin(2 * np.pi * 330 * ts) * 0.12)
    roar_env = np.clip((t - 4.9) / 0.9, 0.0, 1.0)
    roar = (bp(RNG.standard_normal(n), 240, 2800) * 0.52 + lp(RNG.standard_normal(n), 170) * 0.55) * roar_env
    return (rain + thunder + winch + roar) * env


def make_ui_chime(f1=880, f2=1320):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 13)
    b = np.sin(2 * np.pi * f2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 10) * (t >= 0.06)
    return (a * 0.5 + b * 0.6) * 0.4


def make_underscore():
    out = np.zeros((2, N), dtype=np.float64)
    chords = [
        (0.0, 15.7, [146.83, 220.0, 261.63, 329.63]),    # Dm7 heritage wonder hook
        (15.7, 25.0, [130.81, 164.81, 196.0, 246.94]),   # Cmaj7 / tension breach warning
        (25.0, 49.7, [174.61, 220.0, 261.63, 349.23]),   # Fmaj7 clay core & sluice engineering
        (49.7, 68.0, [110.0, 164.81, 220.0, 261.63]),    # Am canals & monsoon radial spillway
        (68.0, 74.5, [196.0, 246.94, 293.66, 392.0]),    # G major golden paddy victory finish
    ]
    for s, e, freqs in chords:
        i0, i1 = int(s * SR), min(N, int(e * SR))
        tc = np.arange(i1 - i0) / SR
        env = np.minimum(1.0, tc / 0.45) * np.minimum(1.0, (e - s - tc) / 0.45)
        pad = np.zeros_like(tc)
        for k, f in enumerate(freqs):
            pad += np.sin(2 * np.pi * f * tc + k * 0.4) * (0.28 / (1 + 0.2 * k))
        pulse = 0.82 + 0.18 * np.sin(2 * np.pi * 1.8 * tc) ** 2
        sig = lp(pad * env * pulse, 1180)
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

    # Frame-synced Iranaimadu Civil & Hydraulic SFX events
    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_water_lap(11.5), 0.10, gain=0.40)                       # Hook sparkling 36-ft reservoir waves
    place(sfx, make_bund_breach(5.8), 19.20, gain=0.62)                     # Shot 3 plain-earth seepage -> breach!
    place(sfx, make_clay_and_stones(8.8), 25.50, gain=0.58)                 # Shot 4 clay core thuds + granite riprap locks
    place(sfx, make_ui_chime(740, 1110), 31.80, gain=0.42)                  # ✓ Clay Core Wall
    place(sfx, make_ui_chime(820, 1230), 35.17, gain=0.42)                  # ✓ Rock Riprap Armor
    place(sfx, make_sluice_handwheel_and_flow(6.2), 43.25, gain=0.62)       # Shot 5 handwheel crank -> calm culvert jet!
    place(sfx, make_ui_chime(880, 1320), 48.67, gain=0.42)                  # ✓ Sluice Tower & Gate
    place(sfx, make_canal_stream(6.8), 49.70, gain=0.46)                    # Shot 6 30km Left & Right Bank Canals flow
    place(sfx, make_ui_chime(988, 1480), 56.50, gain=0.42)                  # ✓ Left & Right Canals
    place(sfx, make_monsoon_and_radial_spillway(10.0), 57.35, gain=0.56)    # Shot 7 monsoon rain -> 14 radial spill gates lift!
    place(sfx, make_ui_chime(1046, 1568), 67.00, gain=0.45)                 # ✓ 14 Radial Spill Gates
    place(sfx, make_water_lap(5.8), 68.10, gain=0.32)                       # Shot 8 calm sunlit Iranaimadu finale
    place(sfx, make_ui_chime(1175, 1760), 72.00, gain=0.40)                 # Subscribe & Share CTA pop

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
    print(f"iranaimadu mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
