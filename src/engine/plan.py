"""Собирает PLAN.md из meta.json: python3 plan.py"""
import json,os,re
S=os.path.dirname(os.path.abspath(__file__))+'/';M=json.load(open(S+'meta.json'));V=json.load(open(S+'videos.json'))
o="""# Канал «КОСМОЖУТЬ»

**Слоган:** Жутко интересный космос
**Адрес канала (handle):** @kosmozhut, запасные: @kosmozhut_shorts, @kosmo.zhut

**Тема:** космос и наука в формате «Что если…». Shorts по 30–50 секунд, без лица.
**Описание канала:** Жутко интересный космос: безумные вопросы и научные ответы. Что будет, если Земля остановится, Солнце погаснет, а ты упадёшь в чёрную дыру? Подпишись, пока планета крутится 🌍
**Оформление:** `avatar.png`, `shapka.png`.
**График:** по одному ролику через день, в порядке номеров.
**Теги для всех роликов:** что если, космос, наука, интересные факты

"""
for i,(k,m) in enumerate(M.items()):
    t=' '.join(re.sub(r'([^\s{]+)\{[^}]*\}',r'\1',x[0]) for x in V[k])
    o+=f"## {i+1}. `video/{k}.mp4` (день {2*i+1})\n\n**Заголовок:** {m['title']}\n\n**Описание:**\n> {m['desc']} {m['ask']} 👇\n>\n> #shorts #космос #чтоесли #наука\n\n**Теги:** {m['tags']}\n**Закреплённый комментарий:** {m['ask']} 👇\n\n<details><summary>Текст ролика</summary>\n\n{t}\n\n</details>\n\n"
open(S+'../../PLAN.md','w').write(o.rstrip()+'\n')
