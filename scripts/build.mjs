// Draws the static cards into assets/. Run after editing content: node scripts/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Card, C, n, width, wrap } from "./lib.mjs";
import { visuals } from "./visuals.mjs";

const OUT = new URL("../assets/", import.meta.url);
mkdirSync(OUT, { recursive: true });
const save = (name, card) => writeFileSync(new URL(`${name}.svg`, OUT), card.toString());
/** Every card is drawn twice: 880 wide, and 400 wide for phones. */
const both = (name, draw) => { save(name, draw(false)); save(`${name}-mobile`, draw(true)); };

/* ------------------------------------------------------------------ Hero */
const STACK = readFileSync(new URL("./stack.webp", import.meta.url)).toString("base64");
both("hero", (small) => {
  const W = small ? 400 : 880, H = small ? 704 : 450, x = small ? 24 : 40;
  const [sx, sy, ss] = small ? [35, 352, 330] : [478, 0, 418];
  const c = new Card(W, H, {
    title: "Anas Hussaindeen, AI/ML engineer",
    glow: [[sx + ss / 2, sy + ss * 0.55, ss * 0.62, ss * 0.56, C.apricot, 0.2], [160, 210, 330, 200, C.peach, 0.05]],
  });
  c.logo(x, 32, 36);
  c.text("Anas Hussaindeen", x + 48, 57, { f: "s", size: 19 });

  c.add(`<image href="data:image/webp;base64,${STACK}" x="${sx}" y="${sy}" width="${ss}" height="${ss}"/>`);
  // Signal rising through the layers, one forward pass at a time
  const sig = [[-34, 0], [22, 0.9], [-8, 1.7], [40, 2.4], [-52, 3.1], [8, 3.8], [-22, 4.5]];
  c.add(sig.map(([dx, t], i) => `<circle class="p" style="animation-delay:-${t}s" cx="${n(sx + ss / 2 + dx * ss / 418)}" cy="${n(sy + ss * 0.76)}" r="${i % 2 ? 2 : 2.6}" fill="${C.cream}"/>`).join(""));
  c.css = `.p{opacity:0;animation:rise 5.2s linear infinite}@keyframes rise{0%{opacity:0}12%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translateY(-${n(ss * 0.47)}px)}}`;

  const pw = width("AI/ML Engineer", "s", 14), pill = pw + 42, uw = width("University of Moratuwa", "r", 14);
  c.add(`<rect x="${x}" y="94" width="${n(pill + uw + 28)}" height="38" rx="19" fill="#0f0f0f" stroke="${C.line}"/><rect x="${x + 5}" y="99" width="${n(pill)}" height="28" rx="14" fill="${C.peach}" fill-opacity=".1" stroke="${C.peach}" stroke-opacity=".35"/><circle cx="${x + 20}" cy="113" r="3.500" fill="${C.peach}"/>`);
  c.text("AI/ML Engineer", x + 31, 118, { f: "s", size: 14, fill: C.peach });
  c.text("University of Moratuwa", x + pill + 15, 118, { size: 14, fill: C.muted });

  const h = { f: "x", size: small ? 39 : 51, track: small ? -1.1 : -1.6 }, lh = h.size * 1.08;
  let y = small ? 186 : 194;
  c.text("Building the", x, y, h);
  c.accent("intelligent systems", x, y + lh, h);
  const w = c.text("of tomorrow,", x, y + lh * 2, h) + h.size * 0.24;
  const w2 = c.accent("today", x + w + h.track, y + lh * 2, h);
  c.text(".", x + w + w2 + h.track * 2, y + lh * 2, h);
  c.para("Speech models for Sinhala and Sri Lankan Tamil, RAG on AWS Bedrock, and a 3B LLM that runs fully offline.", x, y + lh * 2 + 42, small ? 352 : 440, { size: 16.5, fill: C.muted });

  if (!small) {
    c.add(`<path d="M${x} 394H${W - x}" stroke="${C.line}"/>`);
    let fx = x;
    ["PyTorch", "Hugging Face", "LoRA", "AWS Bedrock", "FastAPI"].forEach((s, i) => {
      if (i) { c.text("·", fx + 9, 425, { f: "k", size: 13.5, fill: C.dim }); fx += 27; }
      fx += c.text(s, fx, 425, { f: "k", size: 13.5, fill: C.muted });
    });
  }
  const uy = small ? 680 : 425;
  c.text("anas-hussaindeen.com", W - x - 20, uy, { f: "k", size: 14.5, anchor: "end" });
  c.arrow(W - x - 11, uy - 10, 10);
  return c;
});

