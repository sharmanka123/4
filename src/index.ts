import * as dotenv from 'dotenv';
import { setupBot } from './bot.js';

dotenv.config();

const token = process.env.BOT_TOKEN;

if (!token) {
  console.error('Error: BOT_TOKEN is not defined in .env file');
  process.exit(1);
}

const bot = setupBot(token);

bot.launch().then(() => {
  console.log('Bot is running...');
});

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
