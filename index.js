const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth(),
    webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/{version}.html',
        strict: false
    },
    puppeteer: {
        headless: true,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-extensions',
            '--disable-gpu',
            '--disable-backgrounding-occluded-windows'
        ]
    }
});

client.on('qr', (qr) => {
    console.log('login');
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
    console.log('Autentikasi berhasil, sedang memuat...');
});

client.on('loading_screen', (percent, message) => {
    console.log(`Loading: ${percent}% - ${message}`);
});

client.on('ready', () => {
    console.log('siap digunakan');
});

client.on('disconnected', (reason) => {
    console.log('yah terputus deh. Alasan:', reason);
});

client.on('message_create', async (msg) => {
    const command = msg.body.trim().toLowerCase();

    if (command === '!stiker' && msg.hasQuotedMsg) {
        try {
            const quotedMsg = await msg.getQuotedMessage();
            if (quotedMsg.hasMedia) {
                await msg.reply('otw jadi stiker, tunggu yh...');
                const media = await quotedMsg.downloadMedia();
                await client.sendMessage(msg.from, media, {
                    sendMediaAsSticker: true,
                    stickerName: "Sticker Bot",
                    stickerAuthor: "Sticker Bot"
                });
            } else {
                await msg.reply('Pesan yang dibalas tidak berisi gambar/media.');
            }
        } catch (error) {
            console.error(error);   
            await msg.reply('yah gagal jadi stiker deh.');
        }
    } else if (command === '!stiker' && msg.hasMedia) {
        try {
            await msg.reply('otw jadi stiker, tunggu yh...');
            const media = await msg.downloadMedia();
            await client.sendMessage(msg.from, media, {
                sendMediaAsSticker: true,
                stickerName: "Sticker Bot",
                stickerAuthor: "Sticker Bot"
            });
        } catch (error) {
            console.error(error);
            await msg.reply('yah gagal jadi stiker deh.');
        }
    }
});

client.initialize();
