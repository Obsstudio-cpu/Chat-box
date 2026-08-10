require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { chat } = require('./llm');
const { emit } = require('./eventBus');

if (!process.env.OPENROUTER_API_KEY) {
  console.error('Missing OPENROUTER_API_KEY in .env');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/chat', async (req, res) => {
  const message = req.body && req.body.message;
  if (typeof message !== 'string' || !message.trim()) {
    emit('warn', 'bad request', { reason: 'message must be a non-empty string' });
    return res.status(400).json({ error: 'Body must be { "message": "<non-empty string>" }' });
  }

  emit('info', 'POST /chat', { bytes: Buffer.byteLength(message, 'utf8'), message });

  try {
    const { text, tokens, latency_ms } = await chat(message);
    res.json({ response: text, tokens, latency_ms });
  } catch (err) {
    const status = err.status || err.response?.status || 500;
    const detail = err.error?.message || err.message || 'Unknown error';
    emit('error', 'chat failed', { status, detail });
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: detail });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  emit('info', 'server listening', { url: `http://localhost:${port}` });
});
