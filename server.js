import express from "express";
import { fileURLToPath } from "url";
import path from "path";
import { runPrompts } from "./lib/run.js";
import { analyze } from "./lib/parse.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/audit", async (req, res) => {
  try {
    const brand = String(req.body?.brand || "").trim();
    const competitors = (req.body?.competitors || []).map((s) => String(s).trim()).filter(Boolean);
    const prompts = (req.body?.prompts || []).map((s) => String(s).trim()).filter(Boolean).slice(0, 25);
    if (!brand || prompts.length === 0) return res.status(400).json({ error: "Provide a brand and at least one prompt." });

    const { results, mock } = await runPrompts({ brand, competitors, prompts });
    res.json({ mock, ...analyze({ brand, competitors, results }) });
  } catch (e) {
    res.status(500).json({ error: "Audit failed", detail: String(e) });
  }
});

const PORT = process.env.PORT || 3003;
// Only listen when run directly (local dev). On Vercel the app is imported.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(PORT, () => console.log(`ai-visibility-audit on :${PORT} (mock=${!!(process.env.MOCK_MODE || (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY))})`));
}
export default app;
