import {WEATHER_API_KEY} from "../config.mjs";

// ADAPTER — HTTP-доступ к WeatherAPI.com
export const weatherApiClient = {
    baseUrl: "https://api.weatherapi.com/v1",
    timeoutMs: 10_000,
    cityNotFoundCode: 1006,

    // Возвращает текущую погоду или null, если город не найден
    async getCurrentWeather(city) {
        const params = new URLSearchParams({key: WEATHER_API_KEY, q: city, lang: "ru"});
        const response = await fetch(`${this.baseUrl}/current.json?${params}`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });

        if (!response.ok) {
            // При сбое вместо JSON может прийти HTML, поэтому ошибку разбора гасим
            const body = await response.json().catch(() => null);
            if (body?.error?.code === this.cityNotFoundCode) return null;
            throw new Error(`WeatherAPI error ${response.status}: ${body?.error?.message ?? response.statusText}`);
        }

        const {location, current} = await response.json();
        return {
            city: location.name,
            country: location.country,
            description: current.condition.text,
            temperatureC: current.temp_c,
            feelsLikeC: current.feelslike_c,
            humidity: current.humidity,
            windKph: current.wind_kph,
        };
    },
};