/* --------------------------------------------------------------- Buttons */
const button = (name, label, icon, solid) => {
  const w = Math.ceil(width(label, "s", 15) + (icon ? 66 : 56)), h = 42;
  const c = new Card(w, h, { title: label, grid: false, radius: 21 });
  const ink = solid ? "#140d05" : C.fg;
  if (solid) c.add(`<rect width="${w}" height="${h}" fill="url(#accent)"/>`);
  if (icon) c.icon(icon, 18, 13, 16, solid ? ink : C.peach);
  const tx = icon ? 43 : 20;
  c.text(label, tx, 26.4, { f: "s", size: 15, fill: ink });
  if (!icon) c.arrow(w - 29, 16.5, 9, solid ? ink : C.peach);
  save(name, c);
};
button("btn-portfolio", "Portfolio", null, true);
button("btn-linkedin", "LinkedIn", "linkedin");
button("btn-medium", "Medium", "medium");
button("btn-resume", "Résumé");
button("btn-contact", "Get in touch");

/* ------------------------------------------------------- Current research */
// Word error rate on Sinhala ASR, [frozen, after 200 h continued pre-training].
// Same sheet as TASKS["asr-si"] in the portfolio's BenchmarkDemo.tsx.
const WER = [["mHuBERT-147", 0.628, 0.584], ["WavLM Large", 0.677, 0.603], ["XLS-R 300M", 0.67, 0.612], ["HuBERT Large", 0.698, 0.66], ["wav2vec2 Large", 0.72, 0.687]];
both("echoverge", (small) => {
  const W = small ? 400 : 880, H = small ? 666 : 372, x = small ? 24 : 36, tw = small ? 352 : 396;
  const c = new Card(W, H, { title: "EchoVerge: speech models for Sinhala and Sri Lankan Tamil", glow: [[W * 0.8, H * (small ? 0.75 : 0.45), 330, 220, C.apricot, 0.16]] });
  c.add(`<circle cx="${x + 4}" cy="42" r="4" fill="${C.peach}"/><circle class="ping" cx="${x + 4}" cy="42" r="4" fill="none" stroke="${C.peach}"/>`);
  c.css = `.ping{transform-origin:${x + 4}px 42px;animation:ping 2.6s ease-out infinite}@keyframes ping{to{transform:scale(3.2);opacity:0}}`;
  c.text("Final-year research, in progress", x + 18, 47, { f: "m", size: 14.5, fill: C.peach });
  c.text("EchoVerge", x, 94, { f: "x", size: 38, track: -1 });
  let y = c.para("Teaching speech foundation models two languages they barely hear: Sinhala and Sri Lankan Tamil. Full continued pre-training sets the bar; next, LoRA and adapters aim to match it with under 1% of the weights.", x, 128, tw, { size: 16, fill: C.muted });
  y = small ? y + 56 : 280;
  [["2,328 h", "cleaned speech"], ["5", "encoders tested"], ["10", "benchmark tasks"]].forEach(([v, l], i) => {
    const px = x + [0, small ? 122 : 142, small ? 238 : 276][i];
    c.text(v, px, y, { f: "b", size: small ? 23 : 27 });
    c.text(l, px, y + 23, { size: small ? 13.5 : 14.5, fill: C.muted });
  });
  if (!small) c.chips([["PyTorch", "pytorch"], ["Hugging Face", "huggingface"], ["DVC", "dvc"], ["MLflow", "mlflow"]], x, 321, 460, { h: 28, size: 13 });

  const cx = small ? 24 : 480, cw = small ? 352 : 364, top = small ? y + 62 : 36;
  c.add(`<rect x="${cx}" y="${top}" width="${cw}" height="${small ? 300 : 300}" rx="14" fill="#0f0e0d" fill-opacity=".86" stroke="${C.line}"/>`);
  c.text("Sinhala errors fell for all five encoders", cx + 18, top + 30, { f: "s", size: 15.5 });
  c.text("Word error rate, lower is better", cx + 18, top + 51, { size: 13.5, fill: C.muted });
  const lx = cx + 142, rx = cx + cw - 30, X = (v) => lx + ((v - 0.57) / (0.73 - 0.57)) * (rx - lx);
  WER.forEach(([name, a, b], i) => {
    const ry = top + 90 + i * 34;
    c.text(name, cx + 18, ry + 5, { size: 14, fill: C.fg });
    c.add(`<path d="M${lx} ${ry}H${rx + 8}" stroke="${C.line}"/><path d="M${n(X(b))} ${ry}H${n(X(a))}" stroke="${C.apricot}" stroke-width="3" stroke-opacity=".6"/><circle cx="${n(X(a))}" cy="${ry}" r="5" fill="#0f0e0d" stroke="${C.muted}" stroke-width="1.600"/><circle cx="${n(X(b))}" cy="${ry}" r="6" fill="${C.peach}"/>`);
    c.text(b.toFixed(3), X(b), ry - 10, { f: "s", size: 12, anchor: "middle", fill: C.peach });
    c.text(a.toFixed(3), X(a), ry - 10, { size: 12, anchor: "middle", fill: C.muted });
  });
  const ky = top + 276;
  c.add(`<circle cx="${cx + 23}" cy="${ky - 5}" r="5" fill="none" stroke="${C.muted}" stroke-width="1.600"/><circle cx="${cx + 125}" cy="${ky - 5}" r="6" fill="${C.peach}"/>`);
  c.text("as released", cx + 35, ky, { size: 13.5, fill: C.muted });
  c.text("after 200 h of extra training", cx + 138, ky, { size: 13.5, fill: C.muted });
  return c;
});

