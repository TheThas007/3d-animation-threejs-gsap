"""Synthesizes frame-synced Helicopter Tail Rotor & Anti-Torque SFX (main rotor blade chop,
tail rotor high whirr with abrupt 3.50s cutout + warning beep, Newton 3rd Law chaotic spin-out
wind/alarm, metallic boom + steel drive shaft whirr, bevel gear mesh, sideways anti-torque air
whoosh, pilot foot pedal pitch clicks, freewheel clutch engine spool-down + smooth autorotation
glide) mixed cleanly with the 54s Tamil ElevenLabs voiceover."""
import math
import os
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000
DUR = 54.50  # 1635 frames @ 30 fps
N = int(round(DUR * SR))
RNG = np.random.default_rng(412)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_WAV = os.path.join(ROOT, "out", "heli", "voice_48k.wav")
OUT_PUBLIC = os.path.join(ROOT, "public", "heli", "mix.wav")
OUT_MASTER = os.path.join(ROOT, "out", "heli", "mix.wav")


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


def make_rotor_chop(dur=4.0, chop_hz=15.5, turbine_hz=230.0, tail_whirr=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.30)
    # Periodic helicopter blade-slap pulse (low thump + air chop)
    pulse = np.maximum(0.0, np.sin(2 * np.pi * chop_hz * t)) ** 2.6
    thump = lp(RNG.standard_normal(n), 130) * (0.35 + 1.2 * pulse)
    slap = bp(RNG.standard_normal(n), 220, 950) * (0.20 + 0.75 * pulse)
    turbine = (np.sin(2 * np.pi * turbine_hz * t) * 0.22 + np.sin(2 * np.pi * turbine_hz * 2.02 * t) * 0.08)
    sig = thump * 0.55 + slap * 0.35 + turbine * 0.28
    if tail_whirr:
        whirr = (np.sin(2 * np.pi * 315.0 * t) * 0.16 + bp(RNG.standard_normal(n), 900, 2800) * 0.18)
        sig += whirr
    return sig * env


def make_hook_cutout_and_alarm():
    # Sharp mechanical stop clunk + urgent twin cockpit warning beeps at F_HOOK_STOP (3.50s)
    dur = 1.4
    n = int(dur * SR)
    t = np.arange(n) / SR
    clunk = (
        bp(RNG.standard_normal(n), 600, 4200) * np.exp(-t * 36) * 0.9
        + np.sin(2 * np.pi * 115 * t) * np.exp(-t * 16) * 0.75
    )
    beep1 = np.sin(2 * np.pi * 1180 * t) * ((t >= 0.06) & (t < 0.24)) * 0.42
    beep2 = np.sin(2 * np.pi * 1180 * t) * ((t >= 0.38) & (t < 0.56)) * 0.42
    beep3 = np.sin(2 * np.pi * 980 * t) * ((t >= 0.72) & (t < 0.92)) * 0.34
    return clunk + beep1 + beep2 + beep3


def make_spinout_chaos(dur=7.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ramp_u = np.clip(t / 3.8, 0.0, 1.0)
    env = np.minimum(1.0, t / 0.3) * np.minimum(1.0, (dur - t) / 0.4)
    # Escalating doppler-like spinning wind whoosh + urgent yaw stall pulse
    spin_hz = 2.0 + 4.5 * ramp_u
    ph = 2 * np.pi * np.cumsum(spin_hz) / SR
    whoosh = bp(RNG.standard_normal(n), 180, 1450) * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(ph)))
    chop = lp(RNG.standard_normal(n), 140) * (0.4 + 0.8 * np.maximum(0.0, np.sin(2 * np.pi * 16.5 * t)) ** 2)
    # Subtle warning pulse around chaos peak (t ~ 3.3s)
    warn_gate = ((t >= 3.2) & (t < 4.9)).astype(np.float64) * (np.sin(2 * np.pi * 3.5 * t) > 0.25)
    warn = np.sin(2 * np.pi * 940 * t) * warn_gate * 0.22
    return (whoosh * 0.52 + chop * 0.42 + warn) * env


