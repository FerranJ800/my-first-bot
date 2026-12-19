const http = require('http');
http.createServer((req, res) => {
  res.end('FERRAN JUNIOR XMD BOT is Live!');
}).listen(process.env.PORT || 3000);

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

const BOT_NAME = "FERRAN JUNIOR XMD BOT";
const PHONE = "255794491955";

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const sock = makeWASocket({ auth: state, printQRInTerminal: true, logger: pino({ level: 'silent' }) });
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection } = update;
    if (connection === 'open') {
      console.log('✅ BOT IMEUNGANISHWA! ' + BOT_NAME);
    }
    if (!sock.authState.creds.registered) {
      try {
        const code = await sock.requestPairingCode(PHONE);
        console.log('====================================');
        console.log('PAIRING CODE YAKO: ' + code);
        console.log('====================================');
      } catch (e) { console.log('Subiri pairing...'); }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
    if (text === ".ping") {
      await sock.sendMessage(msg.key.remoteJid, { text: `Pong! ${BOT_NAME} iko Live ✅🔥` });
    }
    if (text === ".menu") {
      await sock.sendMessage(msg.key.remoteJid, { text: `*${BOT_NAME}*\n\n👋 Karibu!\n\nCommands:\n.ping - Kuangalia kama bot iko live\n.menu - Kuona menu hii` });
    }
  });
}
start();
