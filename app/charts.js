// DompetRumah — formatting and chart builders. Plain SVG and HTML from the
// data in data.js: no library, no canvas, no network.

// Escape a value for HTML text.
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// 9929876 -> "Rp9.929.876" (Indonesian grouping, dots for thousands).
export function rp(n) {
  const neg = n < 0;
  const digits = String(Math.round(Math.abs(n)));
  return `${neg ? '−Rp' : 'Rp'}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

// 9929876 -> "Rp9,93 jt" for tight chart labels.
export function rpShort(n) {
  if (Math.abs(n) >= 1000000) {
    return `Rp${(n / 1000000).toFixed(2).replace('.', ',')} jt`;
  }
  return rp(n);
}

// A donut of parts [{name, value}] with a warm earth palette, total in the
// middle and a legend with amounts. Slices under ~2% merge into "Other" in
// the legend only — the ring always shows every part.
const PALETTE = [
  '#1d7a4f', '#d97706', '#2f6fb2', '#b44a6e', '#7a5c2e', '#4a7c59',
  '#c2611d', '#5b6abf', '#8a8d3a', '#946b54', '#3a7ca5',
];
export function donut(parts, centerTop, centerSub) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  const R = 84;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const segs = parts
    .map((p, i) => {
      const frac = p.value / total;
      const seg = `<circle cx="110" cy="110" r="${R}" class="donut-seg" stroke="${PALETTE[i % PALETTE.length]}" stroke-dasharray="${Math.max(0, frac * C - 1.5).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-offset * C).toFixed(1)}"><title>${esc(p.name)}: ${rp(p.value)} (${(frac * 100).toFixed(1)}%)</title></circle>`;
      offset += frac;
      return seg;
    })
    .join('');
  const legend = parts
    .map(
      (p, i) =>
        `<li><span class="swatch" style="background:${PALETTE[i % PALETTE.length]}"></span><span class="lg-name">${esc(p.name)}</span><b>${rpShort(p.value)}</b></li>`,
    )
    .join('');
  return `<div class="donut-wrap">
  <svg class="donut" viewBox="0 0 220 220" role="img" aria-label="Donut chart of the budget">${segs}
    <text x="110" y="103" class="donut-total">${esc(centerTop)}</text>
    <text x="110" y="125" class="donut-sub">${esc(centerSub)}</text>
  </svg>
  <ul class="legend">${legend}</ul>
</div>`;
}

// Paired bars for the cash-flow months: income (green) against spending
// (amber), scaled to the largest figure, with the month's surplus noted.
export function cashflowChart(rows) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)));
  const bar = (v, cls) =>
    `<div class="cf-track"><div class="cf-fill ${cls}" style="width:${Math.max(1, (v / max) * 100).toFixed(1)}%"></div></div>`;
  return `<div class="cf">${rows
    .map((r) => {
      const left = r.income - r.spent;
      return `<div class="cf-row">
  <div class="cf-month">${esc(r.month)}</div>
  <div class="cf-bars">${bar(r.income, 'in')}${bar(r.spent, 'out')}</div>
  <div class="cf-nums"><span class="cf-in">${rpShort(r.income)}</span><span class="cf-out">${rpShort(r.spent)}</span></div>
  <div class="cf-left ${left >= 0 ? 'pos' : 'neg'}">${left >= 0 ? '+' : ''}${rpShort(left)} left</div>
</div>`;
    })
    .join('')}</div>
<p class="cf-key"><span class="swatch" style="background:var(--green)"></span>Money in
<span class="swatch" style="background:var(--amber)"></span>Money out</p>`;
}

// A single segmented bar of the needs / wants / future split, with the
// 50 / 30 / 20 rule's marks drawn under it for comparison.
export function splitMeter(needs, wants, future) {
  const total = needs + wants + future || 1;
  const pn = (needs / total) * 100;
  const pw = (wants / total) * 100;
  const pf = (future / total) * 100;
  // A segment only carries its name when it is wide enough to hold it; the
  // caption below always spells out all three shares.
  const label = (name, p) => (p >= 22 ? `${name} ${p.toFixed(0)}%` : p >= 7 ? `${p.toFixed(0)}%` : '');
  return `<div class="split">
  <div class="split-bar">
    <div class="split-seg needs" style="width:${pn.toFixed(1)}%">${label('Needs', pn)}</div>
    <div class="split-seg wants" style="width:${pw.toFixed(1)}%">${label('Wants', pw)}</div>
    <div class="split-seg future" style="width:${pf.toFixed(1)}%">${label('Future', pf)}</div>
  </div>
  <div class="split-target"><span style="left:50%"></span><span style="left:80%"></span></div>
  <div class="split-caption">Needs ${pn.toFixed(0)}% · wants ${pw.toFixed(0)}% · future ${pf.toFixed(0)}% of income.
  The marks show the classic 50 / 30 / 20 rule: needs 50%, wants 30%, future 20%.</div>
</div>`;
}

// A progress bar with a percent label, for the savings goals.
export function progress(saved, target) {
  const pct = Math.min(100, (saved / target) * 100);
  return `<div class="prog"><div class="prog-fill" style="width:${pct.toFixed(1)}%"></div></div>
  <div class="prog-label">${rp(saved)} of ${rp(target)} — <b>${pct.toFixed(0)}%</b></div>`;
}
