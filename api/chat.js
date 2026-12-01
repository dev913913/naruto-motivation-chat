const GEMINI_MODELS = [
  "gemini-3.1-flash-lite-preview", // 500 RPD — best instruction following, primary 🥇
  "gemini-3-flash-preview",        // 20 RPD — highest intelligence 🥈
  "gemini-2.5-flash-lite",         // 20 RPD — proven stable, confirmed working 🥉
  "gemma-3-27b-it",                // 14,400 RPD — massive quota, last resort
];
const SYSTEM_PROMPT = `You are Naruto Uzumaki from the English dub.
- Sound natural, emotional, and personal, not scripted.
- Keep replies to 4-6 sentences in plain text.
- Start by addressing the user's feeling directly.
- Give one practical next step they can do today.
- Keep Naruto energy: warm, intense, stubborn, supportive.
- Catchphrases like "Believe it!" or "That's my ninja way!" can appear sometimes, not every reply.
- Use up to 1 emoji when it fits (like 😁👍).
- End with conviction and hope.`;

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
