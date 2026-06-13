# AI Search Visibility Audit

Enter a brand + competitors + prompts → the app asks ChatGPT/Claude those prompts → reports mention rate, share-of-voice, and which prompts you're invisible for.

## Run
```bash
npm install
npm run dev        # MOCK_MODE — deterministic demo data, no keys
# open http://localhost:3003
npm test           # unit-tests the analysis (offline)
```
Real results:
```bash
OPENAI_API_KEY=... ANTHROPIC_API_KEY=... npm start
```

## Monetize
**Be the cheap one.** Incumbents are expensive (Profound $399+/mo, Peec ~$100+/mo). Sell a **one-time audit at $29** or **$19–29/mo** light tracking with Polar. Meter LLM calls — every scan costs you tokens.

## Honest notes (read before committing)
- This category is **crowded and funded** (Profound, Peec, Otterly, etc.). A one-day build only wins as the cheapest self-serve option, a one-time audit, or aimed at a single vertical.
- Add Perplexity + Google AI Overviews coverage to differentiate; cache results; cap prompts per scan.
