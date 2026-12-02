import {telegramApiClient} from "../adapters/telegram-api-client.mjs";

// APPLICATION — команда /start: приветствие и список команд
export const startCommandUseCase = {
    commandsHint: [
        "Что я умею:",
        "/weather <город> — погода сейчас, например: /weather Минск",
        "/convert <сумма> <валюта> — перевод в доллары США, например: /convert 100 EUR",
        "/start — показать эту подсказку",
    ].join("\n"),

    async execute({chatId}) {
        await telegramApiClient.sendMessage(chatId, `👋 Привет! Я подскажу погоду и курс валют.\n\n${this.commandsHint}`);
    },
};
