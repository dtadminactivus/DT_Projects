/* eslint-disable indent */
export function safeJsonParse(str, def) {
    try {
        return JSON.parse(str);
    }
    catch (e) {
        return def;
    }
}

export function safeJsonStringify(obj) {
    if (typeof obj !== "object") {
        return obj;
    }
    return JSON.stringify(obj);
}
