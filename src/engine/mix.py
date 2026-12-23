"""Музыка и эффекты с нуля: python3 mix.py <id>"""
import numpy as np,soundfile as sf,json,os,sys,re
O=os.path.dirname(os.path.abspath(__file__))+'/build/'+sys.argv[1]+'/';V=int(sys.argv[1][:2])
v,sr0=sf.read(O+'voice.wav');S=json.load(open(O+'t.json'));sr=44100;n=int(S['total']*sr);t=np.arange(n)/sr
v=np.interp(t,np.arange(len(v))/sr0,v);R=np.random.default_rng(V)
def band(a,b):
    F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/sr);F*=np.exp(-((np.log(f+1)-np.log((a*b)**.5))**2)/(2*(np.log(b/a)/2)**2));y=np.fft.irfft(F,n);return y/abs(y).max()
def env(a,b,fa=.3,fb=.4):return np.clip((t-a)/fa,0,1)*np.clip((b-t)/fb,0,1)
s=S['scenes'];m=np.zeros(n);k0=2**([0,3,-2,5,1,-4,2,-1,4,0,-3][(V-1)%11]/12);bt=60/[120,96,88,100,92,126,118,104,122,128,98][(V-1)%11]
P=[[(0,3,7),(-4,0,3),(-2,2,5),(-5,-1,2)],[(0,3,7),(5,8,12),(-4,0,3),(-2,2,5)],[(0,7,12),(-4,3,8),(-2,5,10),(-5,2,7)]][V%3]
L=8*bt
for k in range(int(S['total']/L)+1):
    e=env(k*L-.3,k*L+L+.3,.8,.8);c=P[k%4]
    for q in c:
        f=55*k0*2**(q/12)
        for d in(1,1.004,2,4.01):m+=e*np.sin(2*np.pi*f*d*t)*.028/(d**.5)
    for j in range(16):
        a=k*L+j*bt/2;z=(t>=a)&(t<a+.9);w=t[z]-a;f=220*k0*2**((c[[0,1,2,1][j%4]]+(12 if j%8>3 else 0))/12);m[z]+=.035*np.sin(2*np.pi*f*w+1.2*np.sin(2*np.pi*f*2*w)*np.exp(-w*9))*np.exp(-w*5.5)
p=t%bt;m+=.15*np.sin(2*np.pi*(48*p+6*(1-np.exp(-p*30))))*np.exp(-p*11);p2=(t+bt/2)%bt;m+=.018*R.standard_normal(n)*np.exp(-p2*70)
fx=np.zeros(n);low=band(30,140);mid=band(250,1400);hi=band(700,5000)
def boom(a,g=.8):
    q=np.clip(t-a,0,None);return (t>=a)*g*(np.sin(2*np.pi*(38*q+9*(1-np.exp(-q*9))))*np.exp(-q*3.2)+low*np.exp(-q*2.2)*.8)
for q in s:
    a,b,d=q['start'],q['end'],q['end']-q['start'];E=lambda:env(a,b,.35,.4)
    if q['i']:fx+=.3*mid*np.exp(-((t-a+.05)/.16)**2)
    for g in q['fx'].split():
        if g=='boom':fx+=boom(a+(.95 if V==1 and q['i']==2 else 0))
        elif g[:3]=='hit':fx+=boom((0 if q['i']==0 else a)+(b if q['i']==0 else d)*int(g[3:])/100,1)
        elif g=='wind':fx+=E()*(mid*.2+hi*.08+low*.3)*(1+.3*np.sin(4.4*t))
        elif g=='windlow':fx+=E()*mid*.13*(1+.5*np.sin(2.1*t))
        elif g=='water':fx+=E()*(low*.35+hi*.14*(1+.6*np.sin(2.6*t)))
        elif g=='low':fx+=E()*low*.55
        elif g=='fire':fx+=E()*(low*.4+hi*.08+.5*hi*(R.random(n)>.9994).astype(float)+.35*np.convolve((R.random(n)>.9997)*R.standard_normal(n),np.exp(-np.arange(300)/60),'same'))
        elif g=='tick':fx+=E()*.35*np.sin(2*np.pi*1900*t)*np.exp(-((t-a)%.5)*90)
        elif g=='engine':fx+=E()*.13*(np.sin(2*np.pi*62*t)+.6*np.sin(2*np.pi*124*t+np.sin(9*t))+.4*np.sin(2*np.pi*31*t))
        elif g=='buzz':fx+=E()*.05*np.sign(np.sin(2*np.pi*(46+3*np.sin(5*t))*t))*(1+.4*np.sin(14*t))
k=0
beds=fx*0
for q in s:
    a,b,d=q['start'],q['end'],q['end']-q['start']
    for g in q['fx'].split():
        if g=='heart':
            for w in(0,.24):p=(t-a-w)%.86;fx+=env(a,b,.1,.2)*(.9 if w==0 else .6)*np.sin(2*np.pi*(46*p+2*(1-np.exp(-p*40))))*np.exp(-p*13)
        elif g=='riser':u=np.clip((t-a)/d,0,1)*((t>=a)&(t<b));fx+=u**2.5*(hi*.5+.13*np.sin(2*np.pi*np.cumsum(90+520*u**2)/sr))
        elif g=='braam':
            p=np.clip(t-a,0,None);w=(t>=a)*np.minimum(p/.05,1)*np.exp(-p*1.5);f=41.2*k0
            fx+=.8*w*np.tanh(2.2*sum(np.sin(2*np.pi*f*h*dt*t)/h**1.1 for h in(1,2,3,4,5,6) for dt in(1,1.006))*.5)
        elif g=='beep':p=(t-a)%.5;fx+=env(a,b,.05,.2)*.16*np.sin(2*np.pi*1420*t)*(p<.16)*np.minimum(p/.01,1)*np.minimum(np.clip(.16-p,0,1)/.02,1)
k=int(.08*sr);e=np.convolve(abs(v),np.ones(k)/k,'same');duck=1-.6*np.clip(e*8,0,1)
v=v/np.sqrt(np.mean(v[abs(v)>.02]**2))*.2;bg=(m*.75+fx*.5)*duck;y=v+bg
if V>11:
    z=int(.013*sr);side=np.r_[np.zeros(z),bg[:-z]]*.45;y=np.stack([y+side,y-side],1)
y=np.tanh(y*1.1);f=int(.12*sr);y[-f:]=(y[-f:].T*np.linspace(1,0,f)).T;sf.write(O+'mix.wav',y/abs(y).max()*.93,sr)
