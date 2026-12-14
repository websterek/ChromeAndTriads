"""Render the original Chrome & Triads title suite. Run python3 sound/theme.py."""
from score import SR, TAU, clock, env, export, filt, fftconvolve, machine, np, signature

BPM = 96
STEP = 15 / BPM
rng = np.random.default_rng(39)
music, rhythm, space = (np.zeros((round(512 * STEP * SR), 2), np.float32) for _ in range(3))
chase = np.zeros((round(64 * STEP * SR), 2), np.float32)

# E pedal, C major, the Phrygian F, and a B dominant before returning home.
palette = [
    (28, (40, 52, 55, 59, 66)),
    (24, (43, 48, 52, 55, 59)),
    (29, (41, 48, 53, 57, 59)),
    (23, (42, 51, 57, 59, 60)),
]

def put(bus, pulse, source, gain, pan=0):
    start = round(pulse * STEP * SR) % len(bus)
    stereo = source[:, None] * gain * np.sqrt([1 - pan, 1 + pan])
    n = min(len(source), len(bus)-start)
    bus[start:start+n] += stereo[:n]
    if n < len(source):
        bus[:len(source)-n] += stereo[n:]

def percussion(bus, pulse, instrument, gain, pan=0):
    t = clock({'impact': .82, 'kick': .48, 'iron': .37, 'shards': .12}[instrument])
    noise = rng.normal(size=len(t))
    if instrument in ('impact', 'kick'):
        base = 41 if instrument == 'impact' else 53
        tone = np.sin(TAU*(base*t + 1.53*(1-np.exp(-58*t))))
        y = np.tanh(tone*1.9+.3*noise*np.exp(-128*t))*env(t,.001,.21 if base==41 else .125)
    elif instrument == 'iron':
        pulse_shape = sum(np.sin(TAU*f*t)*a for f,a in [(186,.53),(293,.27),(421,.14)])
        y = pulse_shape*env(t,.001,.12)+.52*filt(noise,[700,4900],'bandpass')*env(t,.004,.069)
    else:
        y = filt(noise,[3650,10400],'bandpass')*env(t,.001,.026)
    put(bus,pulse,y,gain,pan)

for bar in range(32):
    pos = bar*16
    section = bar//8
    arc = bar%8
    theme = arc in (0,1)
    root,chord = palette[0 if theme else (arc//2)]
    for i,n in enumerate(chord):
        for side in (-1,1):
            put(music,pos,machine(n,STEP*16+.62,'strings',side),
                (.085 if section in (1,3) else .061) * (.8 if i<2 else 1),side*(.4+i*.1))
    hits = [(0,13),(14,1.9)] if section==2 else [(0,3.8),(5,2.4),(8,3.6),(13,2.6)]
    for k,d in hits:
        put(music,pos+k,machine(root,STEP*d,'bass'),.63)
    if theme:
        for k,n,d in signature[arc]:
            for side in (-1,1):
                put(space,pos+k,machine(64+n,STEP*d+.19,'brass',side),.25 if section!=2 else .18,.53*side)
            if section in (1,3):
                put(space,pos+k+.05,machine(52+n,STEP*d+.14,'brass'),.16)
    elif arc in (3,5,7):
        phrase = [(2,67,3),(7,69,2),(10,71,5)] if arc==3 else (
            [(0,72,5),(6,71,2),(10,69,3)] if arc==5 else [(1,66,8),(10,65,3),(14,63,1.8)])
        for k,n,d in phrase:
            put(space,pos+k,machine(n,STEP*d+.13,'brass',1),.18,.24)
    if section in (1,3):
        for k in (3,6,9,11,14,15):
            n = chord[(k//2)%len(chord)]+12
            put(space,pos+k,machine(n,.21,'strings',-1),.13,.53*(-1)**k)
    elif section==2:
        for k in (4,11):
            put(space,pos+k,machine(chord[-1]+12,.8,'brass',1),.083,.45)
    if arc==0:
        percussion(rhythm,pos,'impact',.89)
    if section!=2 or arc>=6:
        for k in ((0,6,8,11,14) if section in (1,3) else (0,8,14)):
            percussion(rhythm,pos+k,'kick',.66 if section in (1,3) else .51)
        for k in (4,12):
            percussion(rhythm,pos+k,'iron',.59,.18*(-1)**(bar+k//4))
        for k in range(2,16,2):
            percussion(rhythm,pos+k,'shards',.14,.47 if k%4 else -.36)
    if arc in (6,7):
        t=clock(8*STEP)
        put(space,pos+8,filt(rng.normal(size=len(t)),[380,4100],'bandpass')*(t/t[-1])**3,.135,-.3)
    if bar<4:
        for k in (3,6,10,14):
            percussion(chase,pos+k,'iron',.6,.4*(-1)**k)
        if bar%2==0:
            percussion(chase,pos+8,'impact',.75)
        for k in (2,7,9,13,15):
            percussion(chase,pos+k,'shards',.22,.48*(-1)**(k//2))

music+=space
for repeat in range(1,5):
    music+=np.roll(space[:,::(-1)**repeat],round(STEP*3*SR*repeat),axis=0)*(.38**repeat)
for ch in range(2):
    t=clock(2.6)
    ir=filt(rng.normal(size=len(t)),[260,4800],'bandpass')*env(t,.045,.53,.27)
    wet=fftconvolve(space[:,ch],(ir/np.linalg.norm(ir)).astype('f'))
    wet[:len(ir)-1]+=wet[len(music):]
    music[:,ch]+=wet[:len(music)]*.31

export('ghost-drive-theme',music+rhythm*.88,.151,'144k')
export('ghost-drive-theme-pursuit',chase,.106,'96k')
