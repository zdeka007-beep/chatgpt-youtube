# Буквоцвет

Открытка-букет: из букв пожелания вырастает 3D-букет. Отправляется ссылкой в Telegram, получателю ничего ставить не нужно.

Сайт: https://zdeka007-beep.github.io/chatgpt-youtube/gift/ (Settings → Pages → Deploy from a branch → ветка с этой папкой, `/ (root)`).

- `index.html` — весь подарок одним файлом, `preview.jpg` — картинка ссылки в чате
- `buket.mp4` — вертикальный ролик
- `film.sh` — записать свой: `bash film.sh p "Пожелание" out.mp4` (`p` пионы, `l` лилии, `r` розы, `t` тюльпаны)
- `bot.py` — бот для сообщений с кнопкой, по желанию

Пожелание зашито в ссылку: базы нет, но прочитать его может любой, у кого есть ссылка.

## Чтобы открывалось внутри Telegram

Программу запускать не нужно, достаточно регистрации в @BotFather:

1. `/newbot`, придумать имя и username, например `MoiBuketBot`.
2. `/mybots` → бот → Bot Settings → Configure Mini App → Enable Mini App.
3. Прислать адрес с username бота без `@`: `https://zdeka007-beep.github.io/chatgpt-youtube/gift/?bot=MoiBuketBot`
4. Открыть `https://t.me/MoiBuketBot?startapp`, собрать букет и отправить.

Если кнопки в `/mybots` не работают, подойдёт `/newapp`: картинка `botfather.png`, адрес `…/gift/?bot=MoiBuketBot&app=gift`, короткое имя `gift`. Тогда ссылка будет `https://t.me/MoiBuketBot/gift`.

## Сообщение с кнопкой «Открыть подарок»

Для этого бот должен работать постоянно: включить `/setinline` в @BotFather и запустить `BOT_TOKEN=... python3 bot.py` на компьютере, который не выключается. Токен в репозиторий не класть.
