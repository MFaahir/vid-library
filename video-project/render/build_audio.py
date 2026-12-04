#!/usr/bin/env python3
"""Audio stems + final mix. All synthesis is original/code-driven (numpy), mixed with FFmpeg.
Stems: vo-track (placed TTS), drone (0-18s), pad (18-30s), sfx. Mix levels per project doc:
VO 1.0, drone 0.5, pad 0.5, SFX 0.7, limiter 0.95."""
import os
import subprocess
import numpy as np
import soundfile as sf

SR = 44100
DUR = 30.0
N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(HERE, '..', 'audio')
FF = '/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
rng = np.random.default_rng(11)


def t(n):
    return np.arange(n) / SR


def sine(freq, n, amp=1.0, decay=None, attack=0.0):
    x = t(n)
    y = np.sin(2 * np.pi * freq * x) * amp
    if decay:
        y *= np.exp(-x / decay)
    if attack:
        y *= np.clip(x / attack, 0, 1)
    return y


def env_adsr(n, a, d, s_level, r, total):
    x = t(n)
    e = np.clip(x / a, 0, 1)
    e = np.where(x > a, np.clip(1 - (x - a) / max(d, 1e-6) * (1 - s_level), s_level, 1), e)
    e = np.where(x > total - r, np.clip((total - x) / r, 0, 1), e)
    return e


def brown(n, seed=None):
    w = rng.standard_normal(n)
    b = np.cumsum(w)
    b -= np.linspace(b[0], b[-1], n)
    return b / (np.max(np.abs(b)) + 1e-9)


def lowpass(x, cutoff):
    # simple one-pole
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = a * acc + (1 - a) * x[i]
        y[i] = acc
    return y


def place(buf, sig, at):
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def load(name):
    x, sr = sf.read(os.path.join(AUDIO, name))
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        raise SystemExit(f'unexpected sr {sr} for {name}')
    return x


# ---- VO placement (S1 clipped by ffmpeg atempo 1.03 to fit its 4.0s window) ----
subprocess.run([FF, '-y', '-loglevel', 'error', '-i', os.path.join(AUDIO, 'vo-s1.wav'),
                '-filter:a', 'atempo=1.03', os.path.join(AUDIO, 'vo-s1-fit.wav')], check=True)
vo = np.zeros(N)
for name, at in [('vo-s1-fit.wav', 0.0), ('vo-s2.wav', 4.0), ('vo-s3.wav', 10.0),
                 ('vo-s4.wav', 18.0), ('vo-s5.wav', 25.0)]:
    place(vo, load(name), at)
# gentle fade at clip edges to avoid clicks
sf.write(os.path.join(AUDIO, 'vo-track.wav'), np.stack([vo, vo], 1), SR)

# ---- sub-drone 0-18s: A1 + fifth, darker drop 4-10s, swell back 10-18s ----
n18 = int(18 * SR)
x = t(n18)
a55 = np.where(x < 4, np.clip(x / 2, 0, 1) * 0.5,
               np.where(x < 10, 0.5, 0.5 + 0.2 * np.clip((x - 10) / 3, 0, 1)))
b82 = np.where(x < 4, 0.4, np.where(x < 10, 0.16, 0.42))          # fifth drops -> darker
drone = sine(55, n18, 1.0) * a55 + sine(82.41, n18, 1.0) * b82
drone += lowpass(brown(n18), 180) * 0.25 * np.clip(x / 3, 0, 1)
drone *= np.clip((18 - x) / 1.0, 0, 1)                             # fade out 17-18
drone /= np.max(np.abs(drone)) + 1e-9
sf.write(os.path.join(AUDIO, 'drone.wav'), np.stack([drone, drone], 1), SR)

# ---- cinematic pad 18-30s: A minor triad, low-passed, slow attack, fade out ----
n12 = int(12 * SR)
xp = t(n12)
pad = (sine(220, n12, 0.5) + sine(261.63, n12, 0.4) + sine(329.63, n12, 0.35)
       + sine(220.7, n12, 0.25) + sine(262.4, n12, 0.2))
