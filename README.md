# Бот погоды и валют

Telegram-бот на Node.js и Hono. Показывает текущую погоду и переводит суммы в доллары США.

| Команда | Что делает | Пример |
|---|---|---|
| `/start` | Приветствие и список команд | `/start` |
| `/weather <город>` | Текущая погода в городе | `/weather Минск` |
| `/convert <сумма> <валюта>` | Перевод суммы в USD по примерному курсу | `/convert 100 EUR` |

Данные: [WeatherAPI.com](https://www.weatherapi.com/) (нужен бесплатный ключ) и [Frankfurter](https://frankfurter.dev/) (ключ не нужен).

## Диалог с ботом

![Диалог с ботом: /start, /weather и /convert с ответами](docs/screenshots/dialog.png)

## Запуск

Нужны Node.js 20+ и [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).

1. Установить зависимости: `npm install`.
2. Создать файл с настройками: `cp .env.example .env`.
3. Заполнить в `.env` `TELEGRAM_TOKEN`, `WEBHOOK_SECRET` и `WEATHER_API_KEY`. Подсказки, где их взять, есть в самом файле.
4. Запустить туннель: `npm run tunnel`. Выданный адрес `https://….trycloudflare.com` вписать в `WEBHOOK_URL` без слеша в конце.
5. Во втором терминале запустить бота: `npm start`. В логе должно появиться `setWebhook: true`.

Адрес туннеля меняется при каждом его запуске: после перезапуска обновите `WEBHOOK_URL` и перезапустите бота.

Файл `.env` в git не попадает.

## Архитектура

Три слоя, зависимости идут только сверху вниз: `presentation → application → adapters`.

- `presentation/` принимает вебхук, разбирает команду и выбирает use case.
- `application/` проверяет аргументы и составляет ответ, по одному use case на команду.
- `adapters/` обращается к Telegram Bot API, WeatherAPI.com и Frankfurter.

C4-диаграммы (исходники `.puml` лежат рядом):
[контекст](docs/c4/01-context.svg),
[контейнеры](docs/c4/02-container.svg),
[компоненты](docs/c4/03-component.svg),
[развёртывание](docs/c4/04-deployment.svg).
