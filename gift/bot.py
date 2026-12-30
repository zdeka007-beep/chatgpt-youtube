#!/usr/bin/env python3
"""Telegram-бот «Буквоцвет»: дарит букет из букв. Нужен только Python 3.9+.

    BOT_TOKEN=... python3 bot.py

Бот ничего не хранит: цветок и пожелание зашиты в саму ссылку подарка.
"""
import base64, json, os, sys, time, urllib.error, urllib.parse, urllib.request

FLOWERS = {"p": "💮 Пионы", "l": "🌸 Лилии", "r": "🌹 Розы", "t": "🌷 Тюльпаны"}
MAX_WISH = 150            # 512 символов startapp вмещают 384 байта
MAX_QUERY = 256           # предел inline-запроса
chosen = {}               # chat_id -> цветок, пока ждём пожелание


def api(method, **params):
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{os.environ['BOT_TOKEN']}/{method}",
        json.dumps(params).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=70) as r:
            return json.load(r)["result"]
    except urllib.error.HTTPError as e:
        body = json.loads(e.read() or b"{}")
        raise RuntimeError(f"{method}: {e.code} {body.get('description', '')}") from None


def clean(text):
    """Одна строка, не длиннее 150 знаков и 380 байт (эмодзи занимают по 4 байта)."""
    text = " ".join(text.split())[:MAX_WISH]
    return text.encode()[:380].decode(errors="ignore")


def gift_link(username, flower, wish):
    code = base64.urlsafe_b64encode(f"{flower}|{wish}".encode()).decode().rstrip("=")
    return f"https://t.me/{username}?startapp={code}"


def flower_menu():
    keys = [{"text": t, "callback_data": k} for k, t in FLOWERS.items()]
    return {"inline_keyboard": [keys[:2], keys[2:]]}


def on_message(me, msg):
    if msg["chat"]["type"] != "private" or msg.get("via_bot"):
        return
    chat, text = msg["chat"]["id"], msg.get("text", "")
    if not text or text.startswith("/"):
        api("sendMessage", chat_id=chat, reply_markup=flower_menu(),
            text="Соберу букет из букв твоего пожелания. Какие цветы?")
        return
    flower, wish = chosen.pop(chat, "p"), clean(text)
    link = gift_link(me["username"], flower, wish)
    if me.get("supports_inline_queries"):
        send = {"text": "Подарить", "switch_inline_query_chosen_chat": {
            "query": f"{flower} {wish}"[:MAX_QUERY], "allow_user_chats": True, "allow_group_chats": True}}
    else:
        send = {"text": "Подарить", "url": "https://t.me/share/url?" + urllib.parse.urlencode(
            {"url": link, "text": "У меня для тебя кое-что выросло"}, quote_via=urllib.parse.quote)}
    api("sendMessage", chat_id=chat, text=f"{FLOWERS[flower]} готовы:\n\n{wish}",
        reply_markup={"inline_keyboard": [[{"text": "Посмотреть", "url": link}], [send]]})


def on_callback(cb):
    api("answerCallbackQuery", callback_query_id=cb["id"])
    if cb.get("data") in FLOWERS and cb.get("message"):
        chat = cb["message"]["chat"]["id"]
        chosen[chat] = cb["data"]
        api("sendMessage", chat_id=chat,
            text=f"{FLOWERS[cb['data']]}. Теперь напиши пожелание, до {MAX_WISH} знаков.")


def on_inline(me, q):
    text = q["query"].strip()
    kinds = list(FLOWERS)
    if text[:2] in tuple(f"{k} " for k in FLOWERS):
        kinds, text = [text[0]], text[2:]
    wish = clean(text)
    results = [{
        "type": "article", "id": k, "title": f"Подарить: {FLOWERS[k]}", "description": wish,
        "input_message_content": {"message_text": wish},
        "reply_markup": {"inline_keyboard": [[
            {"text": "Открыть подарок", "url": gift_link(me["username"], k, wish)}]]},
    } for k in kinds] if wish else []
    api("answerInlineQuery", inline_query_id=q["id"], results=results, cache_time=0, is_personal=True)


def main():
    if not os.environ.get("BOT_TOKEN"):
        sys.exit("Задай BOT_TOKEN: его выдаёт @BotFather")
    me = api("getMe")
    print(f"@{me['username']} работает")
    if not me.get("has_main_web_app"):
        print("Внимание: в @BotFather не включён Main Mini App, подарок не откроется (см. README)")
    offset = 0
    while True:
        try:
            updates = api("getUpdates", offset=offset, timeout=50,
                          allowed_updates=["message", "callback_query", "inline_query"])
        except (RuntimeError, OSError) as e:
            print(e, file=sys.stderr)
            time.sleep(5)
            continue
        for u in updates:
            offset = u["update_id"] + 1
            try:
                if "message" in u:
                    on_message(me, u["message"])
                elif "callback_query" in u:
                    on_callback(u["callback_query"])
                elif "inline_query" in u:
                    on_inline(me, u["inline_query"])
            except (RuntimeError, OSError) as e:
                print(e, file=sys.stderr)


if __name__ == "__main__":
    main()
