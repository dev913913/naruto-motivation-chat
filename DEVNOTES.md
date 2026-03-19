# 🛠️ Dev Notes — Things to Remember

A personal reference file. Read this before making any changes to the project.

---

## 🔑 API Key Rules

- The Gemini API key lives ONLY in Vercel → Project Settings → Environment Variables
- Variable name must be exactly: `GEMINI_API_KEY` (case sensitive, no spaces)
- If you ever accidentally paste the key in code and push to GitHub → immediately go to aistudio.google.com → delete that key → generate a new one → update in Vercel
- The key is in both the global Vercel settings AND the project-specific settings. The project-specific one is what actually matters.

---

## 🔄 Deployment Rules

- GitHub `main` branch → auto-deploys to production on Vercel
- After changing ONLY environment variables in Vercel → you must manually redeploy (Vercel dashboard → Deployments → Redeploy)
- After changing any code file on GitHub → Vercel auto-deploys, no manual step needed
- All 3 deployments having the same commit SHA means Vercel redeployed without a code change (this is fine, but env vars may not have loaded)

---

## 🤖 Gemini Model Name

- Current working model: `gemini-2.5-flash`
- This is set inside `api/chat.js` in the fetch URL
- Google updates model names every few months — if responses suddenly break, this is the first thing to check
- Check valid model names at: https://aistudio.google.com
- History of model names tried: `gemini-1.5-flash` ❌ → `gemini-2.0-flash` ❌ → `gemini-2.5-flash` ✅

---

## 📊 Free Tier Limits (Gemini)

- 1,500 requests per day
- 1,000,000 tokens per day
- If the site goes viral and hits this limit, users will get errors
- Solution when needed: add rate limiting in `api/chat.js` or upgrade to paid plan

---

## 🗂️ What Each File Does

| File | What it does | When to edit |
|---|---|---|
| `index.html` | UI, styles, frontend JS | Changing looks, animations, prompts |
| `api/chat.js` | Backend, calls Gemini, holds system prompt | Changing Naruto's personality, model, token limit |
| `vercel.json` | Tells Vercel how to route `/api/*` requests | Rarely — only if adding new routes |
| `README.md` | Project documentation | When adding new features |
| `DEVNOTES.md` | This file | Keep updated as you learn new things |

---

## 🧠 Naruto Personality (System Prompt)

- Lives in `api/chat.js` at the top as `SYSTEM_PROMPT`
- Controls tone, phrases, length, style of responses
- Current settings: 4-6 sentences max, energetic, simple words, ends with a catchphrase
- `maxOutputTokens` is set to `1024` — don't go lower or responses get cut off
- `temperature` is `0.9` — higher = more creative/random, lower = more consistent

---

## 🐛 Debugging Checklist

If the site breaks, check in this order:

1. **Console error in browser?** → Open browser DevTools (F12) → Console tab → read the error
2. **500 error?** → Problem is in `api/chat.js` — check Gemini model name, check API key
3. **API key missing?** → Vercel → Project Settings → Environment Variables → confirm `GEMINI_API_KEY` exists
4. **Old code still running?** → Check if latest GitHub commit is reflected in Vercel Deployments tab
5. **Gemini not receiving requests?** → Check aistudio.google.com usage dashboard
6. **Still stuck?** → Ask Claude with the exact error message from the console

---

## 🛣️ Future Features Tracker

| Feature | Difficulty | Notes |
|---|---|---|
| Text-to-speech (Naruto voice) | Medium | Use ElevenLabs free tier, 10k chars/month |
| Rate limiting | Easy | Add counter in `api/chat.js` |
| Response history | Easy | Store in `localStorage` in `index.html` |
| New characters (Sasuke, Kakashi) | Easy | Add character selector, switch system prompt |
| Custom domain | Easy | Buy domain → connect in Vercel settings |
| Mobile improvements | Easy | CSS tweaks in `index.html` |
