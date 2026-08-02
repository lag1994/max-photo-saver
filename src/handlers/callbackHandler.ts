// src/handlers/callbackHandler.ts
import { answerCallbackQuery } from '../api/telegramApi';
import { handleMyPhotos, handleStats } from './photoHandler';

export async function handleCallback(update: any) {
  const callbackQuery = update.callback_query;
  if (!callbackQuery) return;

  const chatId = callbackQuery.message.chat.id;
  const userId = callbackQuery.from.id;
  const data = callbackQuery.data;
  const callbackId = callbackQuery.id;

  // Сначала отвечаем на callback (обязательно)
  await answerCallbackQuery(callbackId);

  // Обрабатываем команду
  switch (data) {
    case 'my_photos':
      await handleMyPhotos(chatId, userId);
      break;
    case 'stats':
      await handleStats(chatId);
      break;
  }
}