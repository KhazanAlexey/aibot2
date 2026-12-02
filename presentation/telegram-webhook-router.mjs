import {Hono} from "hono";
import {WEBHOOK_SECRET} from "../config.mjs";
import {convertCommandUseCase} from "../application/convert-command-use-case.mjs";
import {startCommandUseCase} from "../application/start-command-use-case.mjs";
import {unknownCommandUseCase} from "../application/unknown-command-use-case.mjs";
import {weatherCommandUseCase} from "../application/weather-command-use-case.mjs";
import {parseCommand} from "./utils.mjs";

// PRESENTATION — вебхук Telegram: проверяет секрет, разбирает команду и выбирает use case
// Монтируется в httpApp под /telegram, поэтому итоговый маршрут — POST /telegram/webhook
export const telegramWebhookRouter = new Hono();

const selectUseCase = (command) => {
    switch (command) {
        case "start":
            return startCommandUseCase;
        case "weather":
            return weatherCommandUseCase;
        case "convert":
            return convertCommandUseCase;
        default:
            return unknownCommandUseCase;
    }
};

telegramWebhookRouter.post("/webhook", async (c) => {
    if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
        return c.json({message: "Unauthorized"}, 401);
    }

    const {message} = await c.req.json();

    // Правки сообщений, посты каналов и прочие апдейты без message пропускаем
    if (!message) return c.json({});

    // У стикеров, фото и голосовых нет text
    const {command, args} = parseCommand(message.text ?? "");

    // В группах отвечаем только на команды, чтобы не встревать в чужой разговор
    if (command === null && message.chat.type !== "private") return c.json({});

    // Без await: Telegram сразу получает 200 и не присылает апдейт повторно, пока ждём внешний API
    selectUseCase(command)
        .execute({chatId: message.chat.id, args})
        .catch((error) => console.error(error.message));

    return c.json({});
});
