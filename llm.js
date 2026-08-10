const OpenAI = require('openai');
const { emit } = require('./eventBus');

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
});

const MODEL = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';

async function chat(message) {
  emit('info', 'calling openrouter', { model: MODEL, temperature: 0, message_preview: message.slice(0, 80) });
  const startedAt = Date.now();

  const completion = await client.chat.completions.create({
    model: MODEL,
    temperature: 0,
    messages: [{ role: 'user', content: message }],
  });

  const latency_ms = Date.now() - startedAt;
  const text = completion.choices[0].message.content;
  const usage = completion.usage || {};
  const tokens = {
    prompt: usage.prompt_tokens ?? 0,
    completion: usage.completion_tokens ?? 0,
    total: usage.total_tokens ?? 0,
  };

  emit('info', 'openrouter response', {
    latency_ms,
    prompt_tokens: tokens.prompt,
    completion_tokens: tokens.completion,
    total_tokens: tokens.total,
    finish_reason: completion.choices[0].finish_reason,
  });

  return { text, tokens, latency_ms };
}

module.exports = { chat, MODEL };
