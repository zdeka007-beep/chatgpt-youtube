# chatgpt-youtube

YouTube-канал «ЧТО ЕСЛИ?!»: Shorts о космосе и науке.

- `01-zemlya-ostanovilas.mp4` — готовый первый ролик
- `PLAN.md` — тексты для публикации, 10 роликов, график
- `avatar.png`, `shapka.png` — оформление канала
- `src/01-zemlya/` — исходники ролика

## Пересобрать ролик

```bash
bash src/01-zemlya/build.sh out.mp4
```

Что нужно установить, написано в начале `build.sh`. Голос скачается сам. `node src/01-zemlya/art.js` заново рисует аватар и шапку (сначала нужен `build.sh`).

Текстуры Земли взяты из пакета three-globe, его лицензия MIT лежит рядом с ними.
