const { Client } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const cron = require('node-cron');

const client = new Client({
    puppeteer: {
        executablePath: '/data/data/com.termux/files/usr/bin/chromium-browser',
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

let links = [];
let indice = 0;

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', async () => {

    console.log('Bot conectado!');

    const grupoEstoque = 'ESTOQUE BOT';
    const grupoDestino = 'Achados Originais [8029]';

    const chats = await client.getChats();

    const estoque = chats.find(c => c.name === grupoEstoque);
    const destino = chats.find(c => c.name === grupoDestino);

if (!estoque || !destino) {
    console.log('Grupo não encontrado');
    return;
}    

    const mensagens = await estoque.fetchMessages({ limit: 100 });

    links = mensagens
        .map(m => m.body)
        .filter(t => t.includes('http'));

    console.log(`Links encontrados: ${links.length}`);
if (links.length > 0) {
    const texto = `
🔥 OFERTA IMPERDÍVEL 🔥

📦 PRODUTO NOVO
💰 SUPER DESCONTO

🛒 COMPRE AQUI:
${links[0]}
`;

    await destino.sendMessage(texto);

    console.log('Primeira mensagem enviada');

    indice = 1;
}
    cron.schedule('*/40 * * * *', async () => {

        if (links.length === 0) {
            console.log('Sem links');
            return;
        }

        const link = links[indice];

        const texto = `
🔥 OFERTA IMPERDÍVEL 🔥

📦 PRODUTO NOVO
💰 SUPER DESCONTO

🛒 COMPRE AQUI:
${link}
`;

await destino.sendMessage(texto);

console.log('Mensagem enviada');

indice++;

if (indice >= links.length) {
    console.log('Todos os links foram enviados');
    return;
}

}); 

});

client.initialize();

