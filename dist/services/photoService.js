"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.savePhoto = savePhoto;
exports.getUserPhotos = getUserPhotos;
exports.getStats = getStats;
// src/services/photoService.ts
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const telegramApi_1 = require("../api/telegramApi");
const PHOTOS_DIR = path_1.default.join(__dirname, '../../photos');
// Создаём папку если нет
if (!fs_1.default.existsSync(PHOTOS_DIR)) {
    fs_1.default.mkdirSync(PHOTOS_DIR, { recursive: true });
}
// Сохранить фото из сообщения
async function savePhoto(fileId, userId, chatId, caption) {
    // Скачиваем файл
    const buffer = await (0, telegramApi_1.downloadFile)(fileId);
    // Генерируем имя
    const timestamp = Date.now();
    const fileName = `${userId}_${timestamp}.jpg`;
    const filePath = path_1.default.join(PHOTOS_DIR, fileName);
    // Сохраняем
    fs_1.default.writeFileSync(filePath, buffer);
    // Базовые метаданные
    const metadata = {
        fileName,
        originalName: `photo_${timestamp}.jpg`,
        mimeType: 'image/jpeg',
        sizeBytes: buffer.length,
        uploadedAt: new Date().toISOString(),
        userId,
        chatId,
        caption,
        fileId,
    };
    // Сохраняем метаданные в JSON
    const metaPath = filePath + '.json';
    fs_1.default.writeFileSync(metaPath, JSON.stringify(metadata, null, 2));
    return metadata;
}
// Получить все фото пользователя
function getUserPhotos(userId) {
    const files = fs_1.default.readdirSync(PHOTOS_DIR);
    return files
        .filter((f) => f.startsWith(userId) && f.endsWith('.json'))
        .map((f) => JSON.parse(fs_1.default.readFileSync(path_1.default.join(PHOTOS_DIR, f), 'utf-8')));
}
// Получить статистику
function getStats() {
    const files = fs_1.default.readdirSync(PHOTOS_DIR);
    const photos = files.filter((f) => f.endsWith('.jpg'));
    const byUser = {};
    let totalSize = 0;
    photos.forEach((f) => {
        const stat = fs_1.default.statSync(path_1.default.join(PHOTOS_DIR, f));
        totalSize += stat.size;
        const userId = f.split('_')[0] || 'unknown';
        byUser[userId] = (byUser[userId] || 0) + 1;
    });
    return { totalPhotos: photos.length, totalSize, byUser };
}
