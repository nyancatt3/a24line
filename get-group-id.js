
require('dotenv').config();

const token = process.env.BOT_TOKEN;

async function main() {
    if (!token) {
        console.log('Не найден BOT_TOKEN в файле .env');
        return;
    }

    console.log('Ожидаю сообщение из группы...');

    let offset = 0;

    while (true) {
        const response = await fetch(
            `https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&timeout=30`
        );

        const data = await response.json();

        if (!data.ok) {
            console.log('Ошибка Telegram:', data.description);
            return;
        }

        for (const update of data.result) {
            offset = update.update_id + 1;

            const chat = update.message?.chat;

            if (chat && (chat.type === 'group' || chat.type === 'supergroup')) {
                console.log('ID ГРУППЫ:', chat.id);
                return;
            }
        }
    }
}

main().catch(console.error);
