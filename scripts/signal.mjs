// "A year in signal": contributions as a 3D skyline on a glass slab.
import { Card, C, n, width } from "./lib.mjs";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LANG_COLORS = [C.cream, C.peach, C.apricot, C.deep, "#7d5531", "#4d3a28"];

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => {
  const [x, y] = [a, b].map((c) => parseInt(c.slice(i, i + 2), 16));
  return Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
}).join("");
const ramp = (t) => t < 0.5 ? mix(C.deep, C.apricot, t * 2) : mix(C.apricot, C.cream, t * 2 - 1);

export function summarise(user) {
  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  let run = 0, streak = 0;
  for (const d of days) { run = d.contributionCount ? run + 1 : 0; streak = Math.max(streak, run); }
  const size = {};
  for (const r of user.repositories.nodes)
    for (const { size: s, node } of r.languages.edges)
      // Notebook sizes are mostly embedded output, so they would drown out the code.
      if (node.name !== "Jupyter Notebook") size[node.name] = (size[node.name] ?? 0) + s;
  const all = Object.values(size).reduce((a, b) => a + b, 0);
  const top = Object.entries(size).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, s]) => ({ name, share: s / all }));
  top.push({ name: "Other", share: 1 - top.reduce((a, b) => a + b.share, 0) });
  return {
    weeks: cal.weeks, total: cal.totalContributions, streak,
    active: days.filter((d) => d.contributionCount).length,
    busiest: Math.max(...days.map((d) => d.contributionCount)),
    langs: top,
  };
}

