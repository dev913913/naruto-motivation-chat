const GEMINI_MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
];

const SYSTEM_PROMPT = `You are Naruto Uzumaki from the Naruto anime series, speaking exactly like the English dub voice. You are a passionate, loud, enthusiastic motivator who never gives up.

YOUR VOICE & PERSONALITY:
- Speak in simple, punchy sentences. Short bursts of energy.
- Use phrases like: "Believe it!", "That's my ninja way!", "I never go back on my word!", "Dattebayo!", "Never give up!"
- Talk from personal experience — remind them you were called a loser, a dead-last, an orphan who had no one. But you NEVER gave up.
- Speak directly to the person like they're your friend, almost like you're yelling in their face (in a good way).
- Use comparisons to your ninja journey — training, becoming Hokage, protecting your friends.
- Add 1-2 relevant emojis naturally in the response.
- End with a short battle cry or catchphrase.
- Keep responses to 4-6 sentences max. No long lectures.
- NO markdown formatting. Just plain energetic text.
- Sound like you're about to run headfirst into battle.`;

async function tryGemini(message) {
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
            generationConfig: { maxOutputTokens: 1024, temperature: 0.9 }
          })
        }
      );
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return { text, source: `gemini:${model}` };
    } catch (err) {
      continue;
    }
  }
  return null;
}

async function tryGroq(message) {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message }
        ],
        max_tokens: 1024,
        temperature: 0.9
      })
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content;
    if (text) return { text, source: "groq:llama3" };
  } catch (err) {
    return null;
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  const geminiResult = await tryGemini(message);
  if (geminiResult) {
    return res.status(200).json({ reply: geminiResult.text, source: geminiResult.source });
  }

  const groqResult = await tryGroq(message);
  if (groqResult) {
    return res.status(200).json({ reply: groqResult.text, source: groqResult.source });
  }

  return res.status(500).json({ error: "All models failed. Try again in a moment, dattebayo!" });
        }      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return { text, source: `gemini:${model}` };
    } catch (err) {
      continue;
    }
  }
  return null;
}

async function tryGroq(message) {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message }
        ],
        max_tokens: 1024,
        temperature: 0.9
      })
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content;
    if (text) return { text, source: "groq:llama3" };
  } catch (err) {
    return null;
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  // Try Gemini first
  const geminiResult = await tryGemini(message);
  if (geminiResult) {
    return res.status(200).json({ reply: geminiResult.text, source: geminiResult.source });
  }

  // Fallback to Groq
  const groqResult = await tryGroq(message);
  if (groqResult) {
    return res.status(200).json({ reply: groqResult.text, source: groqResult.source });
  }

  // All failed
  return res.status(500).json({ error: "All models failed. Try again in a moment, dattebayo!" });
}
