// Shared drawing kit for the README cards. No dependencies.
// Text is drawn from pre-baked outlines (glyphs.json: Inter + JetBrains Mono, both OFL)
// because GitHub does not load web fonts inside images.
import { readFileSync } from "node:fs";
const load = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const FONT = load("./glyphs.json");
export const ICON = load("./icons.json");

// Same tokens as the portfolio's src/index.css.
export const C = {
  bg: "#080808", surface: "#0f0f0f", raised: "#1a1a1a", line: "#262626",
  fg: "#fafafa", muted: "#a3a3a3", dim: "#7a7a7a",
  cream: "#fff4e3", peach: "#ffdca8", apricot: "#e8a868", deep: "#b8783f",
};
export const n = (v) => +v.toFixed(2);

const glyph = (f, ch) => FONT[f].g[ch] ?? (() => { throw new Error(`No glyph "${ch}" in ${f}`); })();
export function width(s, f, size, track = 0) {
  let w = 0;
  for (let i = 0; i < s.length; i++) w += glyph(f, s[i])[0] + (FONT[f].k[s[i] + s[i + 1]] ?? 0);
  return (w * size) / 1000 + track * Math.max(0, s.length - 1);
}
export function wrap(s, f, size, max) {
  const out = [];
  let line = "";
  for (const word of s.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next, f, size) > max) { out.push(line); line = word; } else line = next;
  }
  return [...out, line];
}

export class Card {
  constructor(w, h, { title, glow = [], grid = true, radius = 18 } = {}) {
    Object.assign(this, { w, h, title, glow, grid, radius, used: new Map(), defs: "", body: "", css: "" });
  }
  add(...s) { this.body += s.join(""); return this; }

