"""The sound: dive.mp3, as SONG in cut.py splices it, with the game's own recordings (voice.js) and some made here, each on the frame it belongs to.
at('pin', 0.5) is half a second into the shot called pin, as its file in shots/ counts.
The effects are kept UNDER decibels below the music, wherever they would be louder than that; those put with solo() may come up to it."""
import os, subprocess
UNDER = 9 # dB. More is quieter
import numpy as np
from cut import EDL, END, FADES, K, SONG
from where import WORK
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR=44100;N=int(END*SR);mix=np.zeros((N+SR*4,2),np.float32);loud=np.zeros_like(mix);rng=np.random.default_rng(3)
def load(f,rate=1.0):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f,'-ac','1','-ar',str(int(SR/rate)),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32);return a
C={}
def s(n,r=1.0):
    k=(n,round(r,2))
    if k not in C:
        C[k]=load(f'{WORK}/sfx/{n}'+('.wav' if n=='SLAP' else '.mp3'),r)
    return C[k]
def put(t,a,g=1.0,pan=0.0):
    i=int(t*SR)
    if i<0 or i>=N: return
    a=a[:len(mix)-i];mix[i:i+len(a),0]+=a*g*min(1,1-pan);mix[i:i+len(a),1]+=a*g*min(1,1+pan)
def env(n,a=.005,d=None):
    t=np.arange(n)/SR;e=np.minimum(1,t/a);return e*np.exp(-t/(d or n/SR/4))
def tone(f0,f1,l,d=None,shape=np.sin):
    n=int(l*SR);f=np.geomspace(f0,f1,n);return (shape(2*np.pi*np.cumsum(f)/SR)*env(n,.004,d)).astype(np.float32)
def noise(l,lo,hi,d=None,a=.004):
    n=int(l*SR);x=rng.standard_normal(n);X=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/SR);X*=(f>lo)*(f<hi);x=np.fft.irfft(X,n);return (x/np.abs(x).max()*env(n,a,d)).astype(np.float32)
def blub(t,f=180,g=.5,pan=0): put(t,tone(f,f*2.6,.09,.04),g,pan);put(t+.02,tone(f*1.5,f*3.4,.06,.03),g*.4,pan)
def boom(t,g=1,r=.9): put(t,s('GUNS_boom',r),.9*g);put(t,tone(80,26,.7,.22),.9*g);put(t,noise(.5,60,500,.15),.35*g)
def splat(t,g=.5,pan=0): put(t,noise(.14,300,2600,.04),g,pan);put(t,tone(190,70,.1,.04),g*.8,pan)
T={n:(t,k) for n,t,k in EDL}
at=lambda n,l:T[n][0]+l-T[n][1]/30
def solo(t,a,g=1.0):
    i=int(t*SR);a=a[:len(loud)-i];loud[i:i+len(a)]+=(a*g)[:,None]
def mg(a,b,step,g,names=('GUNS_gun1','GUNS_gun2','GUNS_gun3'),r=1.0):
    q=a;i=0
    while q<b: put(q,s(names[i%3],r+.04*(i%2)),g*rng.uniform(.8,1),rng.uniform(-.3,.3));q+=step;i+=1