def make_shaft_slide_and_whirr(dur=5.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.35)
    # Metallic boom lock at t=0.25s
    ts = np.maximum(0.0, t - 0.25)
    lock = (t >= 0.25) * (
        bp(RNG.standard_normal(n), 900, 5600) * np.exp(-ts * 32) * 0.75
        + np.sin(2 * np.pi * 520 * ts) * np.exp(-ts * 18) * 0.45
    )
    # High-RPM steel drive shaft & bevel gear hum
    f = 190 + 130 * (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    shaft = (np.sin(ph) * 0.32 + np.sin(2.0 * ph) * 0.18 + bp(RNG.standard_normal(n), 1200, 3800) * 0.16) * env
    return lock + shaft * 0.55


def make_tail_stabilize_whoosh(dur=6.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.45)
    # Spool-up whirr + strong sideways air-thrust jet around t=4.2s..5.5s
    f = 220 + 160 * np.clip(t / 3.5, 0.0, 1.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    whirr = (np.sin(ph) * 0.26 + np.sin(1.5 * ph) * 0.14)
    surge = 1.0 + 0.9 * np.exp(-((t - 4.7) / 0.8) ** 2)
    air = bp(RNG.standard_normal(n), 600, 3400) * 0.34 * surge
    return (whirr + air) * env


def make_pedal_pitch_click(pitch_up=True):
    dur = 0.85
    n = int(dur * SR)
    t = np.arange(n) / SR
    click = (
        bp(RNG.standard_normal(n), 850, 5400) * np.exp(-t * 42) * 0.75
        + np.sin(2 * np.pi * 460 * t) * np.exp(-t * 25) * 0.45
    )
    f0, f1 = (280, 420) if pitch_up else (420, 260)
    f = f0 + (f1 - f0) * np.clip(t / dur, 0.0, 1.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    whoosh = (np.sin(ph) * 0.18 + bp(RNG.standard_normal(n), 750, 3200) * 0.30) * np.minimum(1.0, t / 0.08) * np.exp(-t * 2.2)
    return click + whoosh


def make_engine_cut_and_freewheel(dur=4.8):
    # Engine running (0..1.65s) -> sharp turbine spool-down + sprag click at t=1.65s (44.50s) -> smooth air glide!
    n = int(dur * SR)
    t = np.arange(n) / SR
    cut_t = 1.65
    env = np.minimum(1.0, t / 0.20) * np.minimum(1.0, (dur - t) / 0.40)
    # Engine whine drops cleanly after cut_t
    eng_f = np.where(t < cut_t, 280.0, 280.0 * np.exp(-(t - cut_t) * 2.4) + 35.0)
    eng_amp = np.where(t < cut_t, 0.32, 0.32 * np.exp(-(t - cut_t) * 2.2))
    ph_e = 2 * np.pi * np.cumsum(eng_f) / SR
    engine = (np.sin(ph_e) + 0.35 * np.sin(2 * ph_e)) * eng_amp

    # Sprag clutch crisp release click right at cut_t
    tc = np.maximum(0.0, t - cut_t)
    click = (t >= cut_t) * (
        bp(RNG.standard_normal(n), 1100, 6400) * np.exp(-tc * 38) * 0.85
        + np.sin(2 * np.pi * 780 * tc) * np.exp(-tc * 22) * 0.50
    )

    # Smooth freewheeling aerodynamic rotor swish keeps going effortlessly!
    swish_pulse = 0.55 + 0.45 * np.sin(2 * np.pi * 12.0 * t) ** 2
    glide = bp(RNG.standard_normal(n), 320, 1800) * swish_pulse * 0.28
    return (engine + glide) * env + click


def make_ui_chime(f1=880, f2=1320):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 13)
    b = np.sin(2 * np.pi * f2 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) * 10) * (t >= 0.06)
    return (a * 0.5 + b * 0.6) * 0.4


def make_underscore():
    out = np.zeros((2, N), dtype=np.float64)
    chords = [
        (0.0, 11.8, [146.83, 220.0, 261.63, 329.63]),    # Dm7 aviation suspense hook
        (11.8, 20.1, [130.81, 164.81, 196.0, 246.94]),   # Cmaj7 / tension spin-out
        (20.1, 35.8, [174.61, 220.0, 261.63, 349.23]),   # Fmaj7 engineering solution build
        (35.8, 48.2, [110.0, 164.81, 220.0, 261.63]),    # Am precision control & autorotation
        (48.2, 54.5, [196.0, 246.94, 293.66, 392.0]),    # G major triumphant rescue hover finish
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

    # Frame-synced Helicopter Tail Rotor SFX events
    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, make_rotor_chop(3.40, 16.0, 235.0, tail_whirr=True), 0.12, gain=0.44)  # Hook flying helicopter
    place(sfx, make_hook_cutout_and_alarm(), 3.50, gain=0.68)                         # F_HOOK_STOP: tail fan cuts dead!
    place(sfx, make_rotor_chop(4.20, 15.0, 220.0, tail_whirr=True), 7.30, gain=0.28)  # Shot 2 calm intro hover
    place(sfx, make_spinout_chaos(7.90), 12.00, gain=0.52)                            # Shot 3 Newton 3rd Law spin-out!
    place(sfx, make_shaft_slide_and_whirr(5.50), 20.15, gain=0.46)                    # Shot 4 Tail Boom & Drive Shaft
    place(sfx, make_ui_chime(740, 1110), 23.17, gain=0.42)                            # ✓ Tail Boom & Shaft
    place(sfx, make_ui_chime(820, 1230), 25.27, gain=0.42)                            # ✓ 90° Bevel Gearbox
    place(sfx, make_tail_stabilize_whoosh(6.60), 26.50, gain=0.46)                    # Shot 5 Anti-Torque air rings & lock!
    place(sfx, make_ui_chime(880, 1320), 33.50, gain=0.42)                            # ✓ Anti-Torque Rotor
    place(sfx, make_pedal_pitch_click(pitch_up=True), 36.47, gain=0.58)               # Shot 6 Pilot foot pedal #1
    place(sfx, make_pedal_pitch_click(pitch_up=False), 38.97, gain=0.58)              # Shot 6 Pilot foot pedal #2
    place(sfx, make_ui_chime(988, 1480), 41.40, gain=0.42)                            # ✓ Blade Pitch Control
    place(sfx, make_engine_cut_and_freewheel(4.90), 42.85, gain=0.58)                 # Shot 7 Engine OFF -> Free Spin!
    place(sfx, make_ui_chime(1046, 1568), 47.17, gain=0.45)                           # ✓ Freewheel Clutch
    place(sfx, make_rotor_chop(5.60, 15.5, 225.0, tail_whirr=True), 48.20, gain=0.34) # Shot 8 Victory level hover
    place(sfx, make_ui_chime(1175, 1760), 52.00, gain=0.40)                           # Subscribe & Share CTA pop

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
    print(f"heli mix.wav written ({DUR:.2f}s, 48kHz stereo) | RMS {rms_db:.1f} dBFS | Peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
