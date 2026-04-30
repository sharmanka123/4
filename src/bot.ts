import { Telegraf, Context, Markup } from 'telegraf';
import { loadUserData, saveUserData } from './storage.js';
import { UserData, Profile } from './types.js';

export function calculateBMR(weight: number, height: number, age: number, sex: 'male' | 'female'): number {
  if (sex === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

export function calculateTDEE(bmr: number, activity: 'low' | 'light' | 'medium' | 'high'): number {
  const factors = {
    low: 1.2,
    light: 1.375,
    medium: 1.55,
    high: 1.725
  };
  return bmr * factors[activity];
}

export function setupBot(token: string) {
  const bot = new Telegraf<Context>(token);

  // /start command
  bot.start((ctx) => {
    ctx.reply('Привіт! 👋 Я бот для підрахунку калорій.\nВикористовуй /set_profile, щоб налаштувати свій профіль.');
  });

  // /help command
  bot.help((ctx) => {
    ctx.reply('Доступні команди:\n/set_profile - Налаштувати дані профілю\n/my_profile - Переглянути свій профіль\n/help - Список команд');
  });

  // /set_profile command
  bot.command('set_profile', (ctx) => {
    const userId = ctx.from!.id;
    const userData: UserData = { state: 'waiting_age', tempProfile: {} };
    saveUserData(userId, userData);
    ctx.reply('Введіть свій вік (10-100):');
  });

  // /my_profile command
  bot.command('my_profile', (ctx) => {
    const userId = ctx.from!.id;
    const userData = loadUserData(userId);

    if (!userData.profile) {
      return ctx.reply('Ваш профіль ще не налаштований. Використовуйте /set_profile.');
    }

    const { age, height, weight, sex, activity, bmr, tdee } = userData.profile;
    const msg = `📋 *Ваш профіль:*\n\n` +
                `🎂 Вік: ${age}\n` +
                `📏 Зріст: ${height} см\n` +
                `⚖️ Вага: ${weight} кг\n` +
                `🚻 Стать: ${sex === 'male' ? 'Чоловік' : 'Жінка'}\n` +
                `⚡ Активність: ${activity}\n\n` +
                `🔥 *BMR:* ${bmr.toFixed(2)} ккал\n` +
                `🚀 *TDEE:* ${tdee.toFixed(2)} ккал`;
    
    ctx.replyWithMarkdown(msg);
  });

  // Message handler for conversation
  bot.on('text', async (ctx) => {
    const userId = ctx.from!.id;
    const userData = loadUserData(userId);
    const text = ctx.message.text.trim();

    if (userData.state === 'idle') return;

    switch (userData.state) {
      case 'waiting_age': {
        const age = parseInt(text);
        if (isNaN(age) || age < 10 || age > 100) {
          return ctx.reply('Будь ласка, введіть коректний вік (число від 10 до 100):');
        }
        userData.tempProfile!.age = age;
        userData.state = 'waiting_height';
        saveUserData(userId, userData);
        ctx.reply('Введіть свій зріст у см (100-250):');
        break;
      }

      case 'waiting_height': {
        const height = parseInt(text);
        if (isNaN(height) || height < 100 || height > 250) {
          return ctx.reply('Будь ласка, введіть коректний зріст (число від 100 до 250):');
        }
        userData.tempProfile!.height = height;
        userData.state = 'waiting_weight';
        saveUserData(userId, userData);
        ctx.reply('Введіть свою вагу у кг (30-300):');
        break;
      }

      case 'waiting_weight': {
        const weight = parseInt(text);
        if (isNaN(weight) || weight < 30 || weight > 300) {
          return ctx.reply('Будь ласка, введіть коректну вагу (число від 30 до 300):');
        }
        userData.tempProfile!.weight = weight;
        userData.state = 'waiting_sex';
        saveUserData(userId, userData);
        ctx.reply('Оберіть стать:', Markup.keyboard([['male', 'female']]).oneTime().resize());
        break;
      }

      case 'waiting_sex': {
        if (text !== 'male' && text !== 'female') {
          return ctx.reply('Будь ласка, оберіть варіант male або female:');
        }
        userData.tempProfile!.sex = text as 'male' | 'female';
        userData.state = 'waiting_activity';
        saveUserData(userId, userData);
        ctx.reply('Оберіть рівень активності:', Markup.keyboard([
          ['low', 'light'],
          ['medium', 'high']
        ]).oneTime().resize());
        break;
      }

      case 'waiting_activity': {
        const activities = ['low', 'light', 'medium', 'high'];
        if (!activities.includes(text)) {
          return ctx.reply('Будь ласка, оберіть один із варіантів (low, light, medium, high):');
        }
        
        const activity = text as Profile['activity'];
        const temp = userData.tempProfile!;
        const bmr = calculateBMR(temp.weight!, temp.height!, temp.age!, temp.sex!);
        const tdee = calculateTDEE(bmr, activity);

        const profile: Profile = {
          age: temp.age!,
          height: temp.height!,
          weight: temp.weight!,
          sex: temp.sex!,
          activity: activity,
          bmr: bmr,
          tdee: tdee
        };

        userData.profile = profile;
        userData.state = 'idle';
        userData.tempProfile = undefined;
        saveUserData(userId, userData);

        const resultMsg = `✅ Профіль збережено!\n\n` +
                          `🔥 Ваш BMR: ${bmr.toFixed(2)} ккал\n` +
                          `🚀 Ваш TDEE: ${tdee.toFixed(2)} ккал`;
        
        ctx.reply(resultMsg, Markup.removeKeyboard());
        break;
      }
    }
  });

  return bot;
}
