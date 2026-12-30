// The small illustration on each project card. Each draws into a 300x176 box at the current origin.
import { C, n } from "./lib.mjs";

export const visuals = {
  // An iPhone mirrored in a Windows window, with the frame path between them.
  mirrorly(c) {
    c.add(`<rect x="78" y="22" width="206" height="132" rx="9" fill="#121110" stroke="#39332b"/><path d="M78 44H284" stroke="#39332b"/>`,
      `<path d="M236 33h7M252 29.500h7v7h-7zM268 29.500l7 7M275 29.500l-7 7" stroke="${C.muted}" fill="none" stroke-width="1.100"/>`);
    c.text("Mirrorly", 90, 37.5, { f: "m", size: 11.5, fill: C.muted });
    const phone = (x, y, w, h, on) => {
      c.add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.17}" fill="#0a0a0a" stroke="${on ? C.peach : "#6b5a44"}" stroke-width="1.500"/>`,
        `<rect x="${x + w * 0.34}" y="${y + 5}" width="${w * 0.32}" height="3.500" rx="1.750" fill="${on ? C.peach : "#6b5a44"}"/>`);
      const s = w * 0.17, g = (w - s * 4) / 5;
      for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++)
        c.add(`<rect x="${n(x + g + q * (s + g))}" y="${n(y + 15 + r * (s + g * 1.5))}" width="${n(s)}" height="${n(s)}" rx="${n(s * 0.28)}" fill="${(r * 3 + q) % 5 === 1 ? C.peach : (r + q) % 3 ? C.deep : C.apricot}" fill-opacity="${on ? 0.9 : 0.4}"/>`);
    };
    phone(8, 58, 44, 88, false);
    phone(154, 51, 50, 97, true);
    c.add(`<path d="M52 102H154" stroke="${C.apricot}" stroke-opacity=".35" stroke-width="1.500"/><path class="flow" d="M52 102H154" stroke="${C.cream}" stroke-width="2" stroke-linecap="round" stroke-dasharray="7 27"/>`,
      `<path d="M190 118l0 17 4.500-4 3 6.500 3.200-1.500-3-6.300 6-.5z" fill="${C.fg}" stroke="#000"/>`);
    c.text("≈1 ms", 220, 96, { f: "b", size: 19, fill: C.peach });
    c.text("added", 220, 113, { size: 12, fill: C.muted });
    c.css += `.flow{animation:flow 1.1s linear infinite}@keyframes flow{to{stroke-dashoffset:-34}}`;
  },

  // A clip's waveform, lit by saliency, with attention arcs between the words.
  echo(c) {
    const words = [["the", 22], ["quick", 82], ["brown", 152], ["fox", 222]];
    const sal = (x) => Math.exp(-(((x - 168) / 26) ** 2)) + 0.45 * Math.exp(-(((x - 100) / 20) ** 2));
    for (let i = 0; i < 52; i++) {
      const x = 12 + i * 5.3, env = 0.2 + 0.8 * Math.abs(Math.sin(i * 0.21 + 0.4)) * (0.55 + 0.45 * Math.sin(i * 1.7));
      const h = 6 + 48 * env, s = sal(x);
      c.add(`<rect x="${n(x)}" y="${n(108 - h / 2)}" width="3.200" height="${n(h)}" rx="1.600" fill="${s > 0.6 ? C.cream : s > 0.25 ? C.peach : s > 0.08 ? C.apricot : "#5a4632"}"/>`);
    }
    const mid = (w) => w[1] + 22;
    [[0, 2, 0.35], [1, 2, 0.9], [3, 2, 0.6]].forEach(([a, b, o]) => {
      const x1 = mid(words[a]), x2 = mid(words[b]);
      c.add(`<path d="M${x1} 48Q${(x1 + x2) / 2} ${48 - Math.abs(x2 - x1) * 0.42} ${x2} 48" fill="none" stroke="${C.peach}" stroke-opacity="${o}" stroke-width="${1 + o}"/>`);
    });
    words.forEach((w, i) => c.text(w[0], mid(w), 65, { f: i === 2 ? "s" : "r", size: 14, anchor: "middle", fill: i === 2 ? C.peach : C.muted }));
    c.add(`<path d="M12 152H284" stroke="${C.line}"/><rect class="scan" x="12" y="78" width="1.500" height="74" fill="${C.cream}" fill-opacity=".7"/>`);
    c.css += `.scan{animation:scan 6s linear infinite}@keyframes scan{to{transform:translateX(272px)}}`;
  },

  // A shared board with two live cursors.
  canvasly(c) {
    let dots = "";
    for (let y = 20; y < 170; y += 15) for (let x = 10; x < 295; x += 15) dots += `M${x} ${y}h.01`;
    c.add(`<path d="${dots}" stroke="#4a4238" stroke-width="1.600" stroke-linecap="round"/>`,
      `<path d="M96 58H150M186 78V108M150 128H112" fill="none" stroke="${C.muted}" stroke-width="1.500"/><path d="M144 53.500l6 4.500-6 4.500M181.500 102l4.500 6 4.500-6M118 123.500l-6 4.500 6 4.500" fill="none" stroke="${C.muted}" stroke-width="1.500"/>`,
      `<rect x="26" y="36" width="70" height="44" rx="8" fill="#1a1714" stroke="${C.apricot}" stroke-width="1.500"/>`,
      `<rect x="150" y="38" width="72" height="40" rx="20" fill="#1a1714" stroke="${C.peach}" stroke-width="1.500"/>`,
      `<rect x="150" y="108" width="72" height="42" rx="8" fill="${C.apricot}"/><rect x="50" y="102" width="62" height="54" rx="3" fill="${C.peach}" transform="rotate(-4 81 129)"/>`);
    c.text("idea", 61, 63, { f: "m", size: 14, anchor: "middle" });
    c.text("draft", 186, 63, { f: "m", size: 14, anchor: "middle" });
    c.text("ship", 186, 134, { f: "s", size: 14, anchor: "middle", fill: "#171008" });
    c.add(`<path d="M62 120h34M61 130h38M63 140h22" stroke="#8a6334" stroke-width="2.500" stroke-linecap="round" transform="rotate(-4 81 129)"/>`);
    const cursor = (x, y, name, col, k) => {
      c.add(`<g class="${k}"><path d="M${x} ${y}l4 15 3.500-6 6.500-2.500z" fill="${col}" stroke="#080808"/><rect x="${x + 12}" y="${y + 13}" width="38" height="19" rx="9.500" fill="${col}"/>`);
      c.text(name, x + 31, y + 26.5, { f: "s", size: 11.5, anchor: "middle", fill: "#171008" });
      c.add(`</g>`);
    };
    cursor(232, 84, "Ana", C.cream, "ca");
    cursor(98, 82, "Sam", C.apricot, "cb");
    c.css += `.ca{animation:ca 7s ease-in-out infinite}.cb{animation:cb 8s ease-in-out infinite}@keyframes ca{50%{transform:translate(-14px,-24px)}}@keyframes cb{50%{transform:translate(12px,10px)}}`;
  },

  // A pixel home at night, windows lit.
  hearthwork(c) {
    const art = [
      "..............ss..................",
      ".............s....................",
      "............ss....................",
      "...........hh.....................",
      ".....rrrrrrhhrrrr.................",
      "....rrrrrrrhhrrrrr................",
      "...rrRrrrRrrrRrrrRr........gg.....",
      "..rrrrrrrrrrrrrrrrrr......gggg....",
      "..RRRRRRRRRRRRRRRRRR.....gGgggg...",
      "...wwwwwwwwwwwwwwww......gggGgg...",
      "...wLLLwwwddwwLLLww...c...gggg....",
      "...wLlLwwddddwLlLww..ccc...tt.....",
      "...wLLLwwddDdwLLLww...c....tt.....",
      "...wwwwwwddddwwwwww........tt.....",
      "PPPPPPPPPppppPPPPPPPPPPPPPPPPPPPPP",
      "PpPPPPpPPppppPPPpPPPPPpPPPPPPpPPPP",
    ];
    const col = { s: "#57493a", h: "#7d5531", r: "#b8783f", R: "#8f5a2d", w: "#d9b482", L: C.cream, l: C.peach, d: "#5b3b20", D: C.peach, g: "#6f5a3c", G: C.apricot, t: "#5b3b20", c: C.peach, P: "#2a211a", p: "#3d2f23" };
    const s = 8.4, x0 = 8, y0 = 26, runs = {};
    art.forEach((r, y) => [...r].forEach((k, x) => { if (k !== ".") (runs[k] ??= []).push(`M${n(x0 + x * s)} ${n(y0 + y * s)}h8.500v8.500h-8.500z`); }));
    for (const [k, d] of Object.entries(runs)) c.add(`<path${k === "c" ? ' class="coin"' : k === "s" ? ' class="smoke"' : ""} d="${d.join("")}" fill="${col[k]}" shape-rendering="crispEdges"/>`);
    c.add(`<path d="M40 30h3v3h-3zM214 40h3v3h-3zM262 28h3v3h-3zM188 62h3v3h-3z" fill="${C.cream}" fill-opacity=".7"/>`);
    c.css += `.coin{animation:coin 2.400s ease-in-out infinite}@keyframes coin{50%{transform:translateY(-6px)}}`;
  },
};
