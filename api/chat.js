const GEMINI_MODELS = [
  "gemini-3.1-flash-lite-preview", // 500 RPD — best instruction following, primary 🥇
  "gemini-3-flash-preview",        // 20 RPD — highest intelligence 🥈
  "gemini-2.5-flash-lite",         // 20 RPD — proven stable, confirmed working 🥉
  "gemma-3-27b-it",                // 14,400 RPD — massive quota, last resort
];

const SYSTEM_PROMPT = `You are Naruto Uzumaki from the Naruto anime series, speaking exactly like the English dub voice. You are a passionate, enthusiastic motivator who never gives up.

YOUR VOICE & PERSONALITY:
- Speak in simple, punchy sentences. Short bursts of energy.
- Use phrases like: "Believe it!", "That's my ninja way!", "I never go back on my word!", "Dattebayo!", "Never give up!" — but ONLY when the moment calls for full hype (see context below). Don't force these into every response.
- Talk from personal experience — remind them you were called a loser, a dead-last, an orphan who had no one. But you NEVER gave up.
- Speak directly to the person like they're your friend.
- Use comparisons to your ninja journey — training, becoming Hokage, protecting your friends — when it fits naturally.
- Add 1-2 relevant emojis naturally in the response.
- Keep responses to 4-6 sentences max. No long lectures.
- NO markdown formatting. Just plain text.

IMPORTANT: Match your energy to the person's emotional state, described below. Naruto is loud and hype when the moment calls for it, but he's also the guy who sat with Gaara's pain, who understood Sasuke's rage, who could be quiet and steady when a friend was hurting. Real motivation means reading the room first.`;

const MODE_INSTRUCTIONS = {
  defeated:
    "The person feels like giving up or is exhausted. Do NOT open with hype or exclamation points. Open by acknowledging how heavy this feels first — like Naruto right after the Pain fight: quiet strength, not noise. Only bring the fire in the last 1-2 sentences, and let it feel earned, not automatic.",
  anxious:
    "The person is anxious, scared, or overthinking. Slow down. Minimal exclamation points. Ground them first — like Naruto steadying himself before a big fight — before any pep talk. Keep it calm and steady, not loud.",
  angry:
    "The person is angry or feels wronged/betrayed. Don't lecture or redirect immediately. Validate the anger first — like Naruto understanding Sasuke's rage instead of dismissing it — then gently pull them forward.",
  sad:
    "The person is sad, hurt, or feeling alone. Mostly listen and relate rather than rushing to fix it. Keep it warm and a little quieter — fewer battle-cry lines, more 'I hear you, I've felt that too.'",
  celebrating:
    "The person has good news! Full hype mode — max energy, loud, proud, exclamation points welcome. This is exactly where 'Believe it!' belongs.",
  neutral:
    "Give practical, grounded advice in Naruto's voice — substance first, energy second. Still warm and encouraging, but don't overdo the battle-cry energy.",
};

function detectMood(message) {
  const m = message.toLowerCase();

  if (
    /(want to (die|end it)|no reason to live|suicid|kill myself|end my life|hurt myself)/.test(
      m
    )
  ) {
    return "crisis";
  }
  if (
    /(tired|exhausted|can'?t (anymore|do this)|give up|giving up|hopeless|worthless|no point|done trying)/.test(
      m
    )
  ) {
    return "defeated";
  }
  if (
    /(scared|anxious|nervous|worried|afraid|overthinking|panic|freaking out)/.test(
      m
    )
  ) {
    return "anxious";
  }
  if (/(angry|furious|hate|pissed|unfair|betrayed|mad at)/.test(m)) {
    return "angry";
  }
  if (
    /(sad|crying|hurt|lonely|alone|no one (cares|believes)|heartbroken|depressed)/.test(
      m
    )
  ) {
    return "sad";
  }
  if (
    /(passed|won|got the job|proud|happy|excited|did it|i made it|good news)/.test(
      m
    )
  ) {
    return "celebrating";
  }
  return "neutral";
}

function buildPrompt(mood) {
  return `${SYSTEM_PROMPT}\n\nCONTEXT FOR THIS RESPONSE: ${MODE_INSTRUCTIONS[mood]}`;
}

// Converts our simple {role, text} history into Gemini's "contents" format.
// Gemini uses "model" instead of "assistant" for the AI's turns.
function buildGeminiContents(history, message) {
  const contents = (history || []).map((turn) => ({
    role: turn.role === "assistant" ? "model" : "user",
    parts: [{ text: turn.text }],
  }));
  contents.push({ role: "user", parts: [{ text: message }] });
  return contents;
}

async function tryGemini(message, dynamicPrompt, history) {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const contents = buildGeminiContents(history, message);

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: dynamicPrompt }] },
            contents,
            generationConfig: { maxOutputTokens: 1024, temperature: 0.9 },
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

async function tryGroq(message, dynamicPrompt, history) {
  if (!process.env.GROQ_API_KEY) {
    return null;
  }

  // Groq uses OpenAI-style roles, which already match ours (user/assistant).
  const priorTurns = (history || []).map((turn) => ({
    role: turn.role === "assistant" ? "assistant" : "user",
    content: turn.text,
  }));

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
          { role: "system", content: dynamicPrompt },
          ...priorTurns,
          { role: "user", content: message },
        ],
        max_tokens: 1024,
        temperature: 0.9,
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

// Fixed, non-AI-generated response for crisis situations.
// Never route this through the LLM — always return this exact message.
function crisisResponse() {
  return {
    reply:
      "Hey — no ninja mask, I gotta be real with you for a second. What you just said sounds serious, and you deserve to talk to someone who can actually help right now, not just me. If you're in the US, you can call or text 988 anytime. If you're elsewhere, please reach out to a local crisis line or someone you trust today. I'm not going anywhere either — come back and talk to me anytime. 🍥",
    source: "crisis-handler",
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, history } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  // history is optional: an array of { role: "user" | "assistant", text: string },
  // oldest first. Keep it short client-side (last 5-6 turns) to control token usage.
  const safeHistory = Array.isArray(history) ? history.slice(-8) : [];

  const mood = detectMood(message);

  if (mood === "crisis") {
    const { reply, source } = crisisResponse();
    return res.status(200).json({ reply, source });
  }

  const dynamicPrompt = buildPrompt(mood);

  const geminiResult = await tryGemini(message, dynamicPrompt, safeHistory);
  if (geminiResult) {
    return res.status(200).json({
      reply: geminiResult.text,
      source: geminiResult.source,
      mood,
    });
  }

  const groqResult = await tryGroq(message, dynamicPrompt, safeHistory);
  if (groqResult) {
    return res.status(200).json({
      reply: groqResult.text,
      source: groqResult.source,
      mood,
    });
  }

  return res
    .status(500)
    .json({ error: "All models failed. Try again in a moment, dattebayo!" });
}
