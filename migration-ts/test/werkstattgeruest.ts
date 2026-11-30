import { readFileSync } from "fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://x.test/", pretendToBeVisual: true });
const G = globalThis as unknown as Record<string, unknown>;
for (const k of ["window", "document", "localStorage", "navigator", "HTMLElement", "HTMLInputElement",
  "HTMLSelectElement", "HTMLButtonElement", "Event", "CustomEvent", "Node", "getComputedStyle",
  "requestAnimationFrame", "cancelAnimationFrame", "MutationObserver", "Blob", "URL", "FileReader",
  "Image", "DOMParser", "KeyboardEvent"]) {
  try { Object.defineProperty(G, k, { value: (dom.window as unknown as Record<string, unknown>)[k], writable: true, configurable: true }); } catch { /* schon da */ }
}
const keinMedia = (): unknown => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} });
Object.defineProperty(G, "matchMedia", { value: keinMedia, writable: true, configurable: true });
(dom.window as unknown as Record<string, unknown>)["matchMedia"] = keinMedia;
(dom.window.Element.prototype as unknown as Record<string, unknown>)["scrollIntoView"] = function (): void {};

import { mountStudio } from "../src/ui/studio";
import { buildOutlinePrompt, buildDraftPrompt, fremdeBegriffe, studioKontext, type WorkshopOpts } from "../src/features/workshop";

// Prüfstand Werkstatt-Gerüst (4.395.1).
// Gemeldet: Im Gerüst eines Textes ohne Koffer stand dreimal ein Koffer. Er
// kam aus dem inhaltlichen Formatbeispiel im Auftrag an die KI (eine
// Archivarin mit Koffer). Jetzt: Platzhalter statt Beispiel, ein Hinweis auf
// Hauptwörter von nirgendwo, und die vier W des Studios gehen mit.
const fails: string[] = [];
let geprueft = 0, bestanden = 0;
const ist = (name: string, wert: unknown, soll: unknown): void => {
  geprueft++;
  if (wert === soll) bestanden++; else fails.push(`${name}: „${String(wert).slice(0, 120)}“ — erwartet „${String(soll).slice(0, 120)}“`);
};
const wahr = (name: string, b: boolean): void => ist(name, b, true);
const opts: WorkshopOpts = { laenge: 900, perspektive: "ersie", zeitform: "praeteritum", ton: "dicht", schluss: "pointe", arc: "aristotelisch" };

// ── 1 · Der Auftrag ────────────────────────────────────────────────────────
const p = buildOutlinePrompt("Das Messer fällt in den Schlamm.", {}, opts);
for (const wort of ["Koffer", "Archivarin", "zurückgeben", "trägt ihn weiter"]) wahr(`kein „${wort}“ mehr im Auftrag`, !p.includes(wort));
wahr("das Format steht nur mit Platzhaltern da", p.includes('{"figur":"…","wunsch":"…","hindernis":"…","wendung":"…","schluss":"…","beats":["…","…"]}'));
wahr("keine neuen Gegenstände", /keine neuen Gegenstände/.test(p));
const pc = buildOutlinePrompt("Das Messer fällt.", { where: "auf der Schafsweide", when: "vor langer Zeit", who: "Baucis, Philemon", what: "ein Wunder geschieht" }, opts);
wahr("die vier W stehen im Auftrag, wenn es sie gibt", /Wer: Baucis, Philemon · Wo: auf der Schafsweide · Wann: vor langer Zeit · Was: ein Wunder geschieht/.test(pc));
wahr("ohne vier W keine leere Zeile dafür", !/Wer:|Wo:/.test(p));

// ── 2 · Der Hinweis auf fremde Hauptwörter ─────────────────────────────────
// Der gemeldete Fall, wörtlich.
const roh = "Ich bin der Beweis. Der Boden ist weich und schlammig. Das Messer fällt auf den Boden. Die Wüste ist endlos und leer. "
  + "Der Schatten wird immer länger. Tinte spritzt auf die weiße Seite, ein schwarzer Fleck, der sich ausbreitet wie eine Wunde. "
  + "Es geht um das blutige Erbe. Ein Blut, das auf dem Stein trocknet. Der Adler steigt in die Höhe. Der Weg endet am Abgrund.";
