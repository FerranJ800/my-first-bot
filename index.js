const http = require('http');
let PAIRING_CODE = "Inatengenezwa... Subiri sekunde 30 halafu refresh";
let STATUS = "Bot inawaka...";
http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.end(`<h1>FERRAN JUNIOR XMD BOT</h1><h2>${STATUS}</h2><h1 style="font-size:40px; color:green;">PAIRING CODE: ${PAIRING_CODE}</h1><p>WhatsApp > Linked Devices > Link with phone number</p><p><a href="/">Refresh</a></p>`);
}).listen(process.env.PORT || 3000);

const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const BOT_NAME = "FERRAN JUNIOR XMD BOT";
const PHONE = "255794491955";

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const sock = makeWASocket({ auth: state, printQRInTerminal: true, logger: pino({ level: 'silent' }) });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (update) => {
    if (update.connection === 'open') { STATUS = "✅ IMEUNGANISHWA!"; PAIRING_CODE = "IMEFANIKIWA!"; }
  });
  // Jaribu pairing kila sekunde 10 mpaka ifanikiwe
  setTimeout(async () => {
    if (sock.authState.creds.registered) { STATUS = "Tayari imeunganishwa"; return; }
    for (let i = 0; i < 5; i++) {
      try {
        const code = await sock.requestPairingCode(PHONE);
        PAIRING_CODE = code;
        STATUS = "Ingiza hii code kwenye WhatsApp yako";
        console.log('PAIRING CODE YAKO: ' + code);
        break;
      } catch (e) {
        console.log('Jaribio ' + (i+1) + ' limefail: ' + e.message);
        STATUS = "Inajaribu tena... jaribio " + (i+1);
        await new Promise(r => setTimeout(r, 10000));
      }
    }
  }, 5000);

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
    if (text === ".ping") await sock.sendMessage(msg.key.remoteJid, { text: `Pong! ${BOT_NAME} iko Live ✅🔥` });
    if (text === ".menu") await sock.sendMessage(msg.key.remoteJid, { text: `*${BOT_NAME}*\n\n👋 Karibu!\n\nCommands:\n.ping\n.menu` });
  });
}
start();
