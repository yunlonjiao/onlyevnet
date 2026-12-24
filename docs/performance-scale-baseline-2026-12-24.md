# 49B initial data-scale performance baseline (2026-12-24)

Scope: local Node benchmark of visitor snapshot preparation only. It does not
measure browser LCP/INP, network transfer, image decode, editor startup or
real-device performance. No performance optimization was added.

Script: `quality/scripts/measure-scale-matrix.mjs` (`npm run measure:scale-matrix`)
Report: `tools/visitor-scale-matrix-cost.json`

| Tier | Booths | Products | Images | Input | Snapshot | visitorSnapshot median | JSON stringify median |
|---|---:|---:|---:|---:|---:|---:|---:|
| small-gathering | 10 | 50 | 100 | 17.6KB | 17.7KB | 0.07ms | 0.03ms |
| small-only | 50 | 300 | 500 | 67.6KB | 67.6KB | 0.08ms | 0.07ms |
| medium-only | 150 | 1000 | 1500 | 205KB | 205KB | 0.38ms | 0.47ms |
| large-only | 300 | 3000 | 5000 | 572KB | 572KB | 1.02ms | 1.39ms |
| extreme | 500 | 10000 | 10000 | 1.78MB | 1.78MB | 3.61ms | 4.22ms |

Method: 5 runs per tier, synthetic project state passed through the real
`visitorSnapshot` (object contract pruning), then `JSON.stringify`.
Image URLs are placeholder strings; actual image bytes are not loaded.

Observation: data-plane snapshot conversion scales approximately linearly and
remained low at the extreme synthetic size (~3.6ms median). This does not prove
end-to-end browser/remote performance; browser render, worker upload, large
project boot and search/export remain to be measured with latency throttling and
realistic image payloads.