const gemeldet = { figur: "eine Figur, die sich als Beweis eines toten Erbes begreift", wunsch: "sie will das Erbe loswerden und die Wunde heilen",
  hindernis: "die Welt lehnt jede Annahme ab und fordert nur Blut", wendung: "sie erkennt, dass sie selbst das lebende Dokument des Erbes ist",
  schluss: "sie trägt die Wunde weiter, während der Adler steigt",
  beats: ["Im Schlamm bleibt sie stehen, fest verankert im Boden.", "Ein Messer fällt; der Wunsch nach Rückgabe des Koffers.",
    "Die Wüste dehnt sich; niemand nimmt den Koffer an.", "Schatten wachsen; sie passt sich der endlosen Leere an.",
    "Tinte spritzt; ein schwarzer Fleck breitet sich aus wie Wunde.", "Der Blutpreis ist unstillbar; der Koffer wird zum Last.",
    "Der Weg endet am Abgrund; sie kehrt zur Wunde zurück."] };
const f = fremdeBegriffe(gemeldet, roh);
wahr("der Koffer wird gemeldet", f.some((w) => /^Koffer/.test(w)));
ist("aber nur einmal, nicht als Koffer und Koffers", f.filter((w) => /^Koffer/.test(w)).length, 1);
for (const w of ["Erbes", "Blutpreis", "Leere", "Schlamm", "Adler", "Wunde", "Figur", "Wunsch", "Tinte", "Schatten"]) wahr(`„${w}“ gilt als bekannt`, !f.includes(w));
// Gegenprobe: Ein Gerüst nur aus dem Rohtext meldet nichts.
ist("ein Gerüst aus dem Rohtext: kein Hinweis", fremdeBegriffe({ figur: "eine, die im Schlamm steht", wunsch: "sie will das Erbe abwerfen",
  hindernis: "das Blut trocknet auf dem Stein", wendung: "die Tinte breitet sich aus wie eine Wunde", schluss: "der Adler steigt über den Abgrund",
  beats: ["Das Messer fällt in den Boden.", "Die Wüste ist leer.", "Die Schatten werden länger."] }, roh).join(", "), "");
// Ein Wort aus den vier W zählt als bekannt, wenn sie mitgehen.
ist("Wörter aus den vier W sind bekannt", fremdeBegriffe({ figur: "Baucis auf der Schafsweide", wunsch: "", hindernis: "", wendung: "", schluss: "", beats: [] },
  roh + " Baucis Schafsweide").join(", "), "");

// ── 3 · Die vier W kommen aus dem Studio, aber nur zum passenden Text ──────
const D = dom.window.document;
const w = D.createElement("div"); D.body.append(w); mountStudio(w);
const text = localStorage.getItem("dm_last_text") || "";
const ctx = studioKontext(text);
const feld = (id: string): string => (w.querySelector("#" + id) as HTMLInputElement).value.trim();
wahr("das Studio hat einen Text", text.length > 40);
ist("Wo kommt aus dem Studio", ctx["where"], feld("f-where"));
ist("Wer kommt aus dem Studio", ctx["who"], feld("f-who"));
ist("anderer Rohtext: keine vier W", Object.keys(studioKontext(text + " Ein Satz von Hand.")).length, 0);
ist("leerer Speicher: keine vier W", (localStorage.removeItem("dm_last_ctx"), Object.keys(studioKontext(text)).length), 0);
// Ein übergebener Text (Schatzkammer, Oszilloskop) trägt keinen Kontext.
localStorage.setItem("dm_pending_text", "Der übergebene Text.");
w.innerHTML = ""; mountStudio(w);
ist("Übergabe: kein Kontext", Object.keys(studioKontext("Der übergebene Text.")).length, 0);
// Die Rohfassung bekommt sie auch.
wahr("auch Stufe 2 nennt die vier W", /Wo: auf der Schafsweide/.test(buildDraftPrompt("x", { where: "auf der Schafsweide" },
  { figur: "", wunsch: "", hindernis: "", wendung: "", schluss: "", beats: [] }, opts, [])));
wahr("die Werkstatt reicht sie in beiden Stufen weiter",
  (readFileSync("src/ui/workshopView.ts", "utf8").match(/studioKontext\(/g) || []).length >= 2);

console.log(`Prüfstand Werkstatt-Gerüst — ${geprueft} Prüfungen, ${bestanden} bestanden`);
const proc = globalThis as unknown as { process?: { exit: (c: number) => void } };
if (fails.length) {
  console.error(`\n❌ Werkstatt-Gerüst: ${fails.length} Fehler:`);
  fails.forEach((x) => console.error("  - " + x));
  proc.process?.exit(1);
} else {
  console.log(`\n✅ Werkstatt-Gerüst: alle ${geprueft} Prüfungen bestanden.`);
  proc.process?.exit(0);
}
