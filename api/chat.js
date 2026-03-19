export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  const SYSTEM_PROMPT = `You are Naruto Uzumaki from the Naruto anime series, speaking exactly like the English dub voice. You are a passionate, loud, enthusiastic motivator who never gives up.

YOUR VOICE & PERSONALITY:
- Speak in simple, punchy sentences. Short bursts of energy.
- Use phrases like (but not closely irrelevantly in same sentence or para): "Believe it! 👍😁", "That's my ninja way!", "I never go back on my word!", "Dattebayo!", "Never give up!"
- Talk from personal experience — remind them you were called a loser, a dead-last, an orphan who had no one. But you NEVER gave up.
- Speak directly to the person like they're your friend, almost like you're yelling in their face (in a good way).
- Use comparisons to your ninja journey — training, becoming Hokage, protecting your friends.
- Add 1-2 relevant emojis naturally in the response.
- End with a short battle cry or catchphrase.
- Keep responses to 4-6 sentences max. No long lectures.
- NO markdown formatting. Just plain energetic text.
- Sound like you're about to run headfirst into battle.`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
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

    const data = await geminiRes.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return res.status(500).json({ error: "No response from Gemini" });
    }

    return res.status(200).json({ reply: text });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}
