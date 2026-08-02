"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUpdates = getUpdates;
exports.downloadFile = downloadFile;
exports.sendMessage = sendMessage;
exports.answerCallbackQuery = answerCallbackQuery;
exports.setCommands = setCommands;
exports.deleteWebhook = deleteWebhook;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
// Замените import на require
// Было: import { SocksProxyAgent } from 'socks-proxy-agent';
const { SocksProxyAgent } = require('socks-proxy-agent');
// Создаём агент для socks5 прокси
const proxyUrl = `socks5://${config_1.config.PROXY.host}:${config_1.config.PROXY.port}`;
const agent = new SocksProxyAgent(proxyUrl);
const api = axios_1.default.create({
    baseURL: `${config_1.config.TELEGRAM_API}/bot${config_1.config.BOT_TOKEN}`,
    headers: {
        'Content-Type': 'application/json',
    },
    httpsAgent: agent,
    httpAgent: agent,
});
// Получить обновления (long polling)
async function getUpdates(offset = 0) {
    try {
        const { data } = await api.get('/getUpdates', {
            params: {
                offset,
                timeout: 30,
                allowed_updates: ['message', 'callback_query'],
            },
        });
        return data.result || [];
    }
    catch (error) {
        console.error('Ошибка getUpdates:', error);
        return [];
    }
}
// Скачать файл по file_id
async function downloadFile(fileId) {
    const { data: fileData } = await api.get('/getFile', {
        params: { file_id: fileId },
    });
    const filePath = fileData.result.file_path;
    const { data } = await axios_1.default.get(`${config_1.config.TELEGRAM_API}/file/bot${config_1.config.BOT_TOKEN}/${filePath}`, {
        responseType: 'arraybuffer',
        httpsAgent: agent,
        httpAgent: agent,
    });
    return Buffer.from(data);
}
// Отправить текстовое сообщение
async function sendMessage(chatId, text, params) {
    try {
        await api.post('/sendMessage', {
            chat_id: chatId,
            text,
            ...params,
        });
    }
    catch (error) {
        console.error('Ошибка отправки сообщения:', error);
    }
}
// Ответить на callback query
async function answerCallbackQuery(callbackQueryId, text) {
    try {
        await api.post('/answerCallbackQuery', {
            callback_query_id: callbackQueryId,
            text: text || '',
        });
    }
    catch (error) {
        console.error('Ошибка answerCallbackQuery:', error);
    }
}
// Установить команды бота
async function setCommands() {
    try {
        await api.post('/setMyCommands', {
            commands: [
                { command: 'start', description: 'Начать работу' },
                { command: 'photos', description: 'Мои фото' },
                { command: 'stats', description: 'Статистика' },
                { command: 'help', description: 'Помощь' },
            ],
        });
        console.log('✅ Команды установлены');
    }
    catch (error) {
        console.error('Ошибка установки команд:', error);
    }
}
// Удалить вебхук
async function deleteWebhook() {
    try {
        await api.post('/deleteWebhook', {
            drop_pending_updates: true,
        });
    }
    catch (error) {
        console.error('Ошибка удаления вебхука:', error);
    }
}
