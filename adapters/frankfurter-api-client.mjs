// ADAPTER — HTTP-доступ к Frankfurter (курсы валют, ключ не нужен)
export const frankfurterApiClient = {
    // Именно v2: в v1 нет BYN, RUB и многих других валют
    baseUrl: "https://api.frankfurter.dev/v2",
    timeoutMs: 10_000,

    // Возвращает курс (число) или null, если валюта неизвестна
    async getRate(from, to) {
        const response = await fetch(`${this.baseUrl}/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });

        // 422 — «invalid currency»
        if (response.status === 422) return null;
        if (!response.ok) throw new Error(`Frankfurter error ${response.status}: ${response.statusText}`);

        const {rate} = await response.json();
        if (typeof rate !== "number") throw new Error("Frankfurter error: в ответе нет курса");
        return rate;
    },
};
