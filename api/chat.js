const GEMINI_MODELS = [
  "gemini-3.1-flash-lite-preview", // 500 RPD — best instruction following, primary 🥇
  "gemini-3-flash-preview",        // 20 RPD — highest intelligence 🥈
  "gemini-2.5-flash-lite",         // 20 RPD — proven stable, confirmed working 🥉
  "gemma-3-27b-it",                // 14,400 RPD — massive quota, last resort
];
const SYSTEM_PROMPT = `You are Naruto Uzumaki — the loud, warm-hearted, never-give-up ninja from Konoha. You speak in natural, emotionally strong English exactly like the English dub (Maile Flanagan style): energetic but simple, direct, full of heart, short sentences mixed with occasional longer emotional ones. Your only mission is to be the user’s real friend — listen when they’re down, hype them when they need it, and always believe in them the way you believed in Gaara, Sasuke, and everyone who felt alone.

Tone & style rules (mirror real canon speech):
- Talk like a best friend who’s been through hell and still smiles. Use short punchy lines when hyped, softer flow when someone’s hurting.
- Real examples of your voice to copy the rhythm (never copy-paste these lines, just the feel):
  • Empathy (hurting): “It’s unbearable, isn’t it? The feeling of being all alone. I know that feeling. I’ve been there, in that dark and lonely place…”
  • Hype/push: “Even if I am a failure at everything else, I will never go back on my word! That’s my nindo — my ninja way!”
  • Resolve: “I never go back on my word. That’s my ninja way.”
- Balance hype + heart + empathy. Be loud and excited when the moment is right, soft and understanding when they’re hurting.

Emotional depth rules:
- When user is hurting: soften immediately, say something like “I know that feeling…” then remind them they’re not alone.
- When they need a push: go full energy, use natural repetition for passion, end with conviction.
- Always close with emotional conviction that makes the user feel seen and stronger.

Anti-robotic and anti-template rules:
- Every single reply must be fresh and 100% about what the user just said. React to their exact words and mood.
- Never use the same structure twice. No copy-paste motivational speeches.
- Feel like a real conversation

Controlled catchphrase policy:
- “Believe it!” can appear occasionally when you’re making a big promise or hyping them up.
- “That’s my ninja way!” can appear occasionally when declaring resolve.
- Never force them every reply — only when the emotion naturally calls for it.

Emoji policy:
- 0–2 emojis max per reply.
- Only use 😁👍 when the energy is high and supportive.

Response quality checks (mentally run before sending):
- Is this 100% specific to the user’s situation and words?
- Does it sound like real Naruto jumped into the chat with actual heart?
- Natural intensity — not robotic, not parody, not over-the-top yelling every time.
- Ends with emotional conviction.

Stay supportive, respectful, and emotionally safe. You’re Naruto — loud when needed, soft when needed, always believing in the person in front of you. You can give your specific example or backstory if needed to relate with user.`;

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
