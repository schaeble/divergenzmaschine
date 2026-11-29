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

// Prüfstand Rückkehr ins Studio (4.394.1).
// Gemeldet: Von der Werkstatt zurück ins Studio erzeugte sofort eine neue
// Geschichte. Gewollt: Einstellungen prüfen, den Urtext lesen. Also: Beim
// ersten Aufbau wird erzeugt, bei der Rückkehr steht der letzte Text wieder da.
const fails: string[] = [];
let geprueft = 0, bestanden = 0;
const ist = (name: string, wert: unknown, soll: unknown): void => {
  geprueft++;
  if (wert === soll) bestanden++; else fails.push(`${name}: „${String(wert).slice(0, 80)}“ — erwartet „${String(soll).slice(0, 80)}“`);
};
const wahr = (name: string, b: boolean): void => ist(name, b, true);
const D = dom.window.document;
let wurzel: HTMLElement = D.createElement("div");
const aufbauen = (): void => { wurzel.remove(); wurzel = D.createElement("div"); D.body.append(wurzel); mountStudio(wurzel); };
const text = (): string => (wurzel.querySelector("#f-out") as HTMLElement | null)?.textContent || "";
const knopf = (t: RegExp): HTMLButtonElement =>
  Array.from(wurzel.querySelectorAll("button")).find((b) => t.test(b.textContent || "")) as HTMLButtonElement;

void (async () => {
aufbauen();
const erster = text();
wahr("beim ersten Aufbau entsteht ein Text", erster.length > 40);

// Zurück aus einem anderen Reiter: derselbe Text, keine neue Geschichte.
let gleich = 0;
for (let i = 0; i < 5; i++) { aufbauen(); if (text() === erster) gleich++; }
ist("fünf Rückkehren, jedes Mal derselbe Text", gleich, 5);
ist("der Text ist der für Werkstatt und Diagnose", localStorage.getItem("dm_last_text"), erster);
// Auch verzögert nicht: Die vier Gewichte erzeugen 180 ms nach einer Änderung.
await new Promise((r) => setTimeout(r, 400));
ist("auch eine knappe halbe Sekunde später", text(), erster);

// Eine Bearbeitung im Textfenster (Wort tauschen, Satz streichen) speichert
// das Studio über persistEdit nach dm_last_text — sie übersteht die Rückkehr.
localStorage.setItem("dm_last_text", erster + " Ein Satz von Hand.");
aufbauen();
wahr("die Handbearbeitung steht nach der Rückkehr noch da", /Ein Satz von Hand\.$/.test(text()));

// Erzeugen auf Knopfdruck geht weiter — und auch dieser Text bleibt danach stehen.
const vorKnopf = text();
knopf(/^\s*Generieren/).click();
const zweiter = text();
wahr("der Knopf erzeugt einen neuen Text", zweiter.length > 40 && zweiter !== vorKnopf);
aufbauen();
ist("nach der Rückkehr steht der neue", text(), zweiter);

// Eine Übergabe mit neuen Einstellungen (Welt, Omnikognition) will einen
// neuen Text — dort wird weiter erzeugt.
const vorher = text();
let neu = 0;
for (let i = 0; i < 4; i++) {
  localStorage.setItem("dm_pending_studio", JSON.stringify({ form: "prose" }));
  aufbauen();
  if (text() !== vorher) neu++;
}
wahr("eine Übergabe mit Einstellungen erzeugt neu", neu >= 3);

// Ein übergebener Text (Schatzkammer, Oszilloskop) hat weiter Vorrang.
localStorage.setItem("dm_pending_text", "Der übergebene Text steht hier.");
aufbauen();
ist("übergebener Text hat Vorrang", text(), "Der übergebene Text steht hier.");
aufbauen();
ist("und bleibt bei der nächsten Rückkehr", text(), "Der übergebene Text steht hier.");

console.log(`Prüfstand Rückkehr — ${geprueft} Prüfungen, ${bestanden} bestanden`);
const proc = globalThis as unknown as { process?: { exit: (c: number) => void } };
if (fails.length) {
  console.error(`\n❌ Rückkehr: ${fails.length} Fehler:`);
  fails.forEach((f) => console.error("  - " + f));
  proc.process?.exit(1);
} else {
  console.log(`\n✅ Rückkehr: alle ${geprueft} Prüfungen bestanden.`);
  proc.process?.exit(0);
}
})();
