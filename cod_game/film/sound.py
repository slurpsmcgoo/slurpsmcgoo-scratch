"""The sound: dive.mp3, with the game's own recordings (voice.js) and some made here, each on the frame it belongs to.
at('pin', 0.5) is half a second into the shot called pin, as its file in shots/ counts."""
import os, subprocess, sys
import numpy as np
from cut import EDL, END
WORK = os.environ.get('COD_FILM_WORK', '/tmp/cod-film')
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR=44100;N=int(END*SR);mix=np.zeros((N+SR*4,2),np.float32);rng=np.random.default_rng(3)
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
# the sea
bed=noise(9,80,420,6,1.0);put(0,bed,.05)
for i in range(44): blub(.2+rng.random()*7.6,110+rng.random()*330,.05+.09*rng.random(),rng.uniform(-.7,.7))
blub(.9,95,.6);blub(1.25,120,.45)
for i in range(5): blub(3.35+i*.13,150+i*45,.45)
for i,f in enumerate([220,262,330,294,392]): put(4.55+i*.22,tone(f,f*1.5,.16,.06),.3,[-.5,.5,-.8,.8,0][i]);blub(4.6+i*.22,f*.7,.25)
put(6.95,tone(70,34,1.1,.5),.8);put(7.0,s('GUNS_boom',.55),.28)
put(7.35,noise(.45,500,4000,.12,.1),.25)
# the craft
n=int(3.24*SR);t=np.arange(n)/SR;eng=(np.sin(2*np.pi*46*t)+.6*np.sin(2*np.pi*92*t+np.sin(2*np.pi*7*t)))*(.8+.2*np.sin(2*np.pi*11*t))*np.minimum(1,t/.25);put(8.2,eng.astype(np.float32),.1);put(8.2,noise(3.24,200,2400,9,.3),.06)
for q,g in [(8.9,.16),(9.7,.22),(10.5,.3),(11.0,.25)]: put(q,s('GUNS_boom',.6),g)
put(11.30,s('GUNS_smash',.7),1.0);put(11.42,s('GUNS_boom',.8),.8)
def mg(a,b,step,g,names=('GUNS_gun1','GUNS_gun2','GUNS_gun3'),r=1.0):
    q=a;i=0
    while q<b: put(q,s(names[i%3],r+.04*(i%2)),g*rng.uniform(.8,1),rng.uniform(-.3,.3));q+=step;i+=1
