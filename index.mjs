import {serve} from "@hono/node-server";
import {PORT, WEBHOOK_SECRET, WEBHOOK_URL} from "./config.mjs";
import {httpApp} from "./presentation/http-app.mjs";
import {telegramApiClient} from "./adapters/telegram-api-client.mjs";

serve({fetch: httpApp.fetch, port: PORT}, async (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);

    // Публичный HTTPS-адрес туннеля (cloudflared) + путь вебхука
    const webhookUrl = `${WEBHOOK_URL}/telegram/webhook`;

    try {
        const result = await telegramApiClient.setWebhook(webhookUrl, WEBHOOK_SECRET);
        console.log("setWebhook:", result);
    } catch (error) {
        console.error(error.message);
    }
});
