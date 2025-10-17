import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WHATSAPP_HOST_NUMBER = (process.env.WHATSAPP_HOST_NUMBER || '212661044288').replace(/\D/g, '');
const WHATSAPP_TEMPLATE_NAME = process.env.WHATSAPP_TEMPLATE_NAME || 'hello_world';
const WHATSAPP_TEMPLATE_LANG = process.env.WHATSAPP_TEMPLATE_LANG || 'fr';

app.post('/api/whatsapp/send', async (req, res) => {
  try {
    const { to, message } = req.body || {};
    if (!to || !message) return res.status(400).json({ error: 'Missing to or message' });
    if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID) return res.status(500).json({ error: 'Missing server WhatsApp config' });

    // WhatsApp Cloud API endpoint
    const url = `https://graph.facebook.com/v20.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;

    // Utiliser un template pour garantir l'envoi hors fenêtre 24h
    const toNumber = to.replace(/\D/g, '');
    const payloadTemplate = {
      messaging_product: 'whatsapp',
      to: toNumber,
      type: 'template',
      template: {
        name: WHATSAPP_TEMPLATE_NAME,
        language: { code: WHATSAPP_TEMPLATE_LANG }
      }
    };

    let r = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payloadTemplate)
    });
    let data = await r.json();
    if (!r.ok) {
      console.error('WhatsApp send to client failed:', data);
      return res.status(r.status).json(data);
    }

    // Après template, envoyer le texte libre dans la fenêtre 24h
    try {
      const payloadText = {
        messaging_product: 'whatsapp',
        to: toNumber,
        type: 'text',
        text: { body: message }
      };
      const rt = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payloadText)
      });
      const dt = await rt.json();
      if (!rt.ok) console.error('Client text send failed:', dt);
    } catch (e) {
      console.error('Client text send exception:', e);
    }

    // Optionnel: notifier aussi l'hôte avec le même message
    try {
      if (WHATSAPP_HOST_NUMBER) {
        const payloadHost = {
          messaging_product: 'whatsapp',
          to: WHATSAPP_HOST_NUMBER,
          type: 'template',
          template: {
            name: WHATSAPP_TEMPLATE_NAME,
            language: { code: WHATSAPP_TEMPLATE_LANG }
          }
        };
        const rh = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payloadHost)
        });
        if (!rh.ok) {
          const hostErr = await rh.json();
          console.error('WhatsApp send to host failed:', hostErr);
        }

        // Puis envoyer le texte libre à l'hôte
        try {
          const payloadHostText = {
            messaging_product: 'whatsapp',
            to: WHATSAPP_HOST_NUMBER,
            type: 'text',
            text: { body: message }
          };
          const rht = await fetch(url, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payloadHostText)
          });
          if (!rht.ok) {
            const hostTextErr = await rht.json();
            console.error('Host text send failed:', hostTextErr);
          }
        } catch (e) {
          console.error('Host text send exception:', e);
        }
      }
    } catch {}

    res.json({ ok: true, data });
  } catch (e) {
    res.status(500).json({ error: 'Server error', details: String(e) });
  }
});

// Route pour servir index.html par défaut
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Site Ma Thèse accessible sur: http://localhost:${PORT}`);
  console.log(`📱 WhatsApp API: http://localhost:${PORT}/api/whatsapp/send`);
});