mg(11.55,14.2,.085,.3,r=.9)
for l in (.85,1.45,2.1,2.7): boom(at('ramp',3.24+l),.75)
for i in range(14): splat(at('ramp',3.24+.55+i*.2),.28,rng.uniform(-.6,.6))
mg(14.3,15.68,.06,.62,r=.95)
for i in range(8): splat(14.5+i*.14,.2)
put(15.73,noise(1.4,150,1800,2,.2),.16);put(15.8,s('GUNS_boom',.55),.3);put(16.5,s('GUNS_boom',.6),.3)
mg(at('modern',.2),at('modern',1.55),.085,.6,r=1.12)
put(T['gillface'][0],noise(1.4,1500,7000,2,.3),.05)
put(at('scope',.55),s('GUNS_through',.85),1.1);put(at('scope',.55),tone(110,30,.4,.15),.8);splat(at('scope',.62),.6)
put(T['lightsout'][0]+.02,tone(1900,1300,.03),.2)
put(at('lightsout',1.08),s('SHOTGUN_one',.95),1.1);splat(at('lightsout',1.12),.6)
put(at('pin',.5),s('GUNS_launch',1.0),.9);put(at('pin',.5),tone(900,120,.35,.15),.4);put(at('pin',.52),tone(60,40,1.0,.6),.4)
put(at('pin',1.55),s('GUNS_smash',.9),1.1);splat(at('pin',1.56),.9);put(at('pin',1.95),s('DAYUM'),1.25)
put(at('slice',.4),noise(.25,1800,8000,.08,.05),.4);put(at('slice',.52),s('GUNS_slice',.9),1.2);splat(at('slice',.6),.5)
for i in range(1,5): splat(at('crush',(17-2.6-(3.5+i*1.9))/9+.05),.9);put(at('crush',(17-2.6-(3.5+i*1.9))/9+.05),s('SLAP',.8),.7)
put(T['crush'][0],(tone(55,70,1.43,3,lambda x:np.sign(np.sin(x))*.5)),.18)
q=at('collapse',1.3);put(T['collapse'][0],tone(118,80,.55,.4,lambda x:np.sign(np.sin(x))*.4),.16);boom(q,1.0,.7);boom(q+.35,.8,.6);boom(q+.7,.7,.55);put(q,noise(2.0,50,900,.8,.05),.55)
for i in range(16): put(T['dress'][0]+i*.357143,s('GUNS_pop',1+.03*i),.42);
put(T['dress'][0]+5.2,s('GUNS_ting',1.0),.5)
put(T['many'][0],noise(2.6,300,6000,9,2.2),.22);put(T['many'][0],tone(110,440,2.6,9),.1)
for i in range(5): put(at('king',.15+i*.22),s('GUNS_launch',1.1),.6);splat(at('king',.2+i*.22),.6)
for i,f in enumerate((92,70,115,60)): put(T['zombies'][0]+.05+i*.3,tone(f,f*.7,.55,.3,lambda x:np.sign(np.sin(x))*(.6+.4*np.sin(x*.13))),.28,[-.5,.5,0,.2][i])
for i in range(1,9): put(at('terloo',.45+((i*7)%5)*.035/.45*1.0),s('GUNS_through',.75+.03*i),.55,(i-4.5)/6)
n=int(1.43*SR);t=np.arange(n)/SR;put(T['rally'][0],(np.sign(np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.7,.75,1.43],[95,190,120,210]))/SR))*.5).astype(np.float32),.16);put(T['rally'][0]+.1,noise(1.2,400,3000,2,.1),.15)
for q in (.2,.62,1.05,1.5,1.95,2.4): boom(T['salvo'][0]+q,.85,.72)
q=at('frag',.5);put(q,s('GUNS_boom',1.5),1.1);put(q,noise(.06,2500,9000,.02),.8);put(q,tone(125,26,.3,.12),1.1);put(q+.1,tone(3900,3860,1.6,.9),.03);put(q+.05,noise(1.6,60,300,.8),.35)
n=int(.7*SR);t=np.arange(n)/SR;put(T['copter'][0],(rng.standard_normal(n)*(np.maximum(0,np.sin(2*np.pi*13*t))**3)).astype(np.float32)*.5,.22);mg(T['copter'][0]+.1,T['copter'][0]+.68,.05,.25)
put(at('zap',.85),s('GUNS_ding',1),1.1);splat(at('zap',.87),.5)
L=T['logo'][0];boom(L,1.2,.75);put(L+.05,s('GUNS_through',.6),.4)
for i,(q,f) in enumerate([(55.15,150),(55.3,200),(56.55,95)]): blub(q,f,.7)
m=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f'{GAME}/dive.mp3','-ac','2','-ar',str(SR),'-t',str(END),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32).reshape(-1,2)
g=np.ones(len(m),np.float32);tt=np.arange(len(m))/SR;g*=np.interp(tt,[0,8,11.3,11.44,53.5,54.4,56,END],[.9,.9,1.05,.95,.95,.55,.45,0])
out=mix[:N]*.62;out[:len(m)]+=m[:N]*g[:N,None]*1.0
out*=np.interp(np.arange(N)/SR,[0,.3,END-.35,END],[0,1,1,0])[:,None]
out=np.tanh(out*.95)*.96
print('peak',np.abs(out).max(),'clipped share',(np.abs(out)>.95).mean())
(out*32767).astype('<i2').tofile(f'{WORK}/mix.raw');subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','2','-i',f'{WORK}/mix.raw',f'{WORK}/mix.wav'])
