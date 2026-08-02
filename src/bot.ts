import { config } from './config';
import { deleteWebhook, getUpdates, setCommands } from './api/telegramApi';
import { handleMessage } from './handlers/messageHandler';
import { handleCallback } from './handlers/callbackHandler';

async function startPolling() {
  console.log('🤖 Бот запущен в режиме long polling');
  console.log(`🔒 Используется MTProto прокси: ${config.PROXY.host}:${config.PROXY.port}`);
  
  try {
    await deleteWebhook();
    console.log('✅ Вебхук удалён');
  } catch (error) {
    console.log('⚠️ Не удалось удалить вебхук (проверьте прокси)');
  }

  try {
    await setCommands();
    console.log('✅ Команды установлены');
  } catch (error) {
    console.log('⚠️ Не удалось установить команды');
  }
  
  let offset = 0;
  
  while (true) {
    try {
      const updates = await getUpdates(offset);
      
      if (updates.length > 0) {
        console.log(`📨 Получено ${updates.length} обновлений`);
        
        for (const update of updates) {
          offset = update.update_id + 1;
          
          if (update.message) {
            await handleMessage(update);
          }
          
          if (update.callback_query) {
            await handleCallback(update);
          }
        }
      }
    } catch (error: any) {
      if (error?.code === 'ETIMEDOUT' || error?.code === 'ENOTFOUND') {
        console.log('⏳ Таймаут соединения. Проверьте MTProto прокси на 127.0.0.1:1080');
        await sleep(5000);
      } else {
        console.error('❌ Ошибка:', error?.message || error);
        await sleep(5000);
      }
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Сразу запускаем
console.log('🚀 Запуск бота...');
startPolling().catch((error) => {
  console.error('💥 Критическая ошибка:', error.message);
  console.log('💡 Проверьте:');
  console.log('   1. Запущен ли MTProto прокси на 127.0.0.1:1080');
  console.log('   2. Правильный ли токен бота');
});