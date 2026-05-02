import * as dotenv from 'dotenv';
import { setupBot } from './bot.js';
import { initDB } from './database.js';
import { setDatabase } from './storage.js';

dotenv.config();

const token = process.env.BOT_TOKEN;

if (!token) {
  console.error('Error: BOT_TOKEN is not defined in .env file');
  process.exit(1);
}

console.log('Starting bot...');

async function start() {
  const db = await initDB();
  setDatabase(db);

  const bot = setupBot(token!);

  bot.launch().then(() => {
    console.log('Bot is running...');
  }).catch(err => {
    console.error('Error launching bot:', err);
  });

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

start().catch(err => {
  console.error('Failed to start:', err);
});
