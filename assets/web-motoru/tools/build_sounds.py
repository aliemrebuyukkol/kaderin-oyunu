"""Synthesises every sound of the game. Nothing here is sampled or downloaded.
  python3 tools/build_sounds.py [reel.wav]      needs numpy and scipy, and afconvert (Mac) for the loop
effects.wav holds short sounds back to back, brook.m4a one loop without a seam. game/sounds.js gets the offsets.
Rules that came from a player's complaints, not from numbers: five variants of whatever is heard often, no plain oscillator tone on a step or a
hit (filtered noise and short wooden modes instead), quiet peaks, and nature that wraps around a circle."""
import json, pathlib, subprocess, sys, tempfile, wave
import numpy as np
from scipy import signal
R = 32000; root = pathlib.Path(__file__).resolve().parent.parent; rng = np.random.default_rng(71)
seconds = lambda s: np.arange(int(s * R)) / R
def band(x, lo, hi, order=2):
    return signal.sosfiltfilt(signal.butter(order, [max(lo, 20) / (R / 2), min(hi, R * .48) / (R / 2)], 'band', output='sos'), x)
def noise(s, lo, hi):
    x = band(rng.standard_normal(int(s * R) + 4000), lo, hi)[2000:-2000]; return x / np.abs(x).max()
def env(n, attack, decay):
    x = np.arange(n) / R; return np.minimum(1, x / attack) * np.exp(-np.maximum(0, x - attack) / decay)
def modes(s, parts):
    "A struck body: [frequency, strength, how long it rings], …"
    x = seconds(s); y = sum(a * np.sin(2 * np.pi * f * x + rng.random() * .6) * np.exp(-x / d) for f, a, d in parts)
    return y * np.minimum(1, x / .0022)
def put(y, x, at, g=1.):
    i = int(at * R); n = min(len(x), len(y) - i); y[i:i + n] += x[:n] * g
def tidy(y, peak):
    y = y - y.mean(); n = int(.012 * R); y[-n:] *= np.linspace(1, 0, n) ** 2; y[:24] *= np.linspace(0, 1, 24); return y / np.abs(y).max() * peak
def drop(f, s):
    x = seconds(s); return np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * (x / s) ** 1.6)) / R) * np.sin(np.pi * np.minimum(1, x / s)) ** 2
def tap():
    "A rubber ball on a wet stone: a dull body, a short breath of grit and a drop or two."
    k = rng.uniform(.93, 1.07); y = np.zeros(int(.30 * R))
    put(y, modes(.2, [(128 * k, 1, .034), (243 * k, .45, .022), (410 * k, .12, .012)]), .003, .62)
    a = noise(.12, 260 * k, 1700 * k); put(y, a * env(len(a), .003, .018), .002, .70)
    s = noise(.2, 900, 4600); put(y, s * env(len(s), .014, .040), .010, .16)
    for _ in range(2): put(y, drop(rng.uniform(700, 1400), rng.uniform(.03, .05)), rng.uniform(.05, .14), .08)
    return tidy(y, .46)
def splash():
    y = np.zeros(int(.85 * R)); a = noise(.7, 350, 3800); put(y, a * env(len(a), .012, .13), 0, .8); b = noise(.7, 1800, 7800); put(y, b * env(len(b), .05, .16), .03, .28)
    put(y, modes(.2, [(82, 1, .05)]), 0, .6)
    for _ in range(16): put(y, drop(rng.uniform(420, 1500), rng.uniform(.03, .07)), .09 + rng.random() ** 1.4 * .55, .16 * rng.random())
    return tidy(y, .55)
def hop():
    a = noise(.26, 260, 1500); return tidy(a * np.sin(np.pi * np.linspace(0, 1, len(a))) ** 1.6, .12)
def bar(f, s, a):
    "A softly struck wooden bar: strong fundamental, one quiet partial, no buzz."
    y = modes(s, [(f, 1, .21), (f * 3.93, .09, .05), (f * 2, .05, .12)]); c = noise(.03, 500, 2400); put(y, c * env(len(c), .002, .006), 0, .08); return y * a
def tune(notes, s, peak):
    y = np.zeros(int(s * R))
    for f, at, a in notes: put(y, bar(f, min(.9, s - at - .02), a), at)
    room = np.zeros_like(y)
    for d, g in ((.031, .16), (.047, .12), (.071, .08), (.103, .05)): room[int(d * R):] += g * y[:-int(d * R)]
    return tidy(y + band(room, 150, 2400), peak)
