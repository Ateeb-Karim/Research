// make-summary.mjs
// Builds results/summary.csv from results/raw.csv (no Lighthouse needed).
// Put this file in the same folder as run-lighthouse.mjs and run:
//   node make-summary.mjs

import fs from "node:fs";

const RAW = "results/raw.csv";
const OUT = "results/summary.csv";

const text = fs.readFileSync(RAW, "utf8").trim();
const [headerLine, ...dataLines] = text.split(/\r?\n/);
const cols = headerLine.split(",");
const idx = (name) => cols.indexOf(name);

const rows = dataLines
  .filter((l) => l.trim())
  .map((l) => {
    const c = l.split(",");
    return {
      app: c[idx("app")],
      page: c[idx("page")],
      condition: c[idx("condition")],
      fcp: Number(c[idx("fcp_ms")]),
      lcp: Number(c[idx("lcp_ms")]),
      tbt: Number(c[idx("tbt_ms")]),
      cls: Number(c[idx("cls")]),
      speedIndex: Number(c[idx("speed_index_ms")]),
      score: Number(c[idx("score")]),
    };
  });

const median = (values) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const groups = new Map();
for (const r of rows) {
  const key = `${r.app}|${r.page}|${r.condition}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(r);
}

const out = [
  "app,page,condition,n,fcp_median,fcp_min,fcp_max,lcp_median,lcp_min,lcp_max,tbt_median,tbt_min,tbt_max,speed_index_median,score_median",
];

for (const [key, list] of groups) {
  const [app, page, condition] = key.split("|");
  const stat = (f) => {
    const v = list.map((x) => x[f]);
    return [median(v), Math.min(...v), Math.max(...v)].map((n) => n.toFixed(1));
  };
  out.push(
    [
      app, page, condition, list.length,
      ...stat("fcp"), ...stat("lcp"), ...stat("tbt"),
      median(list.map((x) => x.speedIndex)).toFixed(1),
      median(list.map((x) => x.score)).toFixed(0),
    ].join(",")
  );
}

fs.writeFileSync(OUT, out.join("\n"));
console.log(`Read ${rows.length} runs from ${RAW}`);
console.log(`Wrote ${OUT} with ${groups.size} groups\n`);
console.log(out.join("\n"));
