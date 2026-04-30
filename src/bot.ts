import { Telegraf, Context } from 'telegraf';

export function setupBot(token: string) {
  const bot = new Telegraf<Context>(token);

  // /start command
  bot.start((ctx) => {
    ctx.reply('Привіт! 👋 Я твій персональний помічник.\nЯ можу відповідати на твої повідомлення та допомагати з командами. Використовуй /help, щоб дізнатися більше!');
  });

  // /help command
  bot.help((ctx) => {
    ctx.reply('Доступні команди:\n/start - Почати роботу з ботом\n/help - Список усіх команд\n/info - Дізнатися інформацію про бота');
  });

  // Custom /info command
  bot.command('info', (ctx) => {
    ctx.reply('🤖 Цей бот створений як навчальний проект.\nВерсія: 1.0.0\nТехнології: Node.js, Telegraf');
  });

  // Text message handlers for specific words (no slash)
  bot.on('text', async (ctx, next) => {
    const text = ctx.message.text.toLowerCase();
    
    if (text === 'привіт' || text === 'hello' || text === 'hi') {
      return ctx.reply('Привіт! Радий тебе бачити. Чим можу допомогти? 😊');
    }
    
    if (text === 'help' || text === 'допомога') {
      return ctx.reply('Схоже, тобі потрібна допомога! Спробуй використати команду /help');
    }

    // Default response for any other message
    await ctx.reply(`Я отримав твоє повідомлення: ${ctx.message.text}`);
    return next();
  });

  return bot;
}
