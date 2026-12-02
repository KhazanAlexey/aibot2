// «/weather@my_bot Минск» → {command: "weather", args: "Минск"}; для обычного текста command — null
export const parseCommand = (text) => {
    const match = text.trim().match(/^\/(\w+)(?:@\w+)?(?:\s+(.*))?$/s);
    return {command: match?.[1].toLowerCase() ?? null, args: match?.[2] ?? ""};
};