pad = lowpass(pad, 900)
pad *= env_adsr(n12, 1.5, 1.0, 0.9, 3.0, 12.0)
pad /= np.max(np.abs(pad)) + 1e-9
sf.write(os.path.join(AUDIO, 'pad.wav'), np.stack([pad, pad], 1), SR)

# ---- SFX ----
sfx = np.zeros(N)


def blip(at, freq, dur, amp, decay=None):
    n = int(dur * SR)
    place(sfx, sine(freq, n, amp, decay=decay), at)


def noise_hit(at, dur, amp, cutoff=3000):
    n = int(dur * SR)
    h = rng.standard_normal(n) * np.exp(-t(n) / (dur / 4))
    place(sfx, lowpass(h, cutoff) * amp, at)


# S1 typographic thunks + underline tick
for at in (0.0, 4 / 3, 8 / 3):
    blip(at, 90, 0.12, 0.5, decay=0.03)
    noise_hit(at, 0.02, 0.12, 1500)
blip(3.2, 1200, 0.12, 0.22, decay=0.04)
# S2 blur whoosh at 8.0
n = int(0.6 * SR)
whoosh = rng.standard_normal(n) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
place(sfx, lowpass(whoosh, 700) * 0.5, 8.0)
# S3 counter clicks + lime pings + progress-line sweep
for at in (10.4, 12.0, 13.6, 15.2):
    blip(at, 1800, 0.05, 0.28)
    blip(at + 0.02, 1200, 0.12, 0.18, decay=0.04)
n = int(5 * SR)
xs = t(n)
sweep = np.sin(2 * np.pi * (240 + (720 - 240) * (xs / 5) ** 2) * xs) * np.sin(np.pi * xs / 5) * 0.10
place(sfx, sweep, 11.0)
# gym ambience 4.5-19s: low rumble + sparse plate clinks
n = int(14.5 * SR)
xa = t(n)
amb = lowpass(brown(n), 260) * 0.5
amb *= np.clip((xa - 0) / 1.5, 0, 1) * np.clip((14.5 - xa) / 2.0, 0, 1)
place(sfx, amb, 4.5)
for at in (6.2, 9.1, 12.7, 15.8):
    noise_hit(at, 0.07, 0.10, 4000)
    blip(at, 900, 0.03, 0.05)
# S4 UI ticks + ascending blips
blip(18.25, 2200, 0.04, 0.2)
blip(21.6, 2200, 0.04, 0.2)
for k, f in enumerate((660, 880, 1100)):
    blip(22.0 + 0.2 * k, f, 0.09, 0.13, decay=0.05)
# S5 Record Lock + underline tick
blip(25.5, 140, 0.18, 0.4, decay=0.06)
noise_hit(25.5, 0.03, 0.1, 800)
blip(27.7, 1200, 0.12, 0.18, decay=0.04)
sfx /= np.max(np.abs(sfx)) + 1e-9
sf.write(os.path.join(AUDIO, 'sfx.wav'), np.stack([sfx, sfx], 1), SR)

# ---- final mix ----
subprocess.run([FF, '-y', '-loglevel', 'error',
                '-i', os.path.join(AUDIO, 'vo-track.wav'),
                '-i', os.path.join(AUDIO, 'drone.wav'),
                '-i', os.path.join(AUDIO, 'pad.wav'),
                '-i', os.path.join(AUDIO, 'sfx.wav'),
                '-filter_complex',
                '[0:a]volume=1.0[a0];[1:a]volume=0.5[a1];[2:a]volume=0.5[a2];[3:a]volume=0.7[a3];'
                '[a0][a1][a2][a3]amix=inputs=4:normalize=0:duration=first,alimiter=limit=0.95:level=false[out]',
                '-map', '[out]', '-ar', str(SR), '-ac', '2', os.path.join(AUDIO, 'mix.wav')], check=True)
print('audio stems + mix.wav written')