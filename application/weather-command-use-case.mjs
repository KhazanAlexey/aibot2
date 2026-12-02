import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {weatherApiClient} from "../adapters/weather-api-client.mjs";

// APPLICATION — команда /weather <город>: текущая погода
export const weatherCommandUseCase = {
    maxCityLength: 100,
    // Без цифр и двоеточий: WeatherAPI понимает ещё и IP, координаты и «auto:ip» (место самого сервера)
    cityPattern: /^(?=.*\p{L})[\p{L}\p{M}\s.,'’()-]+$/u,

    async execute({chatId, args}) {
        const city = args.trim();

        if (city === "") {
            await telegramApiClient.sendMessage(chatId, "Укажите город, например: /weather Минск");
            return;
        }
        if (city.length > this.maxCityLength || !this.cityPattern.test(city)) {
            await telegramApiClient.sendMessage(chatId, "Это не похоже на название города. Пример: /weather Минск");
            return;
        }

        let weather;
        try {
            weather = await weatherApiClient.getCurrentWeather(city);
        } catch (error) {
            await telegramApiClient.sendMessage(chatId, "😔 Сервис погоды сейчас недоступен. Попробуйте позже.");
            // Пользователь уже получил ответ, а ошибку залогирует presentation
            throw error;
        }

        await telegramApiClient.sendMessage(chatId, weather === null
            ? `Не нашёл город «${city}». Проверьте название или напишите его по-английски.`
            : this.formatWeather(weather));
    },

    formatWeather({city, country, description, temperatureC, feelsLikeC, humidity, windKph}) {
        return [
            `📍 ${city}, ${country}`,
            `🌡 ${this.formatTemperature(temperatureC)}, ощущается как ${this.formatTemperature(feelsLikeC)}`,
            `☁️ ${description}`,
            `💧 Влажность: ${humidity}%`,
            `💨 Ветер: ${Math.round(windKph / 3.6)} м/с`,
        ].join("\n");
    },

    formatTemperature(celsius) {
        // «+ 0» превращает -0 в 0
        const rounded = Math.round(celsius) + 0;
        return `${rounded > 0 ? "+" : ""}${rounded} °C`;
    },
};