  /** Draws text and returns its width. */
  text(s, x, y, { f = "r", size = 16, fill = C.fg, anchor = "start", track = 0, extra = "" } = {}) {
    const w = width(s, f, size, track);
    if (anchor === "middle") x -= w / 2;
    if (anchor === "end") x -= w;
    let at = 0, uses = "";
    for (let i = 0; i < s.length; i++) {
      const [adv, d] = glyph(f, s[i]);
      if (d) {
        const id = f + s.charCodeAt(i).toString(36);
        this.used.set(id, d);
        uses += `<use href="#${id}" x="${Math.round(at)}"/>`;
      }
      at += adv + (FONT[f].k[s[i] + s[i + 1]] ?? 0) + (track * 1000) / size;
    }
    this.add(`<g transform="translate(${n(x)} ${n(y)}) scale(${size / 1000})" fill="${fill}"${extra}>${uses}</g>`);
    return w;
  }
  /** Text filled with one cream-to-apricot gradient running across the whole phrase. */
  accent(s, x, y, o) {
    const id = `t${this.defs.length}`, w = width(s, o.f, o.size, o.track);
    this.defs += `<clipPath id="${id}">${this.#flat(s, x, y, o)}</clipPath>`;
    this.add(`<rect x="${n(x - 4)}" y="${n(y - o.size)}" width="${n(w + 8)}" height="${n(o.size * 1.35)}" fill="url(#accent)" clip-path="url(#${id})"/>`);
    return w;
  }
  #flat(s, x, y, { f, size, track = 0 }) {
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const [adv, d] = glyph(f, s[i]);
      if (d) out += `<path transform="translate(${n(x)} ${n(y)}) scale(${size / 1000})" d="${d}"/>`;
      x += ((adv + (FONT[f].k[s[i] + s[i + 1]] ?? 0)) * size) / 1000 + track;
    }
    return out;
  }
  para(s, x, y, max, { lh = 1.5, ...o } = {}) {
    const lines = wrap(s, o.f ?? "r", o.size ?? 16, max);
    lines.forEach((l, i) => this.text(l, x, y + i * (o.size ?? 16) * lh, o));
    return y + (lines.length - 1) * (o.size ?? 16) * lh;
  }
  icon(name, x, y, size, fill = C.peach) {
    this.add(`<path transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24 * 100) / 100})" fill="${fill}" d="${ICON[name]}"/>`);
  }
  arrow(x, y, size = 12, stroke = C.peach) {
    this.add(`<path d="M${x} ${y + size}L${x + size} ${y}M${x + size * 0.25} ${y}H${x + size}V${y + size * 0.75}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  chip(label, x, y, { h = 30, size = 13.5, icon, f = "m", fill = C.fg } = {}) {
    const pad = 12, ic = icon ? 21 : 0, w = pad * 2 + ic + width(label, f, size);
    this.add(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${h}" rx="${h / 2}" fill="#141312" stroke="#2e2a25"/>`);
    if (icon) this.icon(icon, x + pad, y + h / 2 - 7.5, 15);
    this.text(label, x + pad + ic, y + h / 2 + size * 0.36, { f, size, fill });
    return w;
  }
  /** Chips that wrap inside `max`. Items are "label" or ["label", "icon"]. Returns the bottom edge. */
  chips(items, x, y, max, { gap = 8, h = 30, ...o } = {}) {
    let cx = x;
    for (const it of items) {
      const [label, icon] = [].concat(it);
      const w = 24 + (icon ? 21 : 0) + width(label, o.f ?? "m", o.size ?? 13.5);
      if (cx > x && cx + w > x + max) { cx = x; y += h + gap; }
      this.chip(label, cx, y, { h, icon, ...o });
      cx += w + gap;
    }
    return y + h;
  }
  logo(x, y, size) {
    this.add(`<g transform="translate(${x} ${y}) scale(${n(size / 48)})" fill="url(#mark)"><path d="M19.6 2.4L22.4 10.8L7.3 36.9H0ZM17.6 24.4L21.8 31.6H13.4ZM17.9 16.7H24.9L37.9 44.7H30.9ZM28 28.6H36L39 34.6H31ZM28.9 16.7H35.1L47.9 44.7H41.7Z"/></g>`);
  }
  toString() {
    const { w, h, radius: r, margin: [ml, mr, mb] = [0, 0, 0] } = this;
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const glows = this.glow.map(([x, y, rx, ry, col, o], i) =>
      `<radialGradient id="gl${i}"><stop stop-color="${col}" stop-opacity="${o}"/><stop offset=".5" stop-color="${col}" stop-opacity="${n(o * 0.32)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-ml} 0 ${w + ml + mr} ${h + mb}" width="${w + ml + mr}" height="${h + mb}" role="img"><title>${esc(this.title)}</title>`
      + (this.css ? `<style>${this.css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : "")
      + `<defs><linearGradient id="accent" x1="0" y1="0" x2="1" y2=".25"><stop stop-color="${C.cream}"/><stop offset=".45" stop-color="${C.peach}"/><stop offset="1" stop-color="${C.apricot}"/></linearGradient>`
      + `<linearGradient id="mark" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse"><stop stop-color="${C.cream}"/><stop offset=".55" stop-color="${C.peach}"/><stop offset="1" stop-color="${C.apricot}"/></linearGradient>`
      + `<clipPath id="card"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`
      + (this.grid ? `<pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="${C.line}" stroke-opacity=".6"/></pattern><radialGradient id="fade" cx=".45" cy=".35" r=".75"><stop offset=".2" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="gm"><rect width="${w}" height="${h}" fill="url(#fade)"/></mask>` : "")
      + glows + this.defs + [...this.used].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join("") + `</defs>`
      + `<g clip-path="url(#card)"><rect width="${w}" height="${h}" fill="${C.bg}"/>`
      + (this.grid ? `<rect width="${w}" height="${h}" fill="url(#grid)" mask="url(#gm)"/>` : "")
      + this.glow.map(([x, y, rx, ry], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#gl${i})"/>`).join("")
      + this.body + `</g><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="none" stroke="#2c2823"/></svg>`;
  }
}
