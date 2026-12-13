# Автоматизация записи на консультацию

[![hexlet-check](https://github.com/Maxis1989/ai-automation-project-452/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/Maxis1989/ai-automation-project-452/actions)

Публичная serverless-функция на JavaScript в Яндекс Облаке принимает заявки на консультацию
с сайта. Она проверяет данные и рабочее время по Москве, выбирает консультанта по теме,
создаёт событие в Яндекс Календаре через CalDAV и отправляет участникам приглашение.
Для сайта школы настроен CORS.

Адрес функции: https://functions.yandexcloud.net/d4ef97hqu6ls4dsu25nd

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-automation
Как это должно работать: https://cdn6.hexlet.io/12Q5BFPbGEZ1.gif

## Стек

- JavaScript

## Установка

```bash
git clone https://github.com/Maxis1989/ai-automation-project-452.git
cd ai-automation-project-452
npm ci
```

## Проверки

```bash
make lint
make test
```

Тесты запускаются локально и не обращаются к облаку или календарю.

## Развёртывание

Для публикации задайте переменные окружения в том же терминале, из которого будете запускать
`make deploy`:

- `CALDAV_URL` — полный URL коллекции событий CalDAV, например
  `https://caldav.yandex.ru/calendars/login@yandex.ru/events-123/`.
- `CALDAV_USER` — логин Яндекса в формате `login@yandex.ru`.
- `CALDAV_PASSWORD` — пароль приложения Яндекс ID для CalDAV. Не используйте пароль от аккаунта
  и не добавляйте пароль в репозиторий.
- `ALLOWED_ORIGIN` — разрешённый origin сайта, без завершающего слеша:
  `https://hexlet-components.github.io`.

После настройки переменных разверните новую версию:

```bash
make deploy
```

Функция отвечает на CORS preflight-запросы `OPTIONS` и добавляет
`Access-Control-Allow-Origin` в остальные ответы.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
