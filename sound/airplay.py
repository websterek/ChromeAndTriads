"""Original New Kowloon-7 broadcast masters. Run python3 sound/airplay.py."""
from score import SR, TAU, clock, env, export, filt, hz, fftconvolve, machine, np, signature

# name, tempo, arrangement, eight-bar changes (root and quality), two lead phrases
songs = [
 ('afterburn',116,'wave','33m 29M 36M 31s 33m 29M 38m 40d',
  [76,72,69,67,69,72,71,67],[81,79,76,74,72,71,69,71]),
 ('paper-moon',94,'glass','35m 35m 31m 30h 36M 35m 36M 30d',
  [78,74,73,71,69,66,69,73],[83,81,78,74,76,73,71,70]),
 ('steam-tables',100,'hop','38m 38m 34M 39h 31m 38m 39M 33d',
  [69,72,76,74,71,69,67,64],[76,79,83,81,76,74,72,70]),
 ('rent-due',108,'hop','33m 33m 34M 31m 33m 29M 34h 28d',
  [65,69,72,70,69,67,64,60],[77,76,72,69,67,65,64,62]),
 ('slag-line',136,'forge','29m 29m 29m 30M 29m 36s 32M 30M',
  [53,60,65,60,56,53,54,60],[65,68,72,77,75,72,68,66]),
 ('red-shift',128,'forge','33m 33m 36M 31s 33m 33m 29M 40d',
  [57,64,60,64,69,67,64,62],[76,72,69,76,79,76,72,68]),
 ('overpass',172,'break','34m 30M 37M 32s 34m 30M 39m 32s',
  [77,73,72,70,68,65,68,72],[82,80,77,75,73,72,70,68]),
 ('fast-mail',164,'break','36m 32M 39M 34s 29m 32M 31m 31d',
  [72,67,63,65,67,70,74,75],[79,77,75,74,72,70,67,71]),
 ('floating-market',96,'dub','31m 31m 32M 30h 36m 31m 39M 38d',
  [67,70,74,77,74,70,67,66],[79,77,74,72,70,67,65,62]),
 ('low-tide',104,'dub','28m 28m 29M 31m 33m 28m 29h 35d',
  [71,67,64,62,64,67,69,71],[76,79,78,74,72,71,69,63])]
voicing={'m':[0,3,7,10,14],'M':[0,4,7,11,14],'s':[0,5,7,10,14],
         'd':[0,4,7,10,14],'h':[0,3,6,10,13]}