/* -------------------------------------------------------------- Projects */
const PROJECTS = [
  { id: "mirrorly", title: "Mirrorly", text: "Your iPhone in a window on Windows: tap, type and drag files over USB or Wi-Fi, with about 1 ms added on the PC.", tags: [["Rust", "rust"], "Direct3D 11", "HEVC"] },
  { id: "echo", title: "ECHO", text: "See why a speech model answers the way it does. Saliency, attention and embeddings on one time axis, in your browser.", tags: [["PyTorch", "pytorch"], ["React", "react"], "Whisper"] },
  { id: "canvasly", title: "Canvasly", text: "A real-time collaborative whiteboard where offline edits merge without conflicts, hosted entirely on a free plan.", tags: [["TypeScript", "typescript"], ["Cloudflare", "cloudflare"], "CRDT"] },
  { id: "hearthwork", title: "Hearthwork", text: "A cozy multiplayer pixel town where verified focus time earns coins for decorating your home.", tags: [["TypeScript", "typescript"], "Phaser", ["Supabase", "supabase"]] },
];
for (const p of PROJECTS) both(p.id, (small) => {
  const W = small ? 400 : 880, H = small ? 390 : 188, x = small ? 24 : 36;
  const c = new Card(W, H, { title: `${p.title}: ${p.text}`, grid: false, glow: [[small ? 200 : 700, small ? 100 : 95, small ? 230 : 260, 150, C.apricot, 0.13]] });
  c.add(`<g transform="translate(${small ? 50 : 552} ${small ? 10 : 5})">`);
  visuals[p.id](c);
  c.add(`</g>`);
  const y = small ? 232 : 58;
  const w = c.text(p.title, x, y, { f: "b", size: 27, track: -0.6 });
  c.arrow(x + w + 13, y - 14, 11);
  c.para(p.text, x, y + 30, small ? 352 : 470, { size: 16, fill: C.muted, lh: 1.45 });
  c.chips(p.tags, x, small ? 338 : 134, small ? 352 : 480, { h: 28, size: 13 });
  return c;
});

