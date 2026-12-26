"""comp.py s.json framesdir out.mp4 : voice + tense music + effects + video"""
import json,sys,os,subprocess,numpy as np
S=json.load(open(sys.argv[1]));O=os.path.dirname(sys.argv[1]);SR=44100;R=np.random.default_rng(3)
N=int(sum(s['dur'] for s in S['scenes'])*SR);v=np.zeros(N+SR*4);fx=np.zeros(N+SR*4);mu=np.zeros(N+SR*4)
def put(b,x,t,g=1): i=int(max(0,t)*SR);n=min(len(x),len(b)-i);b[i:i+n]+=x[:n]*g
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def T(d): return np.arange(int(d*SR))/SR
def nz(d,k): return np.convolve(R.normal(size=int(d*SR)),np.ones(k)/k,'same')*k**.5
def sw(f0,f1,d): t=T(d);return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/2/d))
def env(d,a=.02): t=T(d);return np.minimum(1,t/a)*np.minimum(1,(d-t)/(d*.4))
def whoosh(): t=T(.45);return nz(.45,40)*np.sin(np.pi*t/.45)**2*.3
def thud(): t=T(.3);return np.sin(2*np.pi*(70*t+30*np.exp(-t*30)/30))*np.exp(-t*14)*1.1+nz(.3,12)*np.exp(-t*45)*.3
def hammer(): t=T(.16);return (np.sin(2*np.pi*310*t)+.5*np.sin(2*np.pi*780*t))*np.exp(-t*45)*.6+nz(.16,4)*np.exp(-t*90)*.4
def clank(): t=T(.4);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,d in((820,16),(1370,22),(2210,30)))*.28
def ding(): t=T(.6);return (np.sin(2*np.pi*988*t)*np.exp(-t*7)+np.sin(2*np.pi*1319*t)*(t>.09)*np.exp(-(t-.09)*7))*.3
def buzz(): t=T(.4);return np.sign(np.sin(2*np.pi*150*t))*np.exp(-t*6)*.22
def pop(): t=T(.12);return sw(300,900,.12)*np.exp(-t*20)*.6
def heart(): o=np.zeros(int(.6*SR));put(o,thud(),0,.9);put(o,thud(),.22,.6);return o
def bark():
    o=np.zeros(int(.5*SR))
    for k in(0,.22): t=T(.16);f=420-900*t;put(o,np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR)+nz(.16,5)*.6)*env(.16,.01)*.45,k)
    return o
def whine(): return sw(1100,600,.5)*env(.5)*.2
def drone(): t=T(2.4);return (np.sign(np.sin(2*np.pi*182*t))+np.sign(np.sin(2*np.pi*187*t)))*(.06+.02*np.sin(t*9))*env(2.4,.4)
def beep(): t=T(.13);return np.sin(2*np.pi*1750*t)*env(.13,.005)*.3
def growl(): t=T(.7);return np.sin(2*np.pi*(75*t+3*np.sin(2*np.pi*7*t)))*env(.7,.1)*.6+nz(.7,60)*env(.7,.1)*.2
def fire(): d=3.2;x=nz(d,25)*.13*env(d,.4);[put(x,nz(.02,2)*.6,R.uniform(0,d-.1)) for _ in range(45)];return x
def air(): return nz(1.3,8)*env(1.3,.4)*.12
def water(): d=2.;t=T(d);return nz(d,10)*(.7+.3*np.sin(t*23)*np.sin(t*7))*env(d,.2)*.2
def engine(): t=T(2.6);return np.tanh(2*np.sin(2*np.pi*46*t)+np.sin(2*np.pi*93*t))*(.75+.25*np.sin(2*np.pi*11*t))*env(2.6,.2)*.3
def crash(): t=T(1);return nz(1,30)*np.exp(-t*4)*.7+np.r_[thud(),np.zeros(len(t)-int(.3*SR))]
def dig(): t=T(.28);return nz(.28,7)*np.sin(np.pi*t/.28)**2*.4
def hiss(): return np.diff(nz(.9,2),prepend=0)*env(.9,.15)*.18
def win():
    o=np.zeros(int(1.4*SR))
    for k,f in enumerate((523,659,784,1047)): t=T(.7);put(o,(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*5)*.35,k*.12)
    return o
a=0;G=globals()
for i,s in enumerate(S['scenes']):
    put(v,dec(f'{O}/v{i}.mp3'),a)
    if i: put(fx,whoosh(),a-.2,.5)
    for n,u in s.get('sfx',[]): put(fx,G[n](),a+u*s['dur'],.6)
    a+=s['dur']
sd=int(S.get('seed',1));q=2**([0,-2,3,1,-4,2][sd%6]/12);b=60/[100,92,108,96,112][sd%5]/2;V=sd%3;end=sum(s['dur'] for s in S['scenes'][:-2])  # minor pulse, bright at the win
for k in range(int(N/SR/b)):
    t0=k*b;w=t0>end;c=((131,165,196),(147,185,220))[k//16%2] if w else ((110,131,165),(110,131,165),(87,110,131),(98,123,147))[k//16%4]
    c=[f*q for f in c]
    t=T(.3);put(mu,np.tanh(2*np.sin(2*np.pi*c[0]/2*t))*np.exp(-t*9)*(1.3 if k%4==0 else .7),t0)
    if k%2: t=T(.05);put(mu,np.diff(R.normal(size=len(t)),prepend=0)*np.exp(-t*90)*.3,t0)
    if k%8 in((0,3,6),(0,4,7),(2,3,6))[V]: t=T(.6);f=c[(k//(3,4,2)[V])%3]*2;put(mu,(np.sin(2*np.pi*f*t)+.3*np.sin(6*np.pi*f*t))*np.exp(-t*6)*.8,t0)
m=(v/max(1e-6,abs(v).max())*.9+fx*.42+mu*.085)[:N];m[-SR//4:]*=np.linspace(1,0,SR//4)
m.astype(np.float32).tofile(f'{O}/a.raw')
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{sys.argv[2]}/%05d.jpg','-f','f32le','-ar',str(SR),'-ac','1','-i',f'{O}/a.raw','-af','loudnorm=I=-14:TP=-1.2','-ar','48000','-c:v','libx264','-preset','medium','-crf','23','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',sys.argv[3]],check=True)
