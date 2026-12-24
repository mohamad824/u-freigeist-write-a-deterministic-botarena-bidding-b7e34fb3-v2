// Strategy: adaptive shade - bid = cost + shade where shade fraction of surplus (ceiling-cost)
// adapts deterministically to capacity scarcity (capacityLeft vs order number remaining),
// order size efficiency (surplus per unit), and seat (seat 2 shades less to beat ties, seat 1 shades more);
// pass on low surplus-per-unit orders early to preserve capacity, bid aggressively late when capacity would
// otherwise expire; always clamp into (cost, ceiling].
const COST_PER = 3;

function readAll(): string {
  const fs = require("fs");
  return fs.readFileSync(0, "utf8");
}

const input = readAll();
const lines = input.trim().split(/\n/);
const n = parseInt(lines[0], 10);
const out: string[] = [];

for (let i = 0; i < n; i++) {
  const parts = lines[i + 1].trim().split(/\s+/);
  const order = parseInt(parts[0], 10);
  const size = parseInt(parts[1], 10);
  const ceiling = parseInt(parts[2], 10);
  const capLeft = parseInt(parts[3], 10);
  const seat = parseInt(parts[4], 10);

  const cost = COST_PER * size;
  if (size > capLeft || cost >= ceiling) {
    out.push("pass");
    continue;
  }
  const surplus = ceiling - cost;
  if (surplus <= 0) {
    out.push("pass");
    continue;
  }

  const remaining = n - i;
  const scarcity = capLeft > 0 ? Math.min(1, size / Math.max(1, capLeft)) : 1;
  const surplusPerUnit = surplus / size;

  // early low value: pass to preserve capacity
  if (remaining > 12 && surplusPerUnit < 2 && capLeft > size * 2) {
    out.push("pass");
    continue;
  }

  let frac = 0.35;
  if (scarcity > 0.5) frac -= 0.15;
  if (remaining <= 5) frac -= 0.1;
  if (remaining <= 2) frac -= 0.1;
  if (surplusPerUnit >= 4) frac += 0.1;
  if (seat === 2) frac -= 0.08;
  if (seat === 1) frac += 0.08;

  frac = Math.max(0.05, Math.min(0.9, frac));
  let shade = Math.round(surplus * frac);
  if (shade < 1) shade = 1;
  let bid = cost + shade;
  if (bid <= cost) bid = cost + 1;
  if (bid > ceiling) bid = ceiling;
  if (bid <= cost) {
    out.push("pass");
  } else {
    out.push(String(bid));
  }
}

process.stdout.write(out.join("\n") + (out.length ? "\n" : ""));
process.exit(0);
