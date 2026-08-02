// src/handlers/messageHandler.ts
import { sendMessage } from '../api/telegramApi';
import { handlePhoto, handleMyPhotos, handleStats } from './photoHandler';

export async function handleMessage(update: any) {
  const message = update.message;
  if (!message) return;

  const chatId = message.chat.id;
  const userId = message.from.id;
  const text = message.text;

  // Обработка фото
  if (message.photo) {
    // Берём самое большое фото (последнее в массиве)
    const photo = message.photo[message.photo.length - 1];
    const fileId = photo.file_id;
    const caption = message.caption;

    await handlePhoto(chatId, userId, fileId, caption);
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
        await sendMessage(
          chatId,
          '👋 Привет! Отправьте мне фото, и я сохраню его с метаданными.',
          { reply_markup: keyboard }
        );
        break;

      case '/photos':
        await handleMyPhotos(chatId, userId);
        break;

      case '/stats':
        await handleStats(chatId);
        break;

      case '/help':
        await sendMessage(
          chatId,
          [
            '📋 *Команды:*',
            '',
            '/start — начать',
            '/photos — мои фото',
            '/stats — статистика',
            '/help — помощь',
            '',
            'Просто отправьте фото — и я сохраню его!',
          ].join('\n'),
          { parse_mode: 'Markdown' }
        );
        break;

      default:
        await sendMessage(chatId, 'Отправьте мне фото 📸 или напишите /help');
    }
  }
}