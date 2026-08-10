# tesktoday — LLM Chat (OpenRouter)

A minimal Node/Express app for the "LLM API Mastery" task:

- **`POST /chat`** — takes a message, calls the LLM through OpenRouter, returns
  the reply plus token usage.
- **Simple chat box** at `/` — one input, one button, one scroll log.
- **All backend activity logs to the server terminal** — every request, the
  upstream call, `prompt_tokens` / `completion_tokens` / `total_tokens`, latency,
  and errors.

---

## Requirements

- Node.js 18+
- An OpenRouter API key (<https://openrouter.ai>)

The official `openai` SDK is used with `baseURL` pointed at OpenRouter, so no
extra dependencies are needed to switch providers.

---

## Setup

```bash
npm install
```

Create a `.env` file in the project root:

```
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=openai/gpt-4o-mini
PORT=3000
```

- `OPENROUTER_API_KEY` — **required**. Server refuses to start without it.
- `OPENROUTER_MODEL` — optional, defaults to `openai/gpt-4o-mini`.
- `PORT` — optional, defaults to `3000`.

> `.env` is git-ignored. Never commit it.

---

## Run

```bash
npm start
```

Open <http://localhost:3000> and type a message.

The chat box shows the LLM reply. **Watch the server terminal** — you'll see
one line per stage of the request:

```
[ts] INFO server listening    {"url":"http://localhost:3000"}
[ts] INFO POST /chat          {"bytes":5,"message":"hello"}
[ts] INFO calling openrouter  {"model":"openai/gpt-4o-mini","temperature":0,"message_preview":"hello"}
[ts] INFO openrouter response {"latency_ms":1173,"prompt_tokens":8,"completion_tokens":9,"total_tokens":17,"finish_reason":"stop"}
```

---

## API

### `POST /chat`

Request:
```json
{ "message": "Say hello" }
```

Success (`200`):
```json
{
  "response": "Hello!",
  "tokens": { "prompt": 10, "completion": 2, "total": 12 },
  "latency_ms": 843
}
```

Validation error (`400`) — missing/empty/non-string `message`:
```json
{ "error": "Body must be { \"message\": \"<non-empty string>\" }" }
```

Upstream error (`4xx` / `5xx`) — bad key, network failure, model error:
```json
{ "error": "<message from OpenRouter or network layer>" }
```

The server never crashes on a bad request or upstream failure.

---

## Try it from the terminal

Success:
```bash
curl -s -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Say the single word: pong"}'
```

Validation error:
```bash
curl -s -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## Project structure

```
.
├── server.js         # Express app: POST /chat + serves the chat box
├── llm.js            # OpenRouter client + chat() wrapper, logs tokens
├── eventBus.js       # Shared logger used by server.js and llm.js
├── public/
│   └── index.html    # Simple chat box (plain HTML/CSS/JS, no framework)
├── .env              # API key + config (git-ignored)
├── .gitignore
├── package.json
└── README.md
```

---

## Common pitfalls (from the task spec)

- **Do not commit `.env`** — already in `.gitignore`.
- **Read `usage` from the API response** — it lives on the same object as
  `choices`; handled in `llm.js`.
- **Never let a bad call crash the server** — the `/chat` handler wraps the
  upstream call in `try/catch` and returns a proper HTTP error, then keeps
  serving.

---

## Notes on OpenRouter vs OpenAI

The official `openai` SDK is used, but pointed at OpenRouter:

```js
new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
});
```

OpenRouter model names are namespaced (`openai/gpt-4o-mini`,
`anthropic/claude-3.5-sonnet`, etc.). Change `OPENROUTER_MODEL` in `.env` to
switch models without touching code.
