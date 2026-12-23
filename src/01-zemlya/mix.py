import numpy as np,soundfile as sf,json
v,sr0=sf.read('voice.wav');S=json.load(open('t.json'));sr=44100;n=int(S['total']*sr);t=np.arange(n)/sr
v=np.interp(t,np.arange(len(v))/sr0,v);R=np.random.default_rng(1)
def band(a,b):
    F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/sr);F*=np.exp(-((np.log(f+1)-np.log((a*b)**.5))**2)/(2*(np.log(b/a)/2)**2));y=np.fft.irfft(F,n);return y/abs(y).max()
def env(a,b,fa=.3,fb=.4):return np.clip((t-a)/fa,0,1)*np.clip((b-t)/fb,0,1)
s=S['scenes'];m=np.zeros(n)
ch=[(55,65.4,82.4),(43.7,55,65.4),(49,58.3,73.4),(41.2,49,61.7)]
for k in range(int(S['total']/4)+1):
    e=env(k*4-.3,k*4+4.3,.8,.8)
    for f in ch[k%4]:
        for d in(1,1.004,2,4.01):m+=e*np.sin(2*np.pi*f*d*t)*.028/(d**.5)
p=(t%.5);m+=.16*np.sin(2*np.pi*(48*p+6*(1-np.exp(-p*30))))*np.exp(-p*11)
p2=((t+.25)%.5);m+=.02*R.standard_normal(n)*np.exp(-p2*70)
fx=np.zeros(n);low=band(30,140);mid=band(250,1400);hi=band(700,5000)
def boom(a,g=.8):
    q=np.clip(t-a,0,None);return (t>=a)*g*(np.sin(2*np.pi*(38*q+9*(1-np.exp(-q*9))))*np.exp(-q*3.2)+low*np.exp(-q*2.2)*.8)
def whoosh(a,g=.3):return g*mid*np.exp(-((t-a)/.16)**2)
fx+=boom(.62*s[0]['end'],1)+boom(s[2]['start']+1.25,.9)+boom(s[3]['start'],.7)+boom(s[4]['start'],.6)
for q in s[1:]:fx+=whoosh(q['start']-.05)
fx+=env(s[2]['start']+1.2,s[3]['end'])*(mid*.22+hi*.10+low*.35)*(1+.3*np.sin(2*np.pi*.7*t))
fx+=env(s[4]['start'],s[4]['end']+.4,.8,.8)*(low*.6+hi*.2)
# ducking
k=int(.08*sr);e=np.convolve(abs(v),np.ones(k)/k,'same');duck=1-.55*np.clip(e*8,0,1)
y=v*.95+(m*.8+fx*.55)*duck;y=np.tanh(y*1.1);f=int(.15*sr);y[-f:]*=np.linspace(1,0,f);sf.write('mix.wav',y/abs(y).max()*.93,sr)
