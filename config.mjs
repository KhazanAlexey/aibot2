// CONFIG — переменные окружения (см. .env.example)
const requireEnv = (name) => {
    const value = process.env[name];
    if (!value) throw new Error(`Не задана переменная окружения ${name}. Заполните .env по образцу .env.example`);
    return value;
};

export const TELEGRAM_TOKEN = requireEnv("TELEGRAM_TOKEN");
export const WEBHOOK_SECRET = requireEnv("WEBHOOK_SECRET");
export const WEBHOOK_URL = requireEnv("WEBHOOK_URL");
export const WEATHER_API_KEY = requireEnv("WEATHER_API_KEY");
export const PORT = Number(process.env.PORT ?? 3000);
