const TelegramBot = require('node-telegram-bot-api');
const fetch = require('node-fetch');

// Configuration from environment variables
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '6706048508:AAFTvnY6Z2dxQVFWb5w0XXVKRYLBEHrXWAM';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '-1003809082245';
const VK_ACCESS_TOKEN = process.env.VK_ACCESS_TOKEN || '';
const VK_USER_ID = process.env.VK_USER_ID || ''; // smolyaninovchef
const EMAIL_API_KEY = process.env.EMAIL_API_KEY || '';
const EMAIL_TO = process.env.EMAIL_TO || 'smolyaninovchef@vk.com';

// Initialize Telegram Bot
const telegramBot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false });

/**
 * Send message to Telegram
 */
async function sendToTelegram(message) {
    try {
        await telegramBot.sendMessage(TELEGRAM_CHAT_ID, message, {
            parse_mode: 'HTML',
            disable_web_page_preview: true
        });
        console.log('Message sent to Telegram successfully');
        return { success: true, platform: 'telegram' };
    } catch (error) {
        console.error('Error sending to Telegram:', error);
        throw error;
    }
}

/**
 * Send message to VK
 */
async function sendToVK(message) {
    if (!VK_ACCESS_TOKEN) {
        console.warn('VK_ACCESS_TOKEN not configured');
        return { success: false, platform: 'vk', error: 'VK not configured' };
    }

    try {
        const url = 'https://api.vk.com/method/messages.send';
        const params = new URLSearchParams({
            user_id: VK_USER_ID,
            message: message,
            random_id: Math.floor(Math.random() * 1000000),
            access_token: VK_ACCESS_TOKEN,
            v: '5.131'
        });

        const response = await fetch(`${url}?${params}`);
        const data = await response.json();

        if (data.response) {
            console.log('Message sent to VK successfully');
            return { success: true, platform: 'vk' };
        } else {
            throw new Error(data.error?.error_msg || 'VK API error');
        }
    } catch (error) {
        console.error('Error sending to VK:', error);
        throw error;
    }
}

/**
 * Send email notification
 */
async function sendEmail(orderData) {
    if (!EMAIL_API_KEY) {
        console.warn('EMAIL_API_KEY not configured');
        return { success: false, platform: 'email', error: 'Email not configured' };
    }

    try {
        // Using a generic email service API (e.g., SendGrid, Mailgun)
        // This is a placeholder - adjust based on your email provider
        const subject = `Новая заявка от ${orderData.name}`;
        const htmlContent = `
            <h2>Новая заявка на визуализацию блюд</h2>
            <p><strong>Имя:</strong> ${orderData.name}</p>
            <p><strong>Способ связи:</strong> ${orderData.contactMethod}</p>
            <p><strong>Контакт:</strong> ${orderData.contactValue}</p>
            <p><strong>Тип бизнеса:</strong> ${orderData.businessType}</p>
            <p><strong>Описание задачи:</strong></p>
            <p>${orderData.message || 'Не указано'}</p>
            <hr>
            <p><em>NEURAL_ARCHITECT_PREMIUM++</em></p>
        `;

        // Example for SendGrid (adjust based on your provider)
        /*
        const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${EMAIL_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                personalizations: [{
                    to: [{ email: EMAIL_TO }]
                }],
                from: { email: 'noreply@yourdomain.com' },
                subject: subject,
                content: [{
                    type: 'text/html',
                    value: htmlContent
                }]
            })
        });
        */

        console.log('Email prepared (API not configured)');
        return { success: true, platform: 'email', note: 'Email API not configured' };
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}

/**
 * Format order message
 */
function formatOrderMessage(data) {
    const businessTypes = {
        'self-employed': 'Самозанятый',
        'small': 'Малый бизнес',
        'medium': 'Средний бизнес',
        'large': 'Крупный бизнес'
    };

    const contactMethods = {
        'telegram': 'Telegram',
        'vk': 'ВКонтакте',
        'email': 'Email'
    };

    return `
🍽️ <b>НОВАЯ ЗАЯВКА НА ВИЗУАЛИЗАЦИЮ</b>

👤 <b>Имя:</b> ${data.name}
📱 <b>Способ связи:</b> ${contactMethods[data.contactMethod]}
💬 <b>Контакт:</b> ${data.contactValue}
🏢 <b>Тип бизнеса:</b> ${businessTypes[data.businessType] || data.businessType}

📝 <b>Описание задачи:</b>
${data.message || 'Не указано'}

⏰ <b>Дата:</b> ${new Date().toLocaleString('ru-RU')}

#заказ #NEURAL_ARCHITECT_PREMIUM++
    `.trim();
}

/**
 * Main handler for Netlify Function
 */
exports.handler = async (event, context) => {
    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    // Handle preflight requests
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true })
        };
    }

    // Only accept POST requests
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ success: false, message: 'Method not allowed' })
        };
    }

    try {
        // Parse request body
        const data = JSON.parse(event.body);

        // Validate required fields
        const requiredFields = ['name', 'contactMethod', 'contactValue'];
        for (const field of requiredFields) {
            if (!data[field]) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ 
                        success: false, 
                        message: `Поле "${field}" обязательно для заполнения` 
                    })
                };
            }
        }

        // Format message
        const message = formatOrderMessage(data);

        // Send to Telegram (primary channel)
        const telegramResult = await sendToTelegram(message);

        // Optionally send to other channels
        const results = [telegramResult];

        // Send to VK if specified or as backup
        if (data.contactMethod === 'vk' || process.env.SEND_TO_VK === 'true') {
            try {
                const vkResult = await sendToVK(message.replace(/<[^>]*>/g, '')); // Remove HTML tags for VK
                results.push(vkResult);
            } catch (error) {
                console.warn('Failed to send to VK:', error);
            }
        }

        // Send email notification
        try {
            const emailResult = await sendEmail(data);
            results.push(emailResult);
        } catch (error) {
            console.warn('Failed to send email:', error);
        }

        // Store in database (if needed - using simple JSON file for now)
        // See db.js for database logic

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ 
                success: true, 
                message: 'Заявка успешно отправлена',
                results: results
            })
        };

    } catch (error) {
        console.error('Error processing order:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ 
                success: false, 
                message: 'Ошибка при обработке заявки. Попробуйте позже.' 
            })
        };
    }
};
