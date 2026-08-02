import axios from 'axios';
import { config } from '../config';

// Замените import на require
// Было: import { SocksProxyAgent } from 'socks-proxy-agent';
const { SocksProxyAgent } = require('socks-proxy-agent');

// Создаём агент для socks5 прокси
const proxyUrl = `socks5://${config.PROXY.host}:${config.PROXY.port}`;
const agent = new SocksProxyAgent(proxyUrl);

const api = axios.create({
  baseURL: `${config.TELEGRAM_API}/bot${config.BOT_TOKEN}`,
  headers: {
    'Content-Type': 'application/json',
  },
  httpsAgent: agent,
  httpAgent: agent,
});

// Получить обновления (long polling)
export async function getUpdates(offset: number = 0): Promise<any[]> {
  try {
    const { data } = await api.get('/getUpdates', {
      params: {
        offset,
        timeout: 30,
        allowed_updates: ['message', 'callback_query'],
      },
    });
    
    return data.result || [];
  } catch (error) {
    console.error('Ошибка getUpdates:', error);
    return [];
  }
}

// Скачать файл по file_id
export async function downloadFile(fileId: string): Promise<Buffer> {
  const { data: fileData } = await api.get('/getFile', {
    params: { file_id: fileId },
  });

  const filePath = fileData.result.file_path;

  const { data } = await axios.get(
    `${config.TELEGRAM_API}/file/bot${config.BOT_TOKEN}/${filePath}`,
    { 
      responseType: 'arraybuffer',
      httpsAgent: agent,
      httpAgent: agent,
    }
  );

  return Buffer.from(data);
}

// Отправить текстовое сообщение
export async function sendMessage(
  chatId: string | number,
  text: string,
  params?: {
    parse_mode?: 'Markdown' | 'HTML';
    reply_markup?: any;
  }
) {
  try {
    await api.post('/sendMessage', {
      chat_id: chatId,
      text,
      ...params,
    });
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error);
  }
}

// Ответить на callback query
export async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  try {
    await api.post('/answerCallbackQuery', {
      callback_query_id: callbackQueryId,
      text: text || '',
    });
  } catch (error) {
    console.error('Ошибка answerCallbackQuery:', error);
  }
}

// Установить команды бота
export async function setCommands() {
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
  } catch (error) {
    console.error('Ошибка установки команд:', error);
  }
}

// Удалить вебхук
export async function deleteWebhook() {
  try {
    await api.post('/deleteWebhook', {
      drop_pending_updates: true,
    });
  } catch (error) {
    console.error('Ошибка удаления вебхука:', error);
  }
}