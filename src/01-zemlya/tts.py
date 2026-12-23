import sherpa_onnx,numpy as np,json,re,glob,sys
import os;S=os.path.dirname(os.path.abspath(__file__))+'/'
L=[ # (caption text, spoken text)
("Что будет, если Земля остановится прямо сейчас?",None),
("Прямо сейчас ты несёшься вместе с планетой. На экваторе — 1670 км/ч. В Москве — около 940.","Прямо сейчас ты несёшься вместе с планетой. На экваторе — тысяча шестьсот семьдесят километров в час. В Москве — около девятисот сорока."),
("Первая секунда. Земля встала. А ты — нет. Тебя, машины и всё вокруг швыряет на восток со скоростью самолёта.",None),
("Первая минута. Воздух тоже не остановился. Ветер в разы сильнее любого урагана сносит города.",None),
("Первые часы. Океан выходит из берегов. Гигантские волны идут вглубь континентов.",None),
("Потом вода уходит к полюсам. А вдоль экватора поднимается огромное кольцо суши.",None),
("День теперь длится полгода. И ночь — тоже полгода.",None),
("Где шанс пережить первую секунду? На полюсах. Там скорость вращения почти ноль.",None),
("Хорошая новость: резко Земля не остановится. Но где бы спрятался ты? Пиши в комментариях!",None)]
d=glob.glob(S+'voice/dmitri/*/')[0]
if not glob.glob(d+'*.onnx'): d=S+'voice/dmitri/'
m=glob.glob(d+'*.onnx')[0]
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=m,tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data'),num_threads=4)))
out=[];sc=[];T=0.15
for i,(c,s) in enumerate(L):
    a=t.generate(s or c,sid=0,speed=1.0);x=np.array(a.samples,dtype=np.float32);sr=a.sample_rate
    nz=np.where(abs(x)>.004)[0];x=x[max(0,nz[0]-1800):nz[-1]+2500];x=x/abs(x).max()*.85
    dur=len(x)/sr;gap=.28;sc.append(dict(i=i,text=c,spoken=s or c,start=T,dur=dur,end=T+dur+gap));out.append((T,x));T+=dur+gap
total=T+.2;buf=np.zeros(int(total*sr)+sr//2,np.float32)
for s0,x in out:
    k=int(s0*sr);buf[k:k+len(x)]+=x
buf=buf[:int(total*sr)]
import soundfile as sf
sf.write(S+'voice.wav',buf,sr);json.dump(dict(total=total,scenes=sc),open(S+'t.json','w'),ensure_ascii=False)
print(total,[(round(s['start'],2),round(s['dur'],2)) for s in sc])
