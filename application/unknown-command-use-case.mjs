import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {startCommandUseCase} from "./start-command-use-case.mjs";

// APPLICATION — ответ на всё, что не является известной командой
export const unknownCommandUseCase = {
    async execute({chatId}) {
        await telegramApiClient.sendMessage(chatId, `🤔 Я понимаю только команды.\n\n${startCommandUseCase.commandsHint}`);
    },
};
