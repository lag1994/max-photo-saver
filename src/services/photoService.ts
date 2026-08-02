// src/services/photoService.ts
import fs from 'fs';
import path from 'path';
import { downloadFile } from '../api/telegramApi';

const PHOTOS_DIR = path.join(__dirname, '../../photos');

// Создаём папку если нет
if (!fs.existsSync(PHOTOS_DIR)) {
  fs.mkdirSync(PHOTOS_DIR, { recursive: true });
}

export interface PhotoMetadata {
  fileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  uploadedAt: string;
  userId: string;
  chatId: string;
  caption?: string;
  fileId: string;
}

// Сохранить фото из сообщения
export async function savePhoto(
  fileId: string,
  userId: string,
  chatId: string,
  caption?: string,
): Promise<PhotoMetadata> {
  // Скачиваем файл
  const buffer = await downloadFile(fileId);

  // Генерируем имя
  const timestamp = Date.now();
  const fileName = `${userId}_${timestamp}.jpg`;
  const filePath = path.join(PHOTOS_DIR, fileName);

  // Сохраняем
  fs.writeFileSync(filePath, buffer);

  // Базовые метаданные
  const metadata: PhotoMetadata = {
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
  fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2));

  return metadata;
}

// Получить все фото пользователя
export function getUserPhotos(userId: string): PhotoMetadata[] {
  const files = fs.readdirSync(PHOTOS_DIR);
  return files
    .filter((f: string) => f.startsWith(userId) && f.endsWith('.json'))
    .map((f: string) => JSON.parse(fs.readFileSync(path.join(PHOTOS_DIR, f), 'utf-8')));
}

// Получить статистику
export function getStats(): { totalPhotos: number; totalSize: number; byUser: Record<string, number> } {
  const files = fs.readdirSync(PHOTOS_DIR);
  const photos = files.filter((f: string) => f.endsWith('.jpg'));
  const byUser: Record<string, number> = {};

  let totalSize = 0;
  photos.forEach((f: string) => {
    const stat = fs.statSync(path.join(PHOTOS_DIR, f));
    totalSize += stat.size;
    const userId = f.split('_')[0] || 'unknown';
    byUser[userId] = (byUser[userId] || 0) + 1;
  });

  return { totalPhotos: photos.length, totalSize, byUser };
}