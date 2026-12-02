import {serve} from "@hono/node-server";
import {WEBHOOK_SECRET} from "../token.mjs";
import {httpApp} from "./presentation/http-app.mjs";
import {telegramApiClient} from "./adapters/telegram-api-client.mjs";

const PORT = Number(process.env.PORT ?? 3000);

serve({fetch: httpApp.fetch, port: PORT}, async (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);

    // Публичный HTTPS-адрес туннеля (cloudflared) + путь вебхука
    const webhookUrl = `${process.env.WEBHOOK_URL}/telegram/webhook`;

    try {
        const result = await telegramApiClient.setWebhook(webhookUrl, WEBHOOK_SECRET);
        console.log("setWebhook:", result);
    } catch (error) {
        console.error(error.message);
    }
});