/* ------------------------------------------------------------ Experience */
const ROLES = [
  { when: "2026 to now", title: "Teaching Assistant, CS3501", at: "University of Moratuwa", text: "Guiding student teams through data science projects, from scoping the problem to an evaluation they can defend." },
  { when: "Nov 2025 to Jul 2026", title: "Software Engineer", at: "CML Insight", text: "Dagster pipelines over U.S. labour and education data, the analytics services on top, and LLM-written insight reports. Joined as an intern." },
  { when: "May 2025 to Aug 2026", title: "Associate Software Engineer", at: "RoboticGen", text: "Obo Tutor, a retrieval-augmented tutor on AWS Bedrock; Nexus, the academy’s platform; and live fleet tracking. Joined as a full-stack developer." },
];
const WINS = [["2nd", "CyberSprint CTF", "national"], ["5th", "MoraXtreme 2024", "Univ. of Moratuwa"], ["198th", "IEEEXtreme 2024", "worldwide"]];
both("experience", (small) => {
  const W = small ? 400 : 880, x = small ? 24 : 36, bx = small ? 50 : 250, bw = W - bx - x, size = small ? 15.5 : 16;
  const rows = [];
  let y = small ? 50 : 54;
  for (const r of ROLES) { rows.push(y); y += (small ? 74 : 54) + wrap(r.text, "r", size, bw).length * size * 1.45 + 14; }
  const wy = y - 14, H = Math.round(small ? wy + 224 : wy + 112);
  const c = new Card(W, H, { title: "Experience and results", glow: [[W * 0.85, 60, 330, 210, C.apricot, 0.1]] });
  const lx = bx - 25;
  c.add(`<path d="M${lx} ${rows[0]}V${rows[2]}" stroke="#3a332a" stroke-width="1.500"/>`);
  ROLES.forEach((r, i) => {
    const ry = rows[i];
    c.add(`<circle cx="${lx}" cy="${ry - 5}" r="6" fill="${i ? C.bg : C.peach}" stroke="${i ? C.apricot : C.peach}" stroke-width="2"/>`);
    let ty = ry;
    if (small) { c.text(r.when, bx, ry, { size: 14, fill: C.muted }); ty += 25; }
    else c.text(r.when, x, ry, { size: 14.5, fill: C.muted });
    const w = c.text(r.title, bx, ty, { f: "s", size: 18 });
    if (small) { ty += 22; c.text(r.at, bx, ty, { f: "m", size: 15.5, fill: C.peach }); }
    else c.text(r.at, bx + w + 12, ty, { f: "m", size: 16, fill: C.peach });
    c.para(r.text, bx, ty + 27, bw, { size, fill: C.muted, lh: 1.45 });
  });
  c.add(`<path d="M${x} ${n(wy)}H${W - x}" stroke="${C.line}"/>`);
  WINS.forEach(([place, event, note], i) => {
    const px = small ? x : x + i * 275, py = small ? wy + 48 + i * 60 : wy + 62;
    const w = small ? 92 : width(place, "x", 32) + 16;
    c.accent(place, px, py, { f: "x", size: 32, track: -0.8 });
    c.text(event, px + w, py - 13, { f: "s", size: 15.5 });
    c.text(note, px + w, py + 6, { size: 14, fill: C.muted });
  });
  return c;
});

