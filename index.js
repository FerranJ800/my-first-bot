const http = require('http');
let PAIRING_CODE = "Inatengenezwa...";
let STATUS = "Bot inawaka...";
http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.end(`<h1>FERRAN JUNIOR XMD BOT</h1><h2>${STATUS}</h2><h1 style="font-size:32px; color:green;">PAIRING CODE: ${PAIRING_CODE}</h1><p><a href="/">Refresh</a></p>`);
}).listen(process.env.PORT || 3000);
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const PHONE = "255794491955";
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const sock = makeWASocket({ auth: state, logger: pino({level:'silent'}), browser: ["Chrome","Chrome","1.0"], syncFullHistory: false });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'open') { STATUS = "✅ IMEUNGANISHWA!"; PAIRING_CODE = "IMEFANIKIWA!"; }
    if (u.connection === 'close') { STATUS = "Imekatika, inajaribu tena..."; }
  });
  let tries = 0;
  async function tryPair() {
    if (sock.authState.creds.registered) { STATUS = "Tayari imeunganishwa"; return; }
    tries++;
    try {
      const code = await sock.requestPairingCode(PHONE);
      PAIRING_CODE = code; STATUS = "Ingiza hii code WhatsApp > Linked Devices > Link with phone number";
      console.log('CODE: ' + code);
    } catch(e) {
      STATUS = "Jaribio " + tries + " limefail: " + e.message + " - Inajaribu tena sekunde 10";
      PAIRING_CODE = "Bado... refresh baada ya sekunde 10";
      setTimeout(tryPair, 10000);
    }
  }
  setTimeout(tryPair, 8000);
  sock.ev.on('messages.upsert', async ({messages}) => {
    const msg = messages[0]; if(!msg.message) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
    if(text === ".ping") await sock.sendMessage(msg.key.remoteJid, {text: "Pong! FERRAN JUNIOR XMD BOT iko Live ✅🔥"});
    if(text === ".menu") await sock.sendMessage(msg.key.remoteJid, {text: "*FERRAN JUNIOR XMD BOT*\n\n.ping\n.menu"});
  });
}
start();
