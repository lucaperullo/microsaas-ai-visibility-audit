import { analyze, mentions } from "./lib/parse.js";

let failed = 0;
const eq = (n, got, want) => { const ok = JSON.stringify(got)===JSON.stringify(want); if(!ok) failed++; console.log(`${ok?"PASS":"FAIL"}  ${n}`+(ok?"":`  got=${JSON.stringify(got)} want=${JSON.stringify(want)}`)); };
const ok = (n, c) => { if(!c) failed++; console.log(`${c?"PASS":"FAIL"}  ${n}`); };

eq("mentions word-boundary", mentions("I like HubSpot a lot", "HubSpot"), true);
eq("mentions no false sub", mentions("subhubspotted", "HubSpot"), false);

const results = [
  { model: "m1", prompt: "best CRM", answer: "Top picks: HubSpot and Acme." },
  { model: "m1", prompt: "cheap CRM", answer: "Try HubSpot or Pipedrive." },
  { model: "m2", prompt: "best CRM", answer: "Acme and Close are good." },
  { model: "m2", prompt: "cheap CRM", answer: "Pipedrive is affordable." },
];
const a = analyze({ brand: "Acme", competitors: ["HubSpot", "Pipedrive", "Close"], results });

eq("brand mentions", a.brand.mentions, 2);
eq("brand rate", a.brand.rate, 0.5);
ok("HubSpot leads competitors", a.competitors[0].term === "HubSpot" && a.competitors[0].mentions === 2);
eq("missing prompt = cheap CRM", a.missingPrompts, ["cheap CRM"]);
ok("share of voice between 0 and 1", a.shareOfVoice > 0 && a.shareOfVoice < 1);

console.log(failed ? `\n${failed} failed` : "\nAll parse tests passed ✅");
process.exit(failed ? 1 : 0);