/* --------------------------------------------------------------- Toolkit */
const TOOLKIT = [
  ["Machine learning", [["PyTorch", "pytorch"], ["Hugging Face", "huggingface"], "LoRA / QLoRA", "RAG", ["AWS Bedrock", "amazonaws"], "GGUF", ["MLflow", "mlflow"], ["DVC", "dvc"]]],
  ["Languages", [["Python", "python"], ["TypeScript", "typescript"], ["Rust", "rust"], "SQL"]],
  ["Data", ["Dagster", ["PostgreSQL", "postgresql"], ["Supabase", "supabase"], "ETL / ELT"]],
  ["Web and APIs", [["FastAPI", "fastapi"], ["React", "react"], ["Next.js", "nextdotjs"], ["Node.js", "nodedotjs"]]],
  ["Infrastructure", [["Docker", "docker"], ["Kubernetes", "kubernetes"], ["Google Cloud", "googlecloud"], "CI/CD", ["Grafana", "grafana"]]],
];
both("toolkit", (small) => {
  const W = small ? 400 : 880, x = small ? 24 : 36, cx = small ? x : 210, max = W - cx - x;
  const o = { h: 33, size: 14.5 };
  const draw = (c) => {
    let y = small ? 24 : 32;
    TOOLKIT.forEach(([label, items], i) => {
      if (i) { c.add(`<path d="M${x} ${y}H${W - x}" stroke="${C.line}"/>`); y += small ? 20 : 18; }
      c.text(label, x, y + (small ? 14 : 22), { f: "s", size: 16, fill: C.peach });
      y = c.chips(items, cx, small ? y + 28 : y, max, o) + (small ? 20 : 18);
    });
    return y + (small ? 4 : 14);
  };
  const H = draw(new Card(W, 10, { title: "" }));
  const c = new Card(W, H, { title: "Toolkit", glow: [[W * 0.2, H, 360, 220, C.apricot, 0.1]] });
  draw(c);
  return c;
});

/* --------------------------------------------------------------- Closing */
both("contact", (small) => {
  const W = small ? 400 : 880, H = small ? 330 : 260, x = small ? 24 : 40;
  const c = new Card(W, H, { title: "Let's build what's next", grid: false, glow: [[W * 0.66, H * 0.85, W * 0.5, 190, C.apricot, 0.26]] });
  // A loss landscape, drawn as ridgelines from back to front
  const f = (u, v) => 46 * Math.exp(-(((u - 0.62) / 0.13) ** 2) - ((v - 0.35) / 0.3) ** 2) + 30 * Math.exp(-(((u - 0.86) / 0.1) ** 2) - ((v - 0.6) / 0.35) ** 2)
    - 20 * Math.exp(-(((u - 0.74) / 0.07) ** 2) - ((v - 0.75) / 0.3) ** 2) + 16 * Math.exp(-(((u - 0.3) / 0.16) ** 2) - ((v - 0.7) / 0.3) ** 2) + 3 * Math.sin(u * 19 + v * 5);
  c.defs += `<linearGradient id="rg" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="${C.deep}" stop-opacity=".1"/><stop offset=".5" stop-color="${C.apricot}"/><stop offset=".8" stop-color="${C.cream}"/><stop offset="1" stop-color="${C.apricot}" stop-opacity=".4"/></linearGradient>`;
  const rows = 15;
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1), base = H - 92 + v * 104;
    let d = "";
    for (let px = -10; px <= W + 10; px += 8) d += `${d ? "L" : "M"}${px} ${n(base - f(px / W, v) * (0.75 + v * 0.55))}`;
    c.add(`<path d="${d}V${H + 20}H-10Z" fill="${C.bg}" fill-opacity=".82"/><path d="${d}" fill="none" stroke="url(#rg)" stroke-width="${n(0.8 + v * 0.7)}" stroke-opacity="${n(0.3 + v * 0.6)}"/>`);
  }
  const h = { f: "x", size: small ? 36 : 46, track: small ? -1 : -1.4 };
  if (small) { c.text("Let’s build", x, 64, h); c.accent("what’s next.", x, 104, h); }
  else { const w = c.text("Let’s build ", x, 78, h); c.accent("what’s next.", x + w, 78, h); }
  c.para("An ML role, a research collaboration, or a model that needs to reach production.", x, small ? 140 : 112, small ? 340 : 640, { size: 16.5, fill: C.muted });
  return c;
});