G4, B4, D5, G5 = 392., 493.88, 587.33, 783.99
clips = [('tap%d' % i, tap()) for i in range(5)] + [('splash%d' % i, splash()) for i in range(2)] + [('hop', hop()),
    ('item', tune([(D5, 0, .8), (G5, .075, 1)], .75, .26)), ('saved', tune([(G4, 0, 1), (D5, .12, .8)], .9, .24)),
    ('won', tune([(G4, 0, .8), (B4, .12, .8), (D5, .24, .9), (G5, .40, 1), (D5, .40, .5)], 1.6, .28))]
at = {}; data = []; n = 0
for name, y in clips:
    gap = np.zeros(int(.02 * R)); data += [y, gap]; at[name] = [round(n / R, 5), round(len(y) / R, 5)]; n += len(y) + len(gap)
def save(path, x):
    with wave.open(str(path), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
save(root / 'effects.wav', np.concatenate(data))
# Noise built on a circle: a spectrum with random phases, so the end of the loop meets its beginning by itself.
LENGTH, PAD = 16, .5; M = LENGTH * R; p = int(PAD * R)
low = lambda f, c: (1 + (f / c) ** 4) ** -.5
high = lambda f, c: (1 + (c / f) ** 4) ** -.5
def ring(shape):
    f = np.maximum(np.fft.rfftfreq(M, 1 / R), 1); s = shape(f) * np.exp(2j * np.pi * rng.random(len(f))); s[0] = 0; y = np.fft.irfft(s, M); return y / y.std()
def slow(turns, depth):
    x = np.arange(M) / M; return 1 + depth * sum(np.sin(2 * np.pi * (k * x + rng.random())) / len(turns) for k in turns)
def wrap(y, x, when, g):
    i = (int(when * R) + np.arange(len(x))) % M; y[i] += x * g
def bird():
    notes = [(rng.uniform(3000, 3600), rng.uniform(.9, 1.1), .055) for _ in range(rng.integers(2, 5))]; y = np.zeros(int(.8 * R)); a = 0
    for f, bend, s in notes:
        x = seconds(s); put(y, np.sin(2 * np.pi * np.cumsum(f * (1 + (bend - 1) * np.sin(np.pi * x / s))) / R) * np.sin(np.pi * x / s) ** 2, a); a += s + rng.uniform(.03, .07)
    return signal.sosfilt(signal.butter(1, 4200 / (R / 2), output='sos'), y)
y = ring(lambda f: f ** -.7 * high(f, 260) * low(f, 1900)) * slow([2, 3, 7], .22) * .022 + ring(lambda f: f ** -.35 * high(f, 900) * low(f, 4200)) * slow([3, 5, 11], .4) * .006
for _ in range(230): wrap(y, drop(rng.uniform(320, 1300), rng.uniform(.02, .06)), rng.random() * LENGTH, .024 * rng.random() ** 2)
for _ in range(9): wrap(y, bird(), rng.random() * LENGTH, .030 * rng.uniform(.25, 1))
y = y / np.abs(y).max() * .30
# Half a second more on both ends: the player loops inside it, where the coding of the file has settled.
with tempfile.TemporaryDirectory() as tmp:
    save(pathlib.Path(tmp) / 'brook.wav', np.concatenate([y[-p:], y, y[:p]]))
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '56000', tmp + '/brook.wav', str(root / 'brook.m4a')], check=True)
js = root / 'game/sounds.js'; mark = '// --- playback ---\n'; rest = js.read_text().split(mark, 1)[1]
js.write_text('// Offsets are written by tools/build_sounds.py.\nconst CLIPS=' + json.dumps(at, separators=(',', ':')) + ';\nconst LOOP={length:%d,pad:%s};\n' % (LENGTH, PAD) + mark + rest)
# What can be measured without ears: peaks, loudness, brightness, clicks at the ends and at the seam. How it sounds
# has to be judged by somebody who can hear it.
def bright(y): s = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / R); return (s * f).sum() / s.sum()
for name, x in clips: print('%-8s peak %.2f rms %.3f centre %5.0f Hz ends %.4f %.4f' % (name, np.abs(x).max(), np.sqrt((x ** 2).mean()), bright(x), abs(x[0]), abs(x[-1])))
print('brook    peak %.2f rms %.3f centre %5.0f Hz seam %.4f, a typical step is %.4f' % (np.abs(y).max(), np.sqrt((y ** 2).mean()), bright(y), abs(y[0] - y[-1]), np.abs(np.diff(y)).mean()))
if len(sys.argv) > 1:
    reel = np.concatenate([y, y])[:int(14 * R)] * .9; d = dict(clips)
    for i in range(9): put(reel, d['hop'], 1 + i); put(reel, d['tap%d' % (i % 5)], 1.9 + i)
    put(reel, d['item'], 4.93); put(reel, d['splash0'], 10.9); put(reel, d['won'], 12.2); save(sys.argv[1], np.clip(reel, -.98, .98))