def render(index):
    name,bpm,style,changes,theme,reply=songs[index]
    print(name,flush=True)
    rng=np.random.default_rng(9001+index)
    step=15/bpm
    phrase_root=int(changes[:2])
    length=round(512*step*SR)
    bed,send,beat=[np.zeros((length,2),np.float32) for i in range(3)]
    chase=np.zeros((round(length/8),2),np.float32)
    def put(bus,k,x,g,pan=0):
        i=round(k*step*SR)%len(bus)
        y=x[:,None]*g*np.sqrt([1-pan,1+pan])
        n=min(len(bus)-i,len(y))
        bus[i:i+n]+=y[:n]
        if n<len(y):bus[:len(y)-n]+=y[n:]
    def synth(note,dur,kind):
        t=clock(dur)
        p=TAU*hz(note)*t
        if kind=='sub':
            return machine(note,dur,'bass')
        if kind=='keys':
            return (np.sin(p+(1.45*np.exp(-8*t)+.16)*np.sin(2.003*p))+
                    .31*np.sin(p*.998)+.14*np.sin(3.992*p)*np.exp(-7*t))*env(t,.004,.62,.12)
        if kind=='organ':
            return (np.sin(p)+.65*np.sin(p*2)+.32*np.sin(p*3)+.21*np.sin(p*6))*env(t,.005,.19,.076)
        if kind=='bell':
            return sum(np.sin(p*r)*g*np.exp(-d*t) for r,g,d in
                [(1,1,1.3),(2.01,.32,2),(3.96,.21,4),(5.41,.2,6)])*env(t,.002,2,.19)
        if kind=='acid':
            y=sum(np.sin(p*i)/i for i in range(1,11))
            return np.tanh(2*y)*env(t,.002,.107,.04)
        if kind=='pad':
            u=p*1.003+.34*np.sin(t*TAU*.55+note)
            return (np.sin(p)+.65*np.sin(u)+.29*np.sin(p*1.995)+.16*np.sin(u*3))*env(t,.21,3,.54)
        v=p+.25*np.sin(t*TAU*5)*np.minimum(1,t*3)+.51*np.exp(-35*t)
        bright=style in ['wave','break']
        y=np.sin(v)+.37*np.sin(v*2)+.18*np.sin(v*3)
        if bright:y+=.6*np.sin(p*1.005)+.39*np.sin(p*.996)
        else:y+=.11*filt(rng.normal(size=len(t)),[750,4600],'bandpass')
        return y*env(t,.021 if bright else .042,dur,.1)
    def drum(bus,k,kind,g,pan=0):
        t=clock(.6 if kind!='hat' else .115)
        noise=rng.normal(size=len(t))
        if kind=='kick':
            y=np.sin(TAU*((49 if style=='forge' else 53)*t+1.57*(1-np.exp(-70*t))))
            y=np.tanh(2*y+.18*noise*np.exp(-170*t))*env(t,.0007,.158 if style=='forge' else .113)
        elif kind=='snare':
            y=filt(noise,[950,10000],'bandpass')*.58*env(t,.0008,.088)
            y+=np.sin(TAU*(185*t+.51*(1-np.exp(-80*t))))*.71*env(t,.001,.052)
        elif kind=='stick':
            y=(np.sin(TAU*714*t)+.59*np.sin(TAU*495*t)+.6*noise)*env(t,.0003,.023)
        elif kind=='tom':
            y=np.sin(TAU*(96*t+.85*(1-np.exp(-50*t))))*env(t,.001,.123)
        else:y=filt(noise,7250,'highpass',3)*env(t,.0006,.026 if kind=='hat' else .106)*.27
        put(bus,k,y,g*rng.uniform(.91,1.07),pan)
    swing={'hop':.24,'dub':.14,'break':.07}.get(style,.025)
    for b in range(32):
        pos=b*16
        code=changes.split()[b%8]
        root=int(code[:2])
        chord=[root+v+12 for v in voicing[code[2]]]
        while chord[0]<46:chord=[n+12 for n in chord]
        busy=8<=b<16 or 22<=b<30
        drop=16<=b<20
        def at(k):return pos+k+(swing if k%2 else 0)
        kicks,snares,bass={
          'hop':([0,7,10] if b%2==0 else [0,3,6,10,14],[4,12],[(0,0,5),(7,7,2),(10,0,4)]),
          'dub':([8] if b%2==0 else [3,8,14],[8],[(0,0,3),(3,7,4),(8,12,2),(11,7,4)]),
          'wave':([0,4,8,12],[4,12],[(i,12 if i%6==2 else 0,1.85) for i in range(0,16,2)]),
          'forge':([0,4,8,12],[4,12],[(i,7 if i==10 else 0,1.86) for i in [2,6,10,14]]),
          'glass':([0,10],[4,12],[(0,0,9),(10,7,5)]),
          'break':([0,7,10] if b%2==0 else [0,2,7,11,14],[4,12],[(0,0,6),(7,0,3),(10,7,3),(14,12,2)])}[style]
        if not drop:
            for k in kicks:drum(beat,at(k),'kick',.69)
            for k in snares:
                drum(beat,at(k)+.067,'stick' if style in ['dub','glass'] else 'snare',.59)
                if style in ['hop','wave','forge']:drum(beat,at(k)+.17,'snare',.24,-.39)
            for k,offset,d in bass:
                put(bed,at(k),synth((root-12 if root>=36 else root)+offset,d*step,'sub'),.57)
            if style=='break':
                for k in [3,6,9,13,15]:drum(beat,at(k),'snare',.13+.06*(k==6),.24)
            if b%8==7:
                for k in [13,14,15]:drum(beat,at(k),'tom',.4,.33*(k-14))
        for k in range(0,16,1 if busy and style in ['hop','break'] else 2):
            drum(beat,at(k),'open' if k%4==2 and (busy or style=='forge') else 'hat',
                 .45 if k%4==2 else .21,.31*(-1)**(k//2))
        if b<4:
            for k in [2,5,10,11,14]:drum(chase,at(k),'tom' if k%2==0 else 'stick',.44,.38*np.sin(k))
            for k in range(1,16,2):drum(chase,at(k),'hat',.52,-.4)
            if b==3:
                for k in [12,14,15]:drum(chase,at(k),'snare',.41)
        if style in ['glass','wave','break'] or drop or busy:
            for j,n in enumerate(chord[1:]):
                put(bed,pos,machine(n,step*16+.66,'strings',(-1)**j),.067,.49*(-1)**j)
        if bar_theme := b%16 in (8,9):
            for k,n,d in signature[b%2]:
                lead=phrase_root+(36 if phrase_root<32 else 24)+n
                for side in (-1,1):
                    put(send,at(k),machine(lead,step*d+.15,'brass',side),.168,side*.54)
        if b%4==0:
            drum(beat,pos,'tom',.76)
        if style in ['hop','dub']:
            for k in ([2,6,10,14] if style=='dub' else [0,7,13] if b%2 else [0,6,10]):
                for j,n in enumerate(chord[1:]):
                    put(send,at(k)+j*.041,synth(n,.21 if style=='dub' else .76,'organ' if style=='dub' else 'keys'),
                        .071 if k<9 else .048,.32*(-1)**j)
        if style in ['forge','wave','glass']:
            seq=[0,2,3,1,2,4,3,2] if index%2 else [1,2,4,2,3,0,3,2]
            for j,i in enumerate(seq):
                if style=='forge' and j in [1,4,6] and not busy:continue
                k=j*2+(1 if style=='forge' and j%2 else 0)
                put(send,at(k),synth(chord[i]+(12 if style=='glass' else 0),.48,
                    'acid' if style=='forge' else 'bell' if style=='glass' else 'keys'),.118,.45*(-1)**j)
        if b>=4 and b<30 and not bar_theme and (busy or b%4<2 or drop):
            motif=reply if b%8>=4 or drop else theme
            positions=([0,3,7,10,14] if index%2 else [2,6,8,11,14]) if b%2==0 else [1,5,10]
            for j,k in enumerate(positions):
                n=motif[j+(5 if b%2 else 0)]
                duration=(positions[j+1]-k if j+1<len(positions) else 16-k)*step
                kind='bell' if style=='glass' or drop else 'acid' if style=='forge' else 'lead'
                lead=machine(n,duration+.13,'brass',1) if busy and style!='forge' else synth(n,duration+.13,kind)
                put(send,at(k),lead,.144 if style!='forge' else .12,-.09)
        if b%8==7:
            t=clock(8*step)
            put(send,pos+8,filt(rng.normal(size=len(t)),[950,6000],'bandpass')*(t/t[-1])**3,.135,-.4)
    for j in range(1,5):
        bed+=np.roll(send[:,::(-1)**j],round(step*3*SR*j),axis=0)*(.58 if style=='dub' else .35)**j
    bed+=send
    for ch in range(2):
        t=clock(2)
        ir=filt(rng.normal(size=len(t)),[285,5900],'bandpass')*env(t,.031,.34)
        wet=fftconvolve((send[:,ch]+.17*beat[:,ch]),(ir/np.linalg.norm(ir)).astype('f'))
        wet[:len(ir)-1]+=wet[length:]
        bed[:,ch]+=wet[:length]*.32
    if style in ['wave','forge','break']:
        bed*=1-.31*np.exp(-(np.arange(length)[:,None]%(4*step*SR))/SR*17)
    export(name,bed+.87*beat,.155,'128k')
    export(name+'-pursuit',chase,.12,'96k')

if __name__=='__main__':
    for i in range(len(songs)):render(i)
