"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlePhoto = handlePhoto;
exports.handleMyPhotos = handleMyPhotos;
exports.handleStats = handleStats;
// src/handlers/photoHandler.ts
const telegramApi_1 = require("../api/telegramApi");
const photoService_1 = require("../services/photoService");
async function handlePhoto(chatId, userId, fileId, caption) {
    try {
        // Сохраняем фото
        const metadata = await (0, photoService_1.savePhoto)(fileId, userId.toString(), chatId.toString(), caption);
        // Отправляем подтверждение
        const info = [
            '📸 *Фото сохранено!*',
            '',
            `📁 Имя файла: \`${metadata.fileName}\``,
            `📏 Размер: ${formatBytes(metadata.sizeBytes)}`,
            `🕐 Время: ${new Date(metadata.uploadedAt).toLocaleString('ru')}`,
        ];
        if (metadata.caption) {
            info.push(`📝 Описание: ${metadata.caption}`);
        }
        await (0, telegramApi_1.sendMessage)(chatId, info.join('\n'), { parse_mode: 'Markdown' });
    }
    catch (error) {
        console.error('Ошибка сохранения фото:', error);
        await (0, telegramApi_1.sendMessage)(chatId, '❌ Ошибка при сохранении фото');
    }
}
async function handleMyPhotos(chatId, userId) {
    const photos = (0, photoService_1.getUserPhotos)(userId.toString());
    if (photos.length === 0) {
        await (0, telegramApi_1.sendMessage)(chatId, 'У вас пока нет загруженных фото.');
        return;
    }
    const list = photos
        .slice(-5)
        .map((p, i) => `${i + 1}. ${new Date(p.uploadedAt).toLocaleString('ru')} — ${formatBytes(p.sizeBytes)}${p.caption ? ` — _${p.caption}_` : ''}`)
        .join('\n');
    await (0, telegramApi_1.sendMessage)(chatId, `📸 *Ваши последние фото (${photos.length} всего):*\n\n${list}`, { parse_mode: 'Markdown' });
}
async function handleStats(chatId) {
    const stats = (0, photoService_1.getStats)();
    await (0, telegramApi_1.sendMessage)(chatId, [
        '📊 *Статистика:*',
        '',
        `📸 Всего фото: ${stats.totalPhotos}`,
        `💾 Общий размер: ${formatBytes(stats.totalSize)}`,
        `👥 Пользователей: ${Object.keys(stats.byUser).length}`,
    ].join('\n'), { parse_mode: 'Markdown' });
}
function formatBytes(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
