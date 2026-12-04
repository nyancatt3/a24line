
require('dotenv').config();

const express = require('express');
const multer = require('multer');
const path = require('path');

const app = express();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 15 * 1024 * 1024,
        files: 5
    }
});

app.use(express.json());
app.use(express.static(__dirname));

const BOT_TOKEN = process.env.BOT_TOKEN;
const GROUP_ID = process.env.GROUP_ID;

app.post('/api/application', upload.array('skillsFiles', 5), async (req, res) => {
    try {
        if (!BOT_TOKEN || !GROUP_ID) {
            return res.status(500).json({ error: 'Настройки бота не заполнены' });
        }

        const {
            nickname, age, skillsDescription, prototype,
            mbti, activity, aggression, username,
            codeWord, rulesAccepted
        } = req.body;

        if (rulesAccepted !== 'true' || 
            String(codeWord).trim().toLowerCase() !== 'лост') {
            return res.status(400).json({ error: 'Проверь правила и кодовое слово' });
        }

        const message = [
            '📩 НОВАЯ ЗАЯВКА — A24 LINE',
            '',
            `Псевдоним: ${nickname}`,
            `Возраст: ${age}`,
            `Навыки: ${skillsDescription || 'Не указаны'}`,
            `Прототип: ${prototype}`,
            `MBTI: ${mbti}`,
            `Активность: ${activity}/10`,
            `Агрессивность: ${aggression}/10`,
            `Юзер: ${username}`,
            '',
            'Правила подтверждены.'
        ].join('\n');

        const sendMessage = await fetch(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: GROUP_ID,
                    text: message
                })
            }
        );

        const result = await sendMessage.json();

        if (!result.ok) {
            throw new Error(result.description);
        }

        for (const file of (req.files || [])) {
            const form = new FormData();
            form.append('chat_id', GROUP_ID);
            form.append(
                'document',
                new Blob([file.buffer], { type: file.mimetype }),
                path.basename(file.originalname)
            );

            const response = await fetch(
                `https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`,
                { method: 'POST', body: form }
            );

            const fileResult = await response.json();

            if (!fileResult.ok) {
                throw new Error(fileResult.description);
            }
        }

        res.json({ success: true });

    } catch (error) {
        console.error('Ошибка отправки заявки:', error.message);
        res.status(500).json({ error: 'Не удалось отправить заявку. Попробуйте позже.' });
    }
});

app.listen(3000, () => {
    console.log('A24 LINE запущен: http://localhost:3000');
});