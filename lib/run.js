// Runs each prompt across whichever model providers have API keys set.
// MOCK_MODE (or no keys) returns deterministic answers so the app is demoable.

async function askOpenAI(prompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", messages: [{ role: "user", content: prompt }] }),
  });
  const j = await res.json();
  return j?.choices?.[0]?.message?.content ?? "";
}

async function askAnthropic(prompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001", max_tokens: 1024, messages: [{ role: "user", content: prompt }] }),
  });
  const j = await res.json();
  return j?.content?.[0]?.text ?? "";
}

function mockAnswer(prompt, brand, competitors, modelSeed) {
  // Deterministic: brand appears on ~half the prompts; a competitor always appears.
  const hash = [...prompt].reduce((a, c) => a + c.charCodeAt(0), modelSeed);
  const showBrand = hash % 2 === 0;
  const comp = competitors[hash % Math.max(competitors.length, 1)] || "a competitor";
  return `For "${prompt}", popular options include ${comp}${showBrand ? `, ${brand},` : ""} and several others depending on budget and use case.`;
}

export async function runPrompts({ brand, competitors = [], prompts = [] }) {
  const providers = [];
  if (!process.env.MOCK_MODE && process.env.OPENAI_API_KEY) providers.push({ model: "gpt-4o-mini", fn: askOpenAI });
  if (!process.env.MOCK_MODE && process.env.ANTHROPIC_API_KEY) providers.push({ model: "claude-haiku", fn: askAnthropic });

  const results = [];
  if (providers.length === 0) {
    // Mock two "models" so share-of-voice has something to chew on.
    for (const model of ["gpt-4o-mini (mock)", "claude-haiku (mock)"]) {
      const seed = model.length;
      for (const prompt of prompts) results.push({ model, prompt, answer: mockAnswer(prompt, brand, competitors, seed) });
    }
    return { results, mock: true };
  }

  for (const { model, fn } of providers) {
    for (const prompt of prompts) {
      try { results.push({ model, prompt, answer: await fn(prompt) }); }
      catch (e) { results.push({ model, prompt, answer: "", error: String(e) }); }
    }
  }
  return { results, mock: false };
}
