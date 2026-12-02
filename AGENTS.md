# AGENTS.md

Telegram-бот на Node.js (ES-модули `.mjs`, Hono). Получает апдейты через вебхук и отвечает на команды `/start`, `/weather <город>` (WeatherAPI.com) и `/convert <сумма> <валюта>` (Frankfurter, перевод в USD).

Запуск: `node --env-file=.env index.mjs`. Все токены и ключи (`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`) хранятся в `.env` в корне проекта, который не коммитится; список переменных находится в `.env.example`.

## Архитектура: трёхслойная (упрощённая)

Это осознанно **трёхслойная архитектура, а не чистая**. Не «улучшать» её до Clean Architecture.

```
index.mjs                                  — точка входа: запуск HTTP-сервера и регистрация вебхука
config.mjs                                 — переменные окружения: чтение и проверка, общий модуль для всех слоёв
presentation/http-app.mjs                  — Presentation (приложение Hono, монтирует роутеры)
presentation/telegram-webhook-router.mjs   — Presentation (Hono-роутер вебхука Telegram)
application/start-command-use-case.mjs     — Application (/start)
application/weather-command-use-case.mjs   — Application (/weather)
application/convert-command-use-case.mjs   — Application (/convert)
application/unknown-command-use-case.mjs   — Application (любой другой ввод)
adapters/telegram-api-client.mjs           — Adapter (Telegram Bot API)
adapters/weather-api-client.mjs            — Adapter (WeatherAPI.com)
adapters/frankfurter-api-client.mjs        — Adapter (Frankfurter)
```

### Слои

| Папка | Ответственность | Что здесь НЕ должно быть |
|---|---|---|
| `presentation/` | Входящий канал: вебхук, разбор сырых Telegram Update и команд, фильтрация, логирование, перехват ошибок. Вызывает use case с простыми аргументами (`chatId, args`) | Бизнес-логики (формирования ответа) |
| `application/` | Сценарии бота: проверка аргументов команды, текст ответа, в том числе при ошибках. Один use case — один объект с методом `execute(...)` | Формата Telegram API, `fetch`, `console` |
| `adapters/` | Доступ к внешним системам (HTTP к Telegram Bot API, WeatherAPI.com, Frankfurter). Методы принимают и возвращают простые значения, проверяют статус ответа, бросают `Error` при сбое и возвращают `null`, если данные не найдены | Бизнес-правил и решений «что ответить» |

### Направление зависимостей

`presentation → application → adapters` — только сверху вниз, через прямые `import`.

- `application` и `adapters` никогда не импортируют `presentation`.
- `adapters` не импортирует `application`.
- **Допустимое исключение:** `index.mjs` напрямую вызывает `telegramApiClient.setWebhook()` — регистрация вебхука считается транспортом входящего канала, а не бизнес-сценарием. Не заворачивать это в прокси-use-case.

## Правила кода

- **Объекты, а не классы.** Каждый модуль экспортирует один объект-литерал (`export const weatherCommandUseCase = {...}`). Никаких `class`, фабрик `createX()` и конструкторов.
- **Без dependency inversion.** Никаких портов, интерфейсов, `@typedef`-контрактов, внедрения зависимостей через параметры и composition root. Слои импортируют друг друга напрямую.
- **Без выделенных entities.** Данные передаются простыми аргументами (`chatId, args`) или plain-объектами. Отдельный слой domain/entities не создавать, пока об этом явно не попросят.
- **Настройки и состояние** хранятся в полях самого объекта (`timeoutMs`, `cityPattern`) и доступно через `this`.
- **Секреты и настройки окружения — только в `.env`.** Файлы вроде `token.mjs` не создавать, ключи в коде не писать. `process.env` читает только `config.mjs`, остальные модули импортируют значения из него. Новая переменная: добавить в `.env`, в `.env.example` (секреты — без значения, с комментарием, где их взять) и в `config.mjs` (обязательные — через `requireEnv`).
- **Один объект — один файл.** Имена файлов — в kebab-case, экспортируемый объект — в camelCase с тем же именем: `weather-command-use-case.mjs` → `weatherCommandUseCase`.
- **Именование по слою:** `...UseCase` в `application/`, `...Client` (или иной адаптерный суффикс) в `adapters/`, `...Router` / `...Server` / `...Handler` в `presentation/`.
- В начале файла — однострочный комментарий с названием слоя и его ролью.
- Комментарии на русском, идентификаторы на английском.
- Строгое сравнение `===` / `!==`, опциональные колбэки через `?.()`.

## Как развивать проект

- **Новая команда / сценарий** (например, `/help`): новый объект `application/help-command-use-case.mjs` с `execute(...)`; маршрут добавить в `selectUseCase` в `presentation/telegram-webhook-router.mjs`, описание — в `startCommandUseCase.commandsHint`. Обновить C4-диаграммы в `docs/c4` (`.puml` и `.svg`).
- **Новый метод Telegram API**: добавить метод в `adapters/telegram-api-client.mjs` и использовать общий `unwrap`.
- **Новая внешняя система** (БД, другое API): новый объект в `adapters/`, вызывается из `application/`.
- **Новый входящий канал** (например, polling вместо вебхука): новый объект в `presentation/`, переиспользующий те же use case'ы.
- При сбое внешнего API use case отправляет пользователю понятное сообщение и пробрасывает ошибку дальше: логирует её presentation.
- Use case'ы presentation запускает **без `await`** с `.catch(error => console.error(error.message))` — чтобы Telegram сразу получил 200 и не повторял апдейт, а в процессе не было unhandled rejection.