def cough(t,g=.5): put(t,noise(.09,400,3200,.022),g);put(t,tone(260,90,.06,.02),g*.6);put(t+.05,noise(.04,2500,7000,.01),g*.3) # a gun with a silencer
def hum(t,l,f,g): n=int(l*SR);q=np.arange(n)/SR;put(t,((np.sin(2*np.pi*f*q)+.6*np.sin(2*np.pi*2*f*q+np.sin(2*np.pi*7*q)))*(.8+.2*np.sin(2*np.pi*11*q))*np.minimum(1,np.minimum(q/.25,(l-q)/.1))).astype(np.float32),g)
def blades(t,l,g): n=int(l*SR);q=np.arange(n)/SR;put(t,(rng.standard_normal(n)*(np.maximum(0,np.sin(2*np.pi*13*q))**3)*np.minimum(1,(l-q)/.1)).astype(np.float32)*.5,g)
# the sea: nothing happens
put(0,noise(11.4,80,420,8,1.0),.05)
for i in range(40): blub(.2+rng.random()*10.6,110+rng.random()*330,.03+.05*rng.random(),rng.uniform(-.7,.7))
put(at('barbel',.8),tone(900,1500,.25,.12),.1);put(at('barbel',1.0),tone(1100,1700,.2,.1),.08) # the barbel feels something
put(at('barbel',2.7),tone(70,40,1.6,.8),.35);put(at('barbel',3.4),s('GUNS_ting',.7),.25);put(K(0)-.5,noise(.5,500,5000,.4,.45),.2)
# the hook
for i in range(11): put(at('jump',.58+i*.27),s(('GUNS_gun1','GUNS_gun2','GUNS_gun3')[i%3],1),.8)
for q in (1.15,2.25,3.5): splat(at('jump',q),.7)
mg(at('jump',.1),at('jump',4),.19,.2,r=.8);put(at('jump',1.35),tone(120,50,.14,.05),.6)
put(at('slice',.4),noise(.25,1800,8000,.08,.05),.4);put(at('slice',.52),s('GUNS_slice',.9),1.2);splat(at('slice',.6),.5)
q=at('frag',.5);put(q,s('GUNS_boom',1.5),1.1);put(q,noise(.06,2500,9000,.02),.8);put(q,tone(125,26,.3,.12),1.1);put(q+.05,noise(1.6,60,300,.8),.35)
put(at('pin',.42),tone(190,84,.16,.08),.8);put(at('pin',.42),noise(.16,600,2600,.05,.02),.5);put(at('pin',1.55),s('GUNS_smash',.9),1.1);splat(at('pin',1.56),.9);solo(at('pin',1.3),s('DAYUM'),1.25)
# what there is to play
mg(at('modern',.2),at('modern',1.55),.085,.6,r=1.12)
for i in range(1,5): q=at('crush',(17-2.6-(3.5+i*1.9))/9+.05);splat(q,.9);put(q,s('SLAP',.8),.7)
put(T['crush'][0],(tone(55,70,1.43,3,lambda x:np.sign(np.sin(x))*.5)),.18)
put(at('through',.1),tone(60,900,.32,.3),.35);put(at('through',.42),s('GUNS_through',1),1.2)
for q in (.46,1.05,1.75): splat(at('through',q),.8)
for q in (.45,1.25): boom(at('king',q),.9,.8);splat(at('king',q+.05),.9);put(at('king',q+.1),tone(95,48,.7,.3,lambda x:np.sign(np.sin(x))*(.6+.4*np.sin(x*.13))),.3)
put(T['gillface'][0],noise(1.4,1500,7000,2,.3),.05)
put(T['field'][0],noise(4.2,1200,6000,6,.3),.06);cough(at('field',3.0),1.0);put(at('field',3.0),tone(95,35,.25,.09),.5);splat(at('field',3.07),.8);put(at('field',3.45),s('SHOTGUN_reload',1.3),.4)
for i in range(7): put(at('lightsout',.25+i*.36),tone(85,60,.09,.03),.35+.05*i) # it runs
put(at('lightsout',1.55),tone(1900,1300,.03),.5);put(at('lightsout',1.55),s('GUNS_snap',1.1),.5);put(at('lightsout',2.7),s('SHOTGUN_one',.95),1.2);splat(at('lightsout',2.74),.8)
for k in range(32): put(at('terloo',.3+(k*7%16)*.02+(k//16)*.03),s('GUNS_through',.72+.03*(k%5)),.3,(k%16-8)/10) # the first volley
for k in range(32): put(at('terloo',1.75+(k*5%16)*.022),s('GUNS_through',.66+.03*(k%5)),.26,(k%16-8)/10) # the second
for i in range(26): put(at('terloo',.95+i*.07),tone(95,60,.07,.025),.25,rng.uniform(-.6,.6)) # feet, so to speak
for i in range(10): splat(at('terloo',2.75+i*.13),.5,rng.uniform(-.5,.5));put(at('terloo',2.75+i*.13),s('GUNS_slice',1.2),.25)
for i,f in enumerate((92,70,115,60)): put(T['zombies'][0]+.05+i*.3,tone(f,f*.7,.55,.3,lambda x:np.sign(np.sin(x))*(.6+.4*np.sin(x*.13))),.28,[-.5,.5,0,.2][i])
blades(T['copterout'][0],5.7,.22);mg(T['copterout'][0]+.1,K(25),.05,.35);mg(at('copterin',.4),K(27),.05,.4,r=.85)
for q in (.8,.95,1.27,1.38,1.63,1.75,1.8,1.85,2.6,2.75): put(at('copterin',q),s('GUNS_boom',1.3),.3) # the shot says when each of them falls
for q in (.33,.42,.53,.62,.67,.75,.8,1.05,1.4): splat(at('rain',q),.4,rng.uniform(-.5,.5));put(at('rain',q),s('GUNS_boom',1.35),.35)
for q in (.5,1.1,1.7,2.3): put(at('club',q),s('GUNS_gun1',1),.6);splat(at('club',q+.03),.5)
put(at('school',1.35),s('GUNS_ding',1.2),.5);put(T['school'][0]+.1,s('GUNS_pop',1),.3)
# what it does
for q in (.35,.95,1.5,2.05,2.55,3.0,3.45,3.9): put(at('shelled',q-.45),tone(1500,500,.45,.5),.12);boom(at('shelled',q),.9,.75);put(at('shelled',q+.1),s('GUNS_smash',.8),.5)
boom(at('c4',.55),1.3,.6);put(at('c4',.6),s('GUNS_smash',.7),.9);put(at('c4',.1),tone(1800,1800,.05),.3);put(at('c4',.35),tone(1800,1800,.05),.3)
put(at('hole',.1),noise(.5,300,3000,.5,.3),.35);boom(at('hole',.6),1.1,.85);put(at('hole',.63),s('GUNS_smash',1),.8);splat(at('hole',.66),.6)
n=int(1.4*SR);t=np.arange(n)/SR;put(T['sawn'][0],(np.sign(np.sin(2*np.pi*np.cumsum(105+25*np.sin(2*np.pi*3*t))/SR))*np.minimum(1,t/.05)*np.minimum(1,(1.4-t)/.05)*.5).astype(np.float32),.35);put(at('sawn',.5),s('GUNS_smash',.9),.7);splat(at('sawn',1.05),.9)
q=at('gorezoom',.55);put(q,s('GUNS_boom',1.5),1);put(q,tone(125,26,.3,.12),1);splat(q+.02,1);splat(q+.12,.7)
for i in range(9): boom(at('battle',.25+i*.45),.6,.75)
mg(T['battle'][0],K(46)-.1,.09,.3,r=.95);put(at('battle',2.2),s('GUNS_launch',.9),.5)
# the end
hum(T['ramp'][0],2.8,46,.12);put(T['ramp'][0],noise(2.8,200,2400,9,.3),.06)
for q,g in [(.5,.25),(1.3,.3),(2.1,.3)]: put(T['ramp'][0]+q,s('GUNS_boom',.6),g)
for i in range(18): put(T['ramp'][0]+.75+i*.115,tone(65,50,.07,.03),.12+.012*i) # a heart
put(K(48)-.9,noise(.9,300,6000,2,.85),.25);put(K(48)-.12,s('GUNS_smash',.7),1.0);put(K(48),s('GUNS_boom',.8),.8)
mg(K(48)+.15,K(51),.085,.35,r=.9)
for l in (1.0,1.9,2.7,3.5): boom(K(48)-.3+l,.75)
for l in (1.62,1.67,2.78,2.83,2.95,3.0): splat(K(48)-.3+l,.5)
mg(K(51)+.05,K(52),.06,.6,r=.95)
for i in range(8): splat(K(51)+.3+i*.15,.25)
for i in range(6): cough(at('ksmg',.14+i*.055),.7)
splat(at('ksmg',.46),.8)
put(at('kdouble',.25),s('SHOTGUN_two',1),1.2);splat(at('kdouble',.27),1)
put(at('kedge',.1),noise(.2,2500,9000,.06,.04),.5);put(at('kedge',.17),s('GUNS_slice',1),1.2);splat(at('kedge',.22),.6)
put(at('krocket',.08),s('GUNS_launch',1),.8);boom(at('krocket',.28),1,.9);splat(at('krocket',.3),.6)
put(at('kbetty',.42),s('GUNS_snap',.9),.8);put(at('kbetty',.45),tone(300,900,.2,.15),.3);boom(at('kbetty',.72),1,1.1);splat(at('kbetty',.74),.7)
mg(at('kmini',.07),K(70.5),.035,.5,r=1.1)
for q in (.5,.62,.77,.95,1.23,1.55): splat(at('kmini',q),.4)
l=1.35;n=int(l*SR);t=np.arange(n)/SR;put(T['ksaw'][0],(np.sign(np.sin(2*np.pi*np.cumsum(110+30*np.sin(2*np.pi*3*t))/SR))*np.minimum(1,t/.05)*np.minimum(1,(l-t)/.05)*.5).astype(np.float32),.35)
for q in (.2,.35,.5,.65,.8): splat(at('ksaw',q),.6)
hum(at('zap',.1),1.05,118,.25);splat(at('zap',1.12),1);put(at('zap',1.12),s('GUNS_pop',.6),1);solo(at('zap',1.16),s('GUNS_ding',1),1.2)
L=T['logo'][0];boom(L,1.0,.75);put(L+.05,s('GUNS_through',.6),.4)
for q,f in [(1.3,150),(1.5,200),(2.6,95)]: blub(L+q,f,.5)
# the song, in its pieces
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f'{GAME}/dive.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32).reshape(-1,2)
m=np.zeros((N,2),np.float32);X=int(.018*SR)
for (a,b),c in zip(SONG,[q for q,_ in SONG[1:]]+[END]):
    i,j,l=int(a*SR),int(b*SR),int((c-a)*SR);lead=min(X,i);p=raw[max(0,j-lead):j+l];w=np.ones(len(p),np.float32)
    if lead: w[:lead]=np.linspace(0,1,lead)
    if c<END: w[-X:]=np.linspace(1,0,X)
    p=(p*w[:,None])[:N-(i-lead)];m[i-lead:i-lead+len(p)]+=p
def level(x,l=.35): # how loud it is round each moment
    k=int(SR*.05);p=(x**2).mean(1);p=np.add.reduceat(p,np.arange(0,len(p),k))/k;w=max(1,int(l/.05));return np.sqrt(np.convolve(p,np.ones(w)/w,'same')+1e-9),k
def held(x,under):
    f,k=level(x[:N],.15);u,_=level(m,1.2);u=np.maximum(u,.03);g=np.minimum(1,u*10**(-under/20)/f);g=np.minimum(g,np.minimum(np.roll(g,1),np.roll(g,-1)));g=np.convolve(np.pad(g,1,'edge'),[.25,.5,.25],'valid')
    return x[:N]*np.interp(np.arange(N),np.arange(len(g))*k+k/2,g)[:,None].astype(np.float32)
fx=held(mix*.62,UNDER)+held(loud*.62,0);out=(m*.95+fx)*1.3
for q,d,u in FADES: out*=np.interp(np.arange(N)/SR,[q-d,q-.02,q+.08,q+u],[1,.0,.0,1])[:,None]
out*=np.interp(np.arange(N)/SR,[0,.3,END-.5,END],[0,1,1,0])[:,None]
out=np.tanh(out*.95)*.96
q=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in ((0,11.4),(11.4,54),(54,57),(57,75),(75,93),(97,111)): i,j=int(a*SR),int(b*SR);print(f'{a:5.1f} to {b:5.1f} s: effects {q(fx[i:j])-q(m[i:j]):5.1f} dB against the music')
print('peak',np.abs(out).max(),'clipped share',(np.abs(out)>.95).mean())
(out*32767).astype('<i2').tofile(f'{WORK}/mix.raw');subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','2','-i',f'{WORK}/mix.raw',f'{WORK}/mix.wav'])
