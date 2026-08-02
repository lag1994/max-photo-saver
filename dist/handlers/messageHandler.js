"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMessage = handleMessage;
// src/handlers/messageHandler.ts
const telegramApi_1 = require("../api/telegramApi");
const photoHandler_1 = require("./photoHandler");
async function handleMessage(update) {
    const message = update.message;
    if (!message)
        return;
    const chatId = message.chat.id;
    const userId = message.from.id;
    const text = message.text;
    // Обработка фото
    if (message.photo) {
        // Берём самое большое фото (последнее в массиве)
        const photo = message.photo[message.photo.length - 1];
        const fileId = photo.file_id;
        const caption = message.caption;
        await (0, photoHandler_1.handlePhoto)(chatId, userId, fileId, caption);
        return;
    }
    // Обработка текстовых команд
    if (text) {
        switch (text) {
            case '/start':
                const keyboard = {
                    inline_keyboard: [
                        [
                            { text: '📸 Мои фото', callback_data: 'my_photos' },
                            { text: '📊 Статистика', callback_data: 'stats' },
                        ],
                    ],
                };
                await (0, telegramApi_1.sendMessage)(chatId, '👋 Привет! Отправьте мне фото, и я сохраню его с метаданными.', { reply_markup: keyboard });
                break;
            case '/photos':
                await (0, photoHandler_1.handleMyPhotos)(chatId, userId);
                break;
            case '/stats':
                await (0, photoHandler_1.handleStats)(chatId);
                break;
            case '/help':
                await (0, telegramApi_1.sendMessage)(chatId, [
                    '📋 *Команды:*',
                    '',
                    '/start — начать',
                    '/photos — мои фото',
                    '/stats — статистика',
                    '/help — помощь',
                    '',
                    'Просто отправьте фото — и я сохраню его!',
                ].join('\n'), { parse_mode: 'Markdown' });
                break;
            default:
                await (0, telegramApi_1.sendMessage)(chatId, 'Отправьте мне фото 📸 или напишите /help');
        }
    }
}
