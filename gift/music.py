"""Музыка и звуки ролика, целиком синтез: python3 music.py out.wav"""
import sys, wave
import numpy as np
SR, T = 48000, 23.0
rng = np.random.default_rng(3); out = np.zeros((int(SR*T), 2))

def add(t, x, g=1., pan=0.):
    i = int(t*SR); x = x[:max(0, len(out)-i)]
    out[i:i+len(x), 0] += x*g*(1-pan)**.5; out[i:i+len(x), 1] += x*g*(1+pan)**.5

def bell(m, d=2.6):
    f = 440*2**((m-69)/12); t = np.arange(int(SR*d))/SR
    return sum(a*np.sin(6.2832*f*k*t)*np.exp(-t*r) for k, a, r in [(1, 1, 2), (2, .35, 3.5), (3.01, .16, 6), (5.4, .06, 12)])*np.minimum(1, t*400)

def pad(ns, d):
    t = np.arange(int(SR*d))/SR; e = np.minimum(1, t/1.2)*np.minimum(1, (d-t)/1.4)
    return e*sum(np.sin(6.2832*440*2**((n-69)/12)*k*t+rng.random()*6) for n in ns for k in (1, 1.004, .997))/9

def pop(f):
    t = np.arange(int(SR*.12))/SR
    return np.sin(6.2832*(f*t+f*2*t*t))*np.exp(-t*38)

for t, f in [(.3, 520), (1.2, 560), (2.5, 760), (3.5, 540)]: add(t, pop(f), .35)
add(4.4, pop(900), .4)
CH = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 55, 64, 67], [55, 59, 62, 69]]
for k in range(5):                      # с открытия подарка (4.9 с) до рассыпания (18.5 с)
    c = CH[k % 4]; s = 4.9+k*3.4
    add(s, pad([n-12 for n in c]+c, 4.6), .34)
    for j in range(8):
        if k < 4: add(s+j*.425, bell(c[[0, 2, 1, 3, 2, 3, 1, 2][j]]+(24 if j % 4 == 3 else 12)), .13+.03*k, rng.uniform(-.5, .5))
for j in range(26): add(18.5+j*.07, bell(rng.choice([69, 72, 76, 79, 84, 88])+12, 1.4), .05*(1-j/30), rng.uniform(-.8, .8))
n = int(SR*2.2); t = np.arange(n)/SR; w = np.convolve(rng.standard_normal(n), np.ones(24)/24, 'same')
add(18.4, w*np.sin(np.pi*t/2.2)**2, .5)
for m in (57, 64, 69, 76): add(20.6, bell(m, 2.4), .16)
for d, g in [(.11, .25), (.23, .2), (.37, .14), (.53, .09)]:
    i = int(d*SR); out[i:] += out[:-i, ::-1].copy()*g
out *= np.minimum(1, (T-np.arange(len(out))/SR)/1.2)[:, None]; out *= .85/np.abs(out).max()
with wave.open(sys.argv[1], 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out*32767).astype('<i2').tobytes())
