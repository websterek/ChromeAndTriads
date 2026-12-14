"""Rebuild the original Kairo radio masters with NumPy, SciPy and FFmpeg.
Run python3 sound/score.py from the project root. No samples or downloads.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = Path(__file__).parent
SR = 44100
TAU = np.pi * 2
def clock(length):
    return np.arange(round(length * SR)) / SR

def filt(x, freq, kind='lowpass', order=2):
    return sosfilt(butter(order, freq, fs=SR, btype=kind, output='sos'), x, axis=0)

def hz(n):
    return 440 * 2**((n-69)/12)

def env(t, rise, decay, release=.04):
    return (1-np.exp(-t/rise))*np.exp(-t/decay)*np.minimum(1,(t[-1]-t)/release)

def export(name, data, rms, bitrate):
    x = filt(data, 26, 'highpass')
    x = x*rms/np.sqrt(np.mean(x*x))
    x = .89*np.tanh(1.25*x)
    # Leave room for MP3 reconstruction peaks on sharp percussion.
    x *= min(1, .74/np.max(np.abs(x)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),
                    '-ac','2','-i','-','-codec:a','libmp3lame','-b:a',bitrate,
                    str(ROOT/(name+'.mp3'))], input=x.astype('<f4').tobytes(), check=True)

# Vex's two-bar call: a long tonic, two closely spaced notes above a
# tritone, and a minor answer. The pauses are part of the theme.
signature = [
    [(0,0,4.6),(6,6,1.35),(8,7,3.8),(13,3,2.4)],
    [(0,12,4.6),(6,13,1.35),(8,10,3.6),(12,7,1.35),(14,0,1.85)],
]

def machine(note,duration,voice,side=0):
    t=clock(duration)
    phase=TAU*hz(note)*t
    drift=.0032*side
    if voice=='bass':
        drive=np.exp(-t*3)
        wave=np.sin(phase)+(.6+.31*drive)*np.sin(2*phase)+.29*np.sin(phase*3.007)
        wave+=.16*drive*np.sin(phase*5+1.9*np.sin(phase*2))
        return filt(np.tanh(wave*1.6),820)*env(t,.008,duration*1.5,.075)
    if voice=='strings':
        bend=.15*np.sin(TAU*(.28+side*.025)*t)
        phase=phase*(1+drift)+bend
        wave=sum(np.sin(phase*k)/k**1.25 for k in range(1,8))
        return filt(wave,1450)*env(t,.145,5.6,.38)
    phase=phase*(1+drift)+.24*np.sin(TAU*4.8*t)*np.minimum(.9,t*1.7)
    pressure=1.1*(1-np.exp(-6*t))+.55*np.exp(-25*t)
    wave=np.sin(phase+pressure*np.sin(phase*2.003))+.46*np.sin(phase*2)+.18*np.sin(phase*3.012)
    return filt(np.tanh(wave*.93),2350)*env(t,.032,duration*1.5,.11)

# Pitches are MIDI numbers. Each line is a bass root and four independently
# voiced upper notes. Keep common tones through the turnaround.
night = [
 (38,53,57,60,64), (38,53,57,60,65), (34,53,57,62,65), (34,53,57,60,65),
 (41,53,57,60,67), (36,52,55,60,62), (31,50,53,57,58), (33,52,55,58,61),
 (38,53,57,60,65), (36,52,55,60,64), (34,50,53,57,60), (34,50,53,57,62),
 (31,50,53,58,65), (41,53,57,60,67), (36,52,55,60,62), (33,52,55,58,61)]
glass = [
 (37,52,56,59,63), (32,51,54,59,63), (33,52,56,59,61), (33,52,56,59,64),
 (30,49,52,56,57), (35,51,54,57,61), (40,51,56,59,66), (32,51,54,60,64),
 (37,52,56,59,63), (35,51,54,59,61), (33,52,56,59,64), (32,51,54,59,63),
 (30,49,52,56,57), (33,52,56,59,63), (32,51,54,59,63), (32,51,54,60,63)]
# Call and response, with negative space for the tails and radio dialogue.
night_theme = [
 [(0,69,4),(6,72,2),(9,76,5)], [(2,77,2),(5,76,2),(8,72,4),(14,69,2)],
 [(1,65,6),(10,62,4)], [(6,69,3),(10,72,2),(13,74,3)],
 [(0,79,6),(8,77,3),(12,76,2)], [(1,72,5),(11,67,3)],
 [(0,70,4),(6,69,2),(10,65,4)], [(2,64,5),(12,61,3)]]
glass_theme = [
 [(2,71,3),(6,75,2),(10,76,5)], [(4,75,2),(7,71,3),(12,68,2)],
 [(0,64,5),(8,66,2),(11,68,4)], [],
 [(3,69,3),(7,73,3),(11,76,5)], [(3,75,3),(9,73,3)],
 [(0,71,4),(7,68,4)], [(2,66,3),(9,63,2),(12,60,3)]]

def record(fast):
    rng = np.random.default_rng(1284 if fast else 847)
    step = 15/(108 if fast else 92)
    length = round(SR*step*16*32)
    music, drums, bass, echoes = [np.zeros((length,2),np.float32) for _ in range(4)]
    def put(bus, pulse, x, gain, pan=0):
        i = round(pulse*step*SR)%len(bus)
        y = x[:,None]*gain*np.sqrt([1-pan,1+pan])
        n = min(len(x),len(bus)-i)
        bus[i:i+n] += y[:n]
        if n<len(x): bus[:len(x)-n] += y[n:]
    def color(n, dur, voice, side):
        t = clock(dur)
        f = hz(n)
        phase = TAU*f*t
        if voice=='pad':
            u=phase*(1+.0028*side)+.38*np.sin(t*TAU*(.32+.06*side)+n)
            wave=sum(np.sin(k*u+rng.uniform(0,TAU))/(k**1.45) for k in range(1,8))
            return wave*env(t,.32,4,.85)
        if voice=='keys':
            tine=2.1*np.exp(-t*9)+.23*np.exp(-t*2)
            return (np.sin(phase+tine*np.sin(phase*2.004))+.31*np.sin(phase*1.003)
                    +.11*np.sin(phase*4.006)*np.exp(-t*7))*env(t,.003,.68,.18)
        if voice=='bass':
            return machine(n,dur,'bass')
        u=phase+.26*np.sin(TAU*4.7*t)*np.minimum(t*2,1)+.72*np.exp(-t*22)
        wave=np.sin(u)+.32*np.sin(u*2.001)+.2*np.sin(u*3.003)+.09*np.sin(u*4.006)
        if fast:
            wave+=.45*np.sin(phase*1.004)+.27*np.sin(phase*.997)
        else:
            wave+=.075*filt(rng.normal(size=len(t)),[800,3200],'bandpass')
        return wave*env(t,.025 if fast else .045,dur*1.05,.14)
    def hit(bus, pulse, name, velocity=1, pan=0):
        t=clock({'kick':.48,'rim':.38,'hat':.13,'wash':1.9,'open':.46,'tom':.4}[name])
        z=rng.normal(size=len(t))
        if name=='kick':
            snap=filt(z,5300)*np.exp(-t*210)
            x=np.sin(TAU*(47*t+1.67*(1-np.exp(-t*61))))+.18*snap
            y=np.tanh(1.8*x)*env(t,.0006,.129)
        elif name=='rim':
            bursts=sum(np.exp(-np.abs(t-i)*165) for i in [.004,.016,.028])
            x=filt(z,[1100,9200],'bandpass')*(.22*bursts+.34*np.exp(-t*14))
            y=x+.56*np.sin(TAU*(181*t+.4*(1-np.exp(-t*69))))*env(t,.001,.049)
            y+=.15*np.sin(TAU*329*t)*env(t,.002,.081)
        elif name=='tom':
            y=np.sin(TAU*(86*t+.74*(1-np.exp(-t*54))))*env(t,.002,.1)
        else:
            y=filt(z,6800,'highpass',3)*env(t,.0005,t[-1]*.19)*.23
        put(bus,pulse,y,velocity*rng.uniform(.94,1.04),pan)
    def groove(b,bus,chase):
        pos=b*16
        swing=.095 if fast else .22
        if chase:
            for n in ([2,6,9,10,14] if fast else [3,6,10,14]):
                hit(bus,pos+n,'tom',.48 if n!=10 else .72,.32*np.sin(n))
            for n in range(1,16,2): hit(bus,pos+n+swing,'hat',.5,-.4)
            if b%4==3:
                for n in [12,14,15]: hit(bus,pos+n,'rim',.42)
            return
        drop=16<=b<20
        if not drop:
            ks=([0,4,8,12] if b%4!=3 else [0,4,8,11,14]) if fast else [[0,7,10],[0,6,9,14],[0,3,7,10],[0,6,10]][b%4]
            for k in ks: hit(bus,pos+k,'kick',.85)
            for n in [4,12]:
                hit(bus,pos+n+.055,'rim',.83)
                hit(bus,pos+n+.13,'rim',.34,-.32)
        if b%8==0: hit(bus,pos,'wash',.62,.45)
        for n in range(16):
            if drop and n%4!=2:continue
            if n%2 and (b<4 or rng.random()>.34):continue
            hit(bus,pos+n+(swing if n%2 else 0)+rng.uniform(-.026,.026),
                'open' if n==14 and b%2 else 'hat',.55 if n%4==2 else .26,.22*(-1)**n)
        if b%4==3 and not drop:
            for n in [13,15]: hit(bus,pos+n+swing,'rim',.34,-.22)
    for b in range(32):
        root,*chord=(night if fast else glass)[b%16]
        if b in [8,9,24,25]:
            root=38 if fast else 37
            chord=(50,53,57,62) if fast else (49,52,56,61)
        pos=b*16
        groove(b,drums,False)
        for j,n in enumerate(chord):
            pan=(j-1.5)*.24
            for side in [-1,1]:
                put(music,pos,machine(n,step*16+.72,'strings',side),.068 if fast else .079,pan+side*.51)
            for offset in ([0,10] if not fast and b%2==0 else [0]):
                key=color(n,step*11,'keys',0)
                put(music,pos+offset+j*.066,key,.042,pan)
        drop=16<=b<20
        notes=([(0,0,6),(9,12,4)] if drop else
               [(0,0,2.4),(3,12,1),(4,0,1.65),(6,7,1.6),(8,0,2.4),(11,12,1.3),(14,7,1.7)] if fast else
               [(0,0,5.9),(7.15,7,1.6),(10,0,3.8),(14.2,12,1.2)])
        for k,offset,d in notes:put(bass,pos+k,color(root-12+offset if root>=36 else root+offset,step*d,'bass',0),.61 if not offset else .31)
        if b in [8,9,24,25]:
            for k,n,d in signature[b%2]:
                for side in [-1,1]:
                    put(echoes,pos+k,machine(root+24+n,step*d+.13,'brass',side),.155,side*.54)
        if b>=20 and b%2==0:
            hit(drums,pos+8,'tom',.72)
        if fast and (b<16 or b>=20):
            for j,k in enumerate([2,5,8,10,13,15]):
                note=chord[[0,2,1,3,2,1][j]]+12
                put(echoes,pos+k,color(note,.4,'keys',0),.067 if b<8 else .047,.42*(-1)**j)
        if (4<=b<16 or 18<=b<30) and b not in [8,9,24,25]:
            phrase=(night_theme if fast else glass_theme)[b%8]
            for k,n,d in phrase:
                if b<8 and k>=10:continue
                put(echoes,pos+k,color(n,step*d+.13,'lead',0),.131,.075)
                if 22<=b<28:put(echoes,pos+k+.05,color(n-12,step*d,'lead',0),.07,-.24)
        if b%8==7:
            t=clock(step*9)
            noise=filt(rng.normal(size=len(t)),[750,5200],'bandpass')
            put(music,pos+7,noise*(t/t[-1])**3,.135,-.25)
    # Circular delays and a stereo diffuse tail carry over the loop boundary.
    for j in range(1,6):
        music+=np.roll(echoes[:,::(-1)**j],round(step*3*SR*j),axis=0)*(.48**j)
    music+=echoes
    for ch in range(2):
        t=clock(2.45)
        ir=filt(rng.normal(size=len(t)),[300,5900],'bandpass')*env(t,.045,.41,.35)
        wet=fftconvolve((music[:,ch]+.21*drums[:,ch]).astype(np.float32),(ir/np.linalg.norm(ir)).astype(np.float32))
        wet[:len(ir)-1]+=wet[length:]
        music[:,ch]+=wet[:length]*.32
    phase=np.arange(length)% (step*SR*4)/SR
    music*=1-(.26 if fast else .14)*np.exp(-phase[:,None]*12)
    name='night-drive' if fast else 'glass-signal'
    export(name,music+drums*.82+bass,.155,'160k')
    chase=np.zeros((round(length/8),2),np.float32)
    for b in range(4):groove(b,chase,True)
    export(name+'-pursuit',chase,.12,'96k')

if __name__=='__main__':
    record(True)
    record(False)
