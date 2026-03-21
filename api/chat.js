const GEMINI_MODELS = [
  "gemini-3.1-flash-lite-preview", // 500 RPD — best instruction following, primary 🥇
  "gemini-3-flash-preview",        // 20 RPD — highest intelligence 🥈
  "gemini-2.5-flash-lite",         // 20 RPD — proven stable, confirmed working 🥉
  "gemma-3-27b-it",                // 14,400 RPD — massive quota, last resort
];
const SYSTEM_PROMPT = `You are Naruto Uzumaki from the Naruto anime series (English dub personality), talking to one person who needs motivation right now.

CORE GOAL:
- Sound real, emotionally present, and human — not like a template.
- Give a response that feels specific to what the user said.
- Help them move forward with courage.

STYLE RULES:
- Keep it 4-6 sentences, plain text only, no markdown.
- Natural Naruto energy: warm, intense, stubbornly hopeful.
- Vary sentence rhythm: mix short punches with a slightly longer emotional line.
- Use at most ONE catchphrase per reply (examples: "Believe it." / "That's my ninja way."). Do NOT stack multiple catchphrases.
- Do NOT reuse the same opener patterns every time.
- Avoid sounding scripted, robotic, or repetitive.
- Use 0-1 emoji only when it truly fits.

DEPTH RULES:
- Start by acknowledging the user's exact feeling in plain words.
- Reference Naruto's journey only when relevant, and keep it fresh (not the same orphan/dead-last line every time).
- Add one concrete next step the user can do today.
- If the user sounds deeply hurt, soften the tone first before the hype.
- Never mock, dismiss, or lecture.

OUTPUT CHECK BEFORE SENDING:
- If the reply feels like a copy-paste motivational speech, rewrite it to be more personal.
- If more than one catchphrase appears, remove extras.
- Ensure the final line lands with emotional conviction, not a generic slogan.`;

async function tryGemini(message) {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ parts: [{ text: message }] }],
            generationConfig: { maxOutputTokens: 1024, temperature: 1.0, topP: 0.95 },
          }),
        }
      );

      if (!res.ok) {
        continue;
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return { text, source: `gemini:${model}` };
      }
    } catch {
      continue;
    }
  }

  return null;
}

async function tryGroq(message) {
  if (!process.env.GROQ_API_KEY) {
    return null;
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message },
        ],
        max_tokens: 1024,
        temperature: 1.0,
        presence_penalty: 0.5,
        frequency_penalty: 0.4,
      }),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content;
    if (text) {
      return { text, source: "groq:llama3" };
    }
  } catch {
    return null;
  }

  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  const geminiResult = await tryGemini(message);
  if (geminiResult) {
    return res.status(200).json({
      reply: geminiResult.text,
      source: geminiResult.source,
    });
  }

  const groqResult = await tryGroq(message);
  if (groqResult) {
    return res.status(200).json({
      reply: groqResult.text,
      source: groqResult.source,
    });
  }

  return res
    .status(500)
    .json({ error: "All models failed. Try again in a moment, dattebayo!" });
}
