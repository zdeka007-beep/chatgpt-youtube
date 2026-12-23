"""Озвучка: python3 tts.py <id> [голос]. Каждая фраза пишется дублями, берётся самый чистый."""
import sherpa_onnx as so,numpy as np,json,re,glob,sys,os,difflib,soundfile as sf
S=os.path.dirname(os.path.abspath(__file__))+'/';ID=sys.argv[1];SID=int(sys.argv[2]) if len(sys.argv)>2 else 8
O=S+'build/'+ID+'/';os.makedirs(O,exist_ok=True)
d=glob.glob(S+'models/tts/*/')[0]
T=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'),num_threads=2)))
a=glob.glob(S+'models/asr/*/')[0]
R=so.OfflineRecognizer.from_transducer(encoder=a+'encoder.int8.onnx',decoder=a+'decoder.onnx',joiner=a+'joiner.onnx',tokens=a+'tokens.txt',model_type='nemo_transducer',num_threads=2)
def say(x):
    g=so.GenerationConfig();g.sid=SID;g.speed=1.08 if int(ID[:2])<12 else 1.14;g.num_steps=12;g.extra={'lang':'ru'}
    r=T.generate(x,g);x=np.array(r.samples,np.float32);sr=r.sample_rate
    n=int(.02*sr);e=np.array([abs(x[k:k+n]).max() for k in range(0,len(x),n)]);z=np.where(e>.012)[0]
    x=x[max(0,(z[0]-2)*n):(z[-1]+4)*n];return x*(.11/np.sqrt(np.mean(x[abs(x)>.02]**2))),sr
nd=lambda w:re.sub('[^а-я0-9]','',w.lower().replace('ё','е'))
nr=lambda w:re.sub('[^а-я]','',w.lower().replace('ё','е'))
def hear(x,sr):
    q=R.create_stream();q.accept_waveform(sr,x);R.decode_stream(q);r=q.result;W=[]
    for tk,ts in zip(r.tokens,r.timestamps):
        if tk[0] in ' ▁' or not W:W.append([tk.strip(' ▁'),ts])
        else:W[-1][0]+=tk
    return [(nr(w),t) for w,t in W if nr(w)],r.text
def parse(t):
    out=[]
    for m in re.finditer(r'([^\s{]+)(?:\{([^}]*)\})?',t):
        if m[1]!='—':out.append((m[1],m[2] or m[1]))
    return out
def spoken(t):return re.sub(r'([^\s{]+)\{([^}]*)\}',r'\2',t)
sc=[];buf=[];t0=.12;bad=[]
for i,(txt,fx) in enumerate(json.load(open(S+'videos.json'))[ID]):
    sp=spoken(txt);ref=[nr(w) for w in sp.split() if nr(w)];best=None
    for k in range(5):
        x,sr=say(sp);h,raw=hear(x,sr);hw=[w for w,_ in h]
        show=nd(''.join(w for w,_ in parse(txt)));alt=1-difflib.SequenceMatcher(None,show,nd(raw).replace('восемь','8') if '8' in show else nd(raw),autojunk=False).ratio()
        e=1-difflib.SequenceMatcher(None,''.join(ref),''.join(hw),autojunk=False).ratio();e=min(e,alt)
        if best is None or e<best[0]:best=(e,x,h,raw)
        if e<.004:break
    e,x,h,raw=best
    if e>.02:bad.append((i,round(e,3),raw))
    dur=len(x)/sr;hw=[w for w,_ in h];st=[None]*len(ref)
    for A,B,n in difflib.SequenceMatcher(None,ref,hw,autojunk=False).get_matching_blocks():
        for q in range(n):st[A+q]=h[B+q][1]
    st[0]=0.
    pos=np.cumsum([0]+[len(w)+1 for w in ref]);kn=[q for q in range(len(ref)) if st[q] is not None]
    st=np.interp(pos,[pos[q] for q in kn]+[pos[-1]],[st[q] for q in kn]+[dur]);st=np.maximum.accumulate(st)
    W=[];q=0
    for show,s2 in parse(txt):
        n=len([1 for w in s2.split() if nr(w)]) or 0;W.append(dict(q=show,a=t0+float(st[q]),b=t0+float(st[min(q+n,len(ref))])));q+=n
    gap=.2 if int(ID[:2])<12 else .1;sc.append(dict(i=i,fx=fx,start=t0,dur=dur,end=t0+dur+gap,W=W));buf.append((t0,x));t0+=dur+gap
tot=t0+.15;y=np.zeros(int(tot*sr)+sr,np.float32)
for s,x in buf:y[int(s*sr):int(s*sr)+len(x)]+=x
y=y[:int(tot*sr)];sf.write(O+'voice.wav',y/max(1,abs(y).max()/.95),sr)
json.dump(dict(id=ID,total=tot,scenes=sc),open(O+'t.json','w'),ensure_ascii=False);print(ID,round(tot,1),'с; сомнительные фразы:',bad,flush=True)
