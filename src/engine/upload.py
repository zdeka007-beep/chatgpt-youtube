"""Загрузка роликов на YouTube через официальный API.
python3 upload.py             — показать план, ничего не загружая
python3 upload.py --go [id…]  — загрузить: первый ролик сразу, остальные по расписанию через день
Ключ сюда не пишется: заголовок Authorization подставляет прокси среды.
uploaded.json помнит загруженное, поэтому повторный запуск не создаёт дублей."""
import json,os,sys,datetime as D,requests
S=os.path.dirname(os.path.abspath(__file__))+'/';M=json.load(open(S+'meta.json'));LOG=S+'uploaded.json'
done=json.load(open(LOG)) if os.path.exists(LOG) else {}
go='--go' in sys.argv;only=[a for a in sys.argv[1:] if a!='--go']
API='https://youtube.googleapis.com/upload/youtube/v3/videos'
first=D.datetime.now(D.timezone.utc).replace(hour=15,minute=0,second=0,microsecond=0) # 18:00 по Москве
for i,(k,m) in enumerate(M.items()):
    if k in done or (only and k not in only):continue
    f=S+f'../../video/{k}.mp4';st={'privacyStatus':'public','selfDeclaredMadeForKids':False}
    if i:st.update(privacyStatus='private',publishAt=(first+D.timedelta(days=2*i)).strftime('%Y-%m-%dT%H:%M:%SZ'))
    b={'snippet':{'title':m['title'],'description':f"{m['desc']}\n\n{m['ask']} 👇\n\n#shorts #космос #чтоесли #наука",'tags':['что если','космос','наука','интересные факты']+m['tags'].split(', '),'categoryId':'28','defaultLanguage':'ru','defaultAudioLanguage':'ru'},'status':st}
    assert len(m['title'])<=100 and os.path.getsize(f)>1e6
    print(k,'|',m['title'],'|',st.get('publishAt','сразу'),flush=True)
    if not go:continue
    r=requests.post(API,params={'uploadType':'resumable','part':'snippet,status'},json=b,headers={'X-Upload-Content-Type':'video/mp4','X-Upload-Content-Length':str(os.path.getsize(f))},timeout=60)
    if not r.ok:sys.exit(f'Ошибка {r.status_code}: {r.text[:600]}')
    r=requests.put(r.headers['Location'],data=open(f,'rb'),headers={'Content-Type':'video/mp4'},timeout=600)
    if not r.ok:sys.exit(f'Ошибка {r.status_code}: {r.text[:600]}')
    v=r.json();done[k]={'id':v['id'],'status':v['status']};json.dump(done,open(LOG,'w'),ensure_ascii=False,indent=1)
    print('  загружено: https://youtube.com/shorts/'+v['id'],v['status'],flush=True)