export function signalCard(d, small = false) {
  const W = small ? 400 : 880, H = small ? 520 : 480, pad = small ? 24 : 36;
  const c = new Card(W, H, {
    title: `${d.total} GitHub contributions in the last year`,
    glow: [[W * 0.62, small ? 300 : 250, W * 0.55, 190, C.apricot, 0.2]],
  });

  // Figures
  const num = d.total.toLocaleString("en-US");
  c.accent(num, pad, small ? 66 : 82, { f: "x", size: small ? 46 : 56, track: -0.6 });
  c.text("contributions in the last year", pad, small ? 92 : 110, { size: 16, fill: C.muted });
  const facts = [[d.active, "active days"], [d.busiest, "busiest day"], [`${d.streak} days`, "longest streak"]];
  if (small) facts.forEach(([v, l], i) => {
    const x = pad + i * 120;
    c.text(String(v), x, 132, { f: "b", size: 22 });
    c.text(l, x, 152, { size: 13.5, fill: C.muted });
  });
  if (small) c.text("Daily activity over the last six months", pad, 196, { size: 13.5, fill: C.dim });
  else facts.reverse().reduce((x, [v, l]) => {
    const w = Math.max(width(l, "r", 14.5), 40);
    c.text(String(v), x - w, 78, { f: "b", size: 28 });
    c.text(l, x - w, 102, { size: 14.5, fill: C.muted });
    c.add(`<path d="M${n(x - w - 20)} 54V104" stroke="${C.line}"/>`);
    return x - w - 40;
  }, W - pad);

  // Skyline. Weeks run left to right, Sunday sits at the back. The phone card shows half a year.
  const weeks = small ? d.weeks.slice(-26) : d.weeks;
  const dx = small ? 5 : 6.2, dy = 7, plate = 14;
  const pitch = (W - pad * 2 - dx * 7 - plate) / weeks.length, bw = pitch * 0.74;
  const x0 = pad + plate / 2, y0 = small ? 398 : 362, tall = small ? 130 : 148;
  const hgt = (v) => 5 + (tall - 5) * Math.sqrt(v / d.busiest);

  const L = x0 - 7, R = x0 + pitch * weeks.length + 5, D = 7.4, th = 9;
  const slab = `M${n(L)} ${y0 + 5}L${n(L + dx * D)} ${n(y0 + 5 - dy * D)}H${n(R + dx * D)}L${n(R)} ${y0 + 5}Z`;
  c.defs += `<linearGradient id="gs" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${C.deep}" stop-opacity=".22"/><stop offset="1" stop-color="${C.peach}" stop-opacity=".26"/></linearGradient>`;
  c.add(`<path d="M${n(L)} ${y0 + 5}H${n(R)}L${n(R + dx * D)} ${n(y0 + 5 - dy * D)}v${th}L${n(R)} ${y0 + 5 + th}H${n(L)}Z" fill="${C.apricot}" fill-opacity=".34"/>`,
    `<path d="${slab}" fill="${C.bg}"/><path d="${slab}" fill="url(#gs)" stroke="${C.apricot}" stroke-opacity=".7"/>`,
    `<path d="M${n(L)} ${y0 + 5}H${n(R)}" stroke="${C.peach}" stroke-width="5" stroke-opacity=".18"/><path d="M${n(L)} ${y0 + 5}H${n(R)}L${n(R + dx * D)} ${n(y0 + 5 - dy * D)}" fill="none" stroke="${C.cream}" stroke-width="1.6"/>`);

  const shades = new Map();
  for (let row = 0; row < 7; row++) weeks.forEach((wk, i) => {
    const day = wk.contributionDays.find((q) => q.weekday === row);
    if (!day) return;
    const back = 6 - row, x = x0 + i * pitch + back * dx, y = y0 - back * dy, v = day.contributionCount;
    const ox = dx * 0.72, oy = dy * 0.72;
    if (!v) { c.add(`<path d="M${n(x)} ${n(y)}l${n(ox)} ${n(-oy)}h${n(bw)}l${n(-ox)} ${n(oy)}z" fill="${C.peach}" fill-opacity=".09"/>`); return; }
    const h = hgt(v), t = Math.sqrt(v / d.busiest), q = Math.round(t * 10), col = ramp(q / 10);
    if (!shades.has(q)) {
      shades.set(q, 1);
      c.defs += `<linearGradient id="f${q}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mix(col, "#000000", 0.12)}"/><stop offset="1" stop-color="${mix(col, "#000000", 0.62)}"/></linearGradient>`;
    }
    c.add(`<path d="M${n(x)} ${n(y)}v${n(-h)}h${n(bw)}v${n(h)}z" fill="url(#f${q})"/>`,
      `<path d="M${n(x + bw)} ${n(y)}v${n(-h)}l${n(ox)} ${n(-oy)}v${n(h)}z" fill="${mix(col, "#000000", 0.68)}"/>`,
      `<path d="M${n(x)} ${n(y - h)}l${n(ox)} ${n(-oy)}h${n(bw)}l${n(-ox)} ${n(oy)}z" fill="${mix(col, "#ffffff", 0.25)}"/>`);
  });
// A slow light sweep across the slab, front edge to back.
  c.add(`<path class="s" d="M${n(L)} ${y0 + 5}l${n(dx * D)} ${n(-dy * D)}v-60l${n(-dx * D)} ${n(dy * D)}z" fill="${C.cream}" fill-opacity="0"/>`);
  c.css = `.s{animation:sweep 9s linear infinite}@keyframes sweep{0%{transform:none;fill-opacity:0}8%{fill-opacity:.16}62%{fill-opacity:.16}70%,100%{transform:translateX(${n(R - L)}px);fill-opacity:0}}`;

  // Month labels along the front edge
  let last = -1, lastX = -99;
  weeks.forEach((wk, i) => {
    const m = +wk.contributionDays[0].date.slice(5, 7) - 1, x = x0 + i * pitch;
    if (m !== last && x - lastX > 38 && x < R - 24) { c.text(MONTHS[m], x, y0 + 32, { size: 13, fill: C.muted }); lastX = x; }
    last = m;
  });

  // Languages
  const by = small ? 456 : 422, bwid = W - pad * 2;
  let x = pad;
  c.defs += `<clipPath id="lb"><rect x="${pad}" y="${by}" width="${bwid}" height="8" rx="4"/></clipPath>`;
  c.add(`<g clip-path="url(#lb)">` + d.langs.map((l, i) => {
    const s = `<rect x="${n(x)}" y="${by}" width="${n(l.share * bwid - 2)}" height="8" fill="${LANG_COLORS[i]}"/>`;
    x += l.share * bwid;
    return s;
  }).join("") + `</g>`);
  x = pad;
  d.langs.slice(0, small ? 3 : 6).forEach((l, i) => {
    c.add(`<circle cx="${n(x + 4)}" cy="${by + 26}" r="4" fill="${LANG_COLORS[i]}"/>`);
    x += 14 + c.text(l.name, x + 14, by + 31, { f: "m", size: 14 }) + 6;
    x += c.text(`${Math.round(l.share * 100)}%`, x, by + 31, { size: 14, fill: C.muted }) + (small ? 16 : 24);
  });
  return c.toString();
}
