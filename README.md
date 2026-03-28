# 🍥 Naruto's Dojo — Motivational Bot

A web app where you share your problem and Naruto Uzumaki fires back with motivation in his English dub voice. Built with HTML, Vercel Serverless Functions, and Google Gemini AI.

**Live site:** https://naruto-motivation-chat.vercel.app

---

## 🗂️ Project Structure

```
naruto-motivation-chat/
├── index.html        → Frontend (UI, styles, typewriter effect)
├── vercel.json       → Vercel routing config
├── api/
│   └── chat.js       → Serverless backend (calls Gemini API)
└── README.md         → This file
```

---

## ⚙️ How It Works

```
User types problem (index.html)
        ↓
POST request to /api/chat
        ↓
chat.js calls Gemini API with Naruto system prompt
        ↓
Gemini returns Naruto-style response
        ↓
Displayed with typewriter effect on screen
```

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, Vanilla JS |
| Backend | Vercel Serverless Function (Node.js) |
| AI | Google Gemini 2.5 Flash API |
| Hosting | Vercel |
| Repo | GitHub (auto-deploy on push) |

---

## 🔑 Environment Variables

Set this in Vercel project settings → Environment Variables:

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Google AI Studio API key |

**Never hardcode the API key in any file. Never commit it to GitHub.**

Get your free key at: https://aistudio.google.com

---

## 🔄 How to Update the Site

1. Edit any file in this repo on GitHub
2. Commit the change
3. Vercel auto-deploys in ~30 seconds

No manual redeployment needed.

---

## 🧠 Changing the AI Behavior

The Naruto personality is controlled by the **system prompt** inside `api/chat.js`. Edit that string to change how Naruto responds — tone, length, phrases, etc.

The current model is `gemini-2.5-flash`. If responses stop working in the future, check if Google has updated model names at https://aistudio.google.com.

---

## 📌 Known Limits

- Gemini free tier: **1,500 requests/day**, **1M tokens/day**
- No rate limiting on the site yet (planned for future)
- Response history is saved locally in the browser (not shared across devices)

---

## 🛣️ Planned Features

- [ ] Text-to-speech (Naruto voice using ElevenLabs)
- [ ] Rate limiting to prevent spam
- [ ] Response history in session
- [ ] Mobile UI improvements
- [ ] More characters (Sasuke mode? Kakashi mode?)
