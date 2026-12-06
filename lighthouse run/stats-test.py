"""
stats-tests.py
Mann-Whitney U tests comparing React (CSR) and Next.js (SSR) for each
page x condition, on LCP, FCP, products-visible and TBT.
Holm correction is applied over all tests together (4 metrics x 2 pages
x 2 conditions = 16 tests).

Usage (from the folder that contains results/raw.csv):
    python3 stats-tests.py                # reads results/raw.csv
    python3 stats-tests.py path/to/raw.csv

Outputs:
    results/stats.csv         full table (medians rounded half-up to 0.1 ms)
    results/stats_table.tex   LaTeX table to paste into the paper
"""
import sys
from decimal import Decimal, ROUND_HALF_UP

import numpy as np
import pandas as pd
from scipy.stats import mannwhitneyu

RAW = sys.argv[1] if len(sys.argv) > 1 else "results/raw.csv"
OUT_CSV = "results/stats.csv"
OUT_TEX = "results/stats_table.tex"

CSR, SSR = "react-csr", "nextjs-ssr"
PAGES = [("list", "List"), ("detail", "Detail")]
CONDS = [("unthrottled", "Unthrottled"), ("slow4g", "Slow 4G")]


def find_col(df, candidates, contains=()):
    """Find a column by exact (case-insensitive) name, then by substring."""
    lower = {c.lower(): c for c in df.columns}
    for cand in candidates:
        if cand.lower() in lower:
            return lower[cand.lower()]
    for c in df.columns:
        if any(k in c.lower() for k in contains):
            return c
    return None


def half_up(x, places=1):
    """Round half up (avoids the mixed rounding of Python's round())."""
    q = Decimal(1).scaleb(-places)
    return float(Decimal(str(round(float(x), 8))).quantize(q, rounding=ROUND_HALF_UP))


def holm(p):
    """Holm-Bonferroni adjusted p-values."""
    p = np.asarray(p, dtype=float)
    m = len(p)
    adj = np.empty(m)
    running = 0.0
    for rank, idx in enumerate(np.argsort(p)):
        running = max(running, (m - rank) * p[idx])
        adj[idx] = min(1.0, running)
    return adj


def fmt_p(p):
    return "$<0.001$" if p < 0.001 else f"{p:.3f}"


df = pd.read_csv(RAW)

# Locate the metric columns
lcp = find_col(df, ["lcp_ms"], ["lcp"])
fcp = find_col(df, ["fcp_ms"], ["fcp"])
vis = find_col(df, ["products_visible_ms"], ["visible"])
tbt = find_col(df, ["tbt_ms", "tbt", "total_blocking_time_ms",
                    "total_blocking_time"], ["tbt", "blocking"])

missing = [n for n, c in [("LCP", lcp), ("FCP", fcp),
                          ("products-visible", vis), ("TBT", tbt)] if c is None]
if missing:
    sys.exit(f"Could not find column(s) for: {', '.join(missing)}\n"
             f"Columns in {RAW}: {list(df.columns)}")

METRICS = [(lcp, "LCP"), (fcp, "FCP"), (vis, "Visible"), (tbt, "TBT")]
print("Using columns:", {label: col for col, label in METRICS})

rows = []
for col, mlabel in METRICS:
    for page, plabel in PAGES:
        for cond, clabel in CONDS:
            sub = df[(df["page"] == page) & (df["condition"] == cond)]
            a = sub[sub["app"] == CSR][col].dropna().to_numpy()
            b = sub[sub["app"] == SSR][col].dropna().to_numpy()
            if len(a) < 2 or len(b) < 2:
                continue
            if np.ptp(np.concatenate([a, b])) == 0:
                # every value identical (e.g. TBT = 0 in all runs): no difference
                u, p = len(a) * len(b) / 2, 1.0
            else:
                u, p = mannwhitneyu(a, b, alternative="two-sided")
            # rank-biserial correlation (= Cliff's delta).
            # Positive: CSR values tend to be larger, i.e. SSR is faster.
            r = 2 * u / (len(a) * len(b)) - 1
            rows.append(dict(
                metric=mlabel, page=plabel, condition=clabel,
                n_csr=len(a), n_ssr=len(b),
                median_csr=half_up(np.median(a)),
                median_ssr=half_up(np.median(b)),
                U=u, p=p, r=r,
            ))

res = pd.DataFrame(rows)
res["p_holm"] = holm(res["p"].to_numpy())  # correction over all tests together
res.to_csv(OUT_CSV, index=False)

lines = [
    r"\begin{table}[t]",
    r"\caption{Mann-Whitney U tests, CSR vs SSR (Holm-adjusted $p$; $r$ = rank-biserial correlation, positive when SSR is faster)}",
    r"\label{tab:stats}",
    r"\centering",
    r"\footnotesize",
    r"\setlength{\tabcolsep}{3pt}",
    r"\begin{tabular}{@{}lllrrr@{}}",
    r"\toprule",
    r"Metric & Page & Condition & $U$ & $p_{\mathrm{adj}}$ & $r$ \\",
    r"\midrule",
]
for _, x in res.iterrows():
    lines.append(
        f"{x.metric} & {x.page} & {x.condition} & {x.U:.0f} & {fmt_p(x.p_holm)} & {x.r:+.2f} \\\\"
    )
lines += [r"\bottomrule", r"\end{tabular}", r"\end{table}"]
with open(OUT_TEX, "w") as f:
    f.write("\n".join(lines) + "\n")

pd.set_option("display.width", 220)
print(res.round({"p": 4, "p_holm": 4, "r": 3}).to_string(index=False))
print(f"\nTests run: {len(res)} (Holm applied over all of them)")

# Handy facts for the paper: how many runs had TBT exactly 0
tbt_all = df[tbt].dropna()
print(f"TBT exactly 0 in {(tbt_all == 0).sum()} of {len(tbt_all)} runs "
      f"({100 * (tbt_all == 0).mean():.1f}%); max TBT = {tbt_all.max():.1f} ms")

print(f"\nWrote {OUT_CSV} and {OUT_TEX}")
