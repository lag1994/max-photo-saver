// src/handlers/photoHandler.ts
import { sendMessage } from '../api/telegramApi';
import { savePhoto, getStats, getUserPhotos } from '../services/photoService';

export async function handlePhoto(
  chatId: number,
  userId: number,
  fileId: string,
  caption?: string,
) {
  try {
    // Сохраняем фото
    const metadata = await savePhoto(fileId, userId.toString(), chatId.toString(), caption);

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

    await sendMessage(chatId, info.join('\n'), { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Ошибка сохранения фото:', error);
    await sendMessage(chatId, '❌ Ошибка при сохранении фото');
  }
}

export async function handleMyPhotos(chatId: number, userId: number) {
  const photos = getUserPhotos(userId.toString());

  if (photos.length === 0) {
    await sendMessage(chatId, 'У вас пока нет загруженных фото.');
    return;
  }

  const list = photos
    .slice(-5)
    .map(
      (p, i) =>
        `${i + 1}. ${new Date(p.uploadedAt).toLocaleString('ru')} — ${formatBytes(p.sizeBytes)}${p.caption ? ` — _${p.caption}_` : ''}`,
    )
    .join('\n');

  await sendMessage(
    chatId,
    `📸 *Ваши последние фото (${photos.length} всего):*\n\n${list}`,
    { parse_mode: 'Markdown' }
  );
}

export async function handleStats(chatId: number) {
  const stats = getStats();
  await sendMessage(
    chatId,
    [
      '📊 *Статистика:*',
      '',
      `📸 Всего фото: ${stats.totalPhotos}`,
      `💾 Общий размер: ${formatBytes(stats.totalSize)}`,
      `👥 Пользователей: ${Object.keys(stats.byUser).length}`,
    ].join('\n'),
    { parse_mode: 'Markdown' }
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}