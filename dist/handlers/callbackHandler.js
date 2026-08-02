"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCallback = handleCallback;
// src/handlers/callbackHandler.ts
const telegramApi_1 = require("../api/telegramApi");
const photoHandler_1 = require("./photoHandler");
async function handleCallback(update) {
    const callbackQuery = update.callback_query;
    if (!callbackQuery)
        return;
    const chatId = callbackQuery.message.chat.id;
    const userId = callbackQuery.from.id;
    const data = callbackQuery.data;
    const callbackId = callbackQuery.id;
    // Сначала отвечаем на callback (обязательно)
    await (0, telegramApi_1.answerCallbackQuery)(callbackId);
    // Обрабатываем команду
    switch (data) {
        case 'my_photos':
            await (0, photoHandler_1.handleMyPhotos)(chatId, userId);
            break;
        case 'stats':
            await (0, photoHandler_1.handleStats)(chatId);
            break;
    }
}
