// Pure analysis of LLM answers -> visibility metrics. Unit-tested in parse.test.mjs.

export function mentions(answer, term) {
  if (!answer || !term) return false;
  const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  return re.test(answer);
}

/**
 * @param {{brand:string, competitors:string[], results:{model:string,prompt:string,answer:string}[]}} input
 * results = one row per (model × prompt).
 */
export function analyze({ brand, competitors = [], results = [] }) {
  const entities = [brand, ...competitors];
  const total = results.length || 1;

  const tally = (term) => {
    const hits = results.filter((r) => mentions(r.answer, term));
    const byModel = {};
    for (const r of results) {
      byModel[r.model] ??= { hits: 0, total: 0 };
      byModel[r.model].total++;
      if (mentions(r.answer, term)) byModel[r.model].hits++;
    }
    return { term, mentions: hits.length, rate: +(hits.length / total).toFixed(2), byModel };
  };

  const brandStats = tally(brand);
  const competitorStats = competitors.map(tally).sort((a, b) => b.mentions - a.mentions);

  const totalEntityMentions = entities.reduce((s, e) => s + results.filter((r) => mentions(r.answer, e)).length, 0) || 1;
  const shareOfVoice = +(brandStats.mentions / totalEntityMentions).toFixed(2);

  // Prompts where the brand appears in NO model's answer = your visibility gaps.
  const prompts = [...new Set(results.map((r) => r.prompt))];
  const missingPrompts = prompts.filter(
    (p) => !results.some((r) => r.prompt === p && mentions(r.answer, brand))
  );

  return {
    brand: brandStats,
    competitors: competitorStats,
    shareOfVoice,
    missingPrompts,
    summary: {
      promptsTested: prompts.length,
      modelsTested: [...new Set(results.map((r) => r.model))].length,
      brandMentionRate: brandStats.rate,
    },
  };
}
