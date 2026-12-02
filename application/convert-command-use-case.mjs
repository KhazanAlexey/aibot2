import {frankfurterApiClient} from "../adapters/frankfurter-api-client.mjs";
import {telegramApiClient} from "../adapters/telegram-api-client.mjs";

// APPLICATION — команда /convert <сумма> <валюта>: перевод в доллары США
export const convertCommandUseCase = {
    targetCurrency: "USD",
    // До 12 цифр в целой части и до 8 в дробной, разделитель — точка или запятая
    amountPattern: /^\d{1,12}([.,]\d{1,8})?$/,
    currencyPattern: /^[A-Z]{3}$/,

    async execute({chatId, args}) {
        const parts = args.trim().split(/\s+/);

        if (parts.length !== 2) {
            await telegramApiClient.sendMessage(chatId, "Укажите сумму и валюту, например: /convert 100 EUR");
            return;
        }

        const [amountText, currencyText] = parts;
        const amount = this.amountPattern.test(amountText) ? Number(amountText.replace(",", ".")) : 0;
        const currency = currencyText.toUpperCase();

        if (amount <= 0) {
            await telegramApiClient.sendMessage(chatId, "Сумма должна быть числом больше нуля (до 12 цифр, без пробелов), например: /convert 10.5 EUR");
            return;
        }
        if (!this.currencyPattern.test(currency)) {
            await telegramApiClient.sendMessage(chatId, "Валюта — это код из трёх латинских букв: EUR, BYN, PLN. Пример: /convert 100 EUR");
            return;
        }

        let rate;
        try {
            rate = await frankfurterApiClient.getRate(currency, this.targetCurrency);
        } catch (error) {
            await telegramApiClient.sendMessage(chatId, "😔 Сервис курсов валют сейчас недоступен. Попробуйте позже.");
            // Пользователь уже получил ответ, а ошибку залогирует presentation
            throw error;
        }

        await telegramApiClient.sendMessage(chatId, rate === null
            ? `Не знаю валюту ${currency}. Проверьте код, например: EUR, BYN, PLN.`
            : this.formatConversion({amount, currency, rate}));
    },

    formatConversion({amount, currency, rate}) {
        const amountLabel = this.formatNumber(amount, {maximumFractionDigits: 8});
        return [
            `💵 ${amountLabel} ${currency} = ${this.formatMoney(amount * rate)} ${this.targetCurrency}`,
            `Примерный курс: 1 ${currency} = ${this.formatNumber(rate, {maximumSignificantDigits: 5})} ${this.targetCurrency}`,
        ].join("\n");
    },

    // Суммы меньше доллара показываем точнее, чтобы 1 VND не превратился в 0 USD
    formatMoney(value) {
        return this.formatNumber(value, value < 1 ? {maximumSignificantDigits: 4} : {maximumFractionDigits: 2});
    },

    formatNumber(value, options) {
        return new Intl.NumberFormat("en-US", {useGrouping: false, ...options}).format(value);
    },
};
