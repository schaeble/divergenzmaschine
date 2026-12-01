// Prüfstand KI-Preset im Studio (4.394.0).
//
// Gewünscht: Im Studio neben „Auto-Mix würfeln" ein Feld für einen Begriff,
// Titel oder Autor; die KI baut daraus im Hintergrund ein Preset 2.0. Es ist
// vorübergehend — nicht in der Liste, nicht bei den eigenen Presets —, das
// Preset-Schloss geht von selbst zu und hält es über die nächsten Würfe, die
// Zeile „Aktiv: KI · Name" ist grün hinterlegt, im Grün der vier W.
//
// Geprüft wird an der laufenden Oberfläche (jsdom). Die KI wird durch einen
// Erzeuger ersetzt, der ohne Netz antwortet — oder absichtlich scheitert.
import { readFileSync } from "fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://x.test/", pretendToBeVisual: true });
const G = globalThis as unknown as Record<string, unknown>;
for (const k of ["window", "document", "localStorage", "navigator", "HTMLElement", "HTMLInputElement",
  "HTMLSelectElement", "HTMLButtonElement", "Event", "CustomEvent", "Node", "getComputedStyle",
  "requestAnimationFrame", "cancelAnimationFrame", "MutationObserver", "Blob", "URL", "FileReader",
  "Image", "DOMParser", "KeyboardEvent", "File"]) {
  try { Object.defineProperty(G, k, { value: (dom.window as unknown as Record<string, unknown>)[k], writable: true, configurable: true }); } catch { /* schon da */ }
}
const keinMedia = (): unknown => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} });
Object.defineProperty(G, "matchMedia", { value: keinMedia, writable: true, configurable: true });
(dom.window as unknown as Record<string, unknown>)["matchMedia"] = keinMedia;
(dom.window.Element.prototype as unknown as Record<string, unknown>)["scrollIntoView"] = function (): void {};

import { mountStudio } from "../src/ui/studio";
import { setzeKiErzeuger, setzeKiBildErzeuger, setzeKiBildLeser, KI_PRESET_ID, ladeKiPreset } from "../src/features/kiPreset";
import { buildPreset2Prompt, buildBildPresetPrompt, type AiPreset2 } from "../src/features/preset2";
import { loadBank } from "../src/storage";
import { loadDramaData } from "../src/generation/dramaturgie";
import type { Bank } from "../src/types";

const fails: string[] = [];
let geprueft = 0, bestanden = 0;
const ist = (name: string, wert: unknown, soll: unknown): void => {
  geprueft++;
  if (wert === soll) bestanden++; else fails.push(`${name}: „${String(wert)}“ — erwartet „${String(soll)}“`);
};
const wahr = (name: string, b: boolean): void => ist(name, b, true);
const warte = async (): Promise<void> => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); };

// Ein erkennbares Preset: jeder Eintrag trägt das Wort „Testmarke".
const KAT = ["motifs", "hooks", "props", "turns", "obstacles", "stakes", "endings"] as const;
const bank = Object.fromEntries(KAT.map((k) => [k, Array.from({ length: 12 }, (_, i) => `die Testmarke Nummer ${i} in ${k}`)])) as unknown as Bank;
const antwort: AiPreset2 = {
  obj: { name: "Testwelt", dramaturgie: { einstieg: ["Ankunft der Testmarke"], mitte: ["Zweifel"], hoehepunkt: ["Bruch"], schluss: ["offen"] } },
  bank, name: "Testwelt", json: "{}",
};
let aufrufe = 0, letzterBegriff = "";
let modus: "gut" | "fehler" = "gut";
setzeKiErzeuger(async (b) => {
  aufrufe++; letzterBegriff = b;
  if (modus === "fehler") throw new Error("Antwort ohne gültigen generatoren-Block.");
  return antwort;
});
// Ohne KI-Zugang lehnt das Studio ab; das lokale Modell braucht keinen Schlüssel.
localStorage.setItem("divergenz_ai_anbieter_v1", "lokal");

const D = dom.window.document;
let wurzel: HTMLElement = D.createElement("div");
const aufbauen = (): void => { wurzel.remove(); wurzel = D.createElement("div"); D.body.append(wurzel); mountStudio(wurzel); };
const q = <T extends Element>(sel: string): T => wurzel.querySelector(sel) as T;
const preset = (): HTMLSelectElement => q<HTMLSelectElement>("#f-preset");
const eingabe = (): HTMLInputElement => q<HTMLInputElement>(".ki-eingabe");
const kiKnopf = (): HTMLButtonElement => q<HTMLButtonElement>(".ki-btn");
const status = (): HTMLElement => q<HTMLElement>(".ki-status");
const kiOption = (): Element | null => preset().querySelector(`option[value="${KI_PRESET_ID}"]`);
const presetSchloss = (): HTMLButtonElement => q<HTMLButtonElement>(".presetfield .lockbtn");
const knopf = (t: RegExp): HTMLButtonElement =>
  Array.from(wurzel.querySelectorAll("button")).find((b) => t.test(b.textContent || "")) as HTMLButtonElement;
const schlossZu = (): boolean => (JSON.parse(localStorage.getItem("divergenz_studio_locks_v1") || "[]") as string[]).includes("f-preset");

void (async () => {
  aufbauen();

  // ── 1 · Die Maske ──────────────────────────────────────────────────────
  wahr("das Eingabefeld ist da", !!eingabe());
  wahr("und steht in derselben Zeile wie „Auto-Mix würfeln“",
    !!eingabe()?.closest(".btnrow")?.querySelector(".automixbtn"));
  ist("es trägt keine id — der Schaltplan zählt es sonst als Regler", eingabe().id, "");
  ist("vorher gibt es keinen KI-Eintrag in der Auswahl", kiOption(), null);
  ist("und keine Statuszeile", status().textContent, "");

  // ── 2 · Was nicht durchgehen darf ────────────────────────────────────────
  const vorher = preset().value;
  kiKnopf().click(); await warte();
  wahr("ohne Begriff: rote Meldung", status().classList.contains("fehler"));
  ist("und die KI wird gar nicht gefragt", aufrufe, 0);

  modus = "fehler";
  eingabe().value = "Moby Dick";
  kiKnopf().click(); await warte();
  wahr("scheitert die KI: rote Meldung mit Grund", status().classList.contains("fehler") && /generatoren/.test(status().textContent || ""));
  ist("das alte Preset bleibt stehen", preset().value, vorher);
  ist("kein KI-Eintrag", kiOption(), null);
  ist("nichts gespeichert", ladeKiPreset(), null);
  wahr("das Schloss bleibt offen", !schlossZu());

  // ── 3 · Der gute Fall ────────────────────────────────────────────────────
  modus = "gut";
  eingabe().value = "  Kafka ";
  eingabe().dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter" }));
  wahr("während der Arbeit: „KI erzeugt …“", status().classList.contains("laeuft"));
  await warte();
  ist("Enter genügt, der Begriff kommt getrimmt an", letzterBegriff, "Kafka");
  ist("die Auswahl steht auf dem KI-Preset", preset().value, KI_PRESET_ID);
  ist("die Statuszeile ist grün", status().classList.contains("an"), true);
  ist("und nennt es", status().textContent, "Aktiv: KI · Testwelt");
  wahr("die Kopfzeile des Felds nennt es auch", /KI · Testwelt/.test(q(".presetfield .field-label")?.textContent || ""));
  wahr("das Schloss ist von selbst zugegangen", schlossZu() && presetSchloss().classList.contains("on"));
  wahr("die Wortbank ist die des KI-Presets", (loadBank().motifs || []).every((m) => /Testmarke/.test(m)));
  wahr("die Dramaturgie kommt mit", (loadDramaData()?.einstieg || []).includes("Ankunft der Testmarke"));
  wahr("in der Liste zum Ankreuzen steht es NICHT",
    !Array.from(wurzel.querySelectorAll(".presetfield .mpitem")).some((m) => /KI ·|Testwelt/.test(m.textContent || "")));
  wahr("und bei den eigenen Presets auch nicht", !/Testwelt/.test(localStorage.getItem("dm_user_presets2_v1") || ""));

  // ── 4 · Das Schloss hält ──────────────────────────────────────────────────
  let weg = 0;
  for (let i = 0; i < 15; i++) { knopf(/Alles würfeln/).click(); if (preset().value !== KI_PRESET_ID) weg++; }
  for (let i = 0; i < 15; i++) { knopf(/^\s*Würfeln/).click(); if (preset().value !== KI_PRESET_ID) weg++; }
  ist("30 Würfe lang bleibt es", weg, 0);
  wahr("und die Bank bleibt seine", (loadBank().turns || []).every((m) => /Testmarke/.test(m)));

  // Rückkehr in den Reiter / Neuaufbau: es ist noch da.
  aufbauen();
  ist("nach dem Neuaufbau steht es noch", preset().value, KI_PRESET_ID);
  wahr("grün", status().classList.contains("an"));
  ist("der Begriff steht wieder im Feld", eingabe().value, "Kafka");

  // ── 5 · Schloss auf, würfeln: weg ─────────────────────────────────────────
  presetSchloss().click();
  wahr("Schloss offen", !schlossZu());
  for (let i = 0; i < 10 && preset().value === KI_PRESET_ID; i++) knopf(/Alles würfeln/).click();
  wahr("der nächste Wurf ersetzt es", preset().value !== KI_PRESET_ID);
  ist("der Eintrag ist verschwunden", kiOption(), null);
  ist("gespeichert ist nichts mehr", ladeKiPreset(), null);
  ist("die grüne Zeile ist weg", status().classList.contains("an"), false);

  // Und beim Öffnen mit offenem Schloss wird ein liegengebliebenes verworfen.
  eingabe().value = "Rimbaud"; kiKnopf().click(); await warte();
  ist("neu erzeugt", preset().value, KI_PRESET_ID);
  presetSchloss().click();
  aufbauen();
  ist("offenes Schloss beim Aufbau: verworfen", ladeKiPreset(), null);
  ist("kein Eintrag", kiOption(), null);

  // ── 5b · Aus einem Bild (4.396.0) ─────────────────────────────────────────
  let bildHinweis: string | null = null, gelesen = 0, bildModus: "gut" | "fehler" = "gut";
  setzeKiBildLeser(async () => { gelesen++; return { media: "image/jpeg", daten: "QUJD" }; });
  setzeKiBildErzeuger(async (b, h) => {
    bildHinweis = h;
    if (bildModus === "fehler") throw new Error("model does not support image input");
    if (b.daten !== "QUJD") throw new Error("falsches Bild");
    return { ...antwort, name: "Leerer Bahnsteig", befund: "Ein leerer Bahnsteig im Nebel, eine Uhr ohne Zeiger." };
  });
  const bildKnopf = (): HTMLButtonElement => q<HTMLButtonElement>(".ki-bild");
  const bildWahl = (): HTMLInputElement => q<HTMLInputElement>('.ki-zeile input[type="file"]');
  const waehle = async (): Promise<void> => {
    const f = new dom.window.File(["x"], "bahnsteig.jpg", { type: "image/jpeg" });
    Object.defineProperty(bildWahl(), "files", { value: [f], configurable: true });
    bildWahl().dispatchEvent(new dom.window.Event("change"));
    await warte();
  };
  wahr("der Bildknopf steht in der KI-Zeile", !!bildKnopf() && !!bildKnopf().closest(".ki-zeile"));
  ist("die Dateiwahl nimmt nur Bilder", bildWahl().accept, "image/*");
  ist("Bildknopf ohne id (Schaltplan)", bildKnopf().id, "");
  ist("Dateiwahl ohne id (Schaltplan)", bildWahl().id, "");
  // Bild allein, Feld leer.
  eingabe().value = "";
  await waehle();
  ist("das Bild wurde gelesen", gelesen, 1);
  ist("leeres Feld: kein Hinweis", bildHinweis, "");
  ist("das Bild-Preset ist aktiv", preset().value, KI_PRESET_ID);
  wahr("grün, mit „aus Bild“", status().classList.contains("an") && /Aktiv: KI · Leerer Bahnsteig · aus Bild/.test(status().textContent || ""));
  wahr("und mit dem, was die KI gesehen hat", /Gesehen: Ein leerer Bahnsteig im Nebel/.test(q(".ki-status .ki-befund")?.textContent || ""));
  wahr("das Schloss ist zu", schlossZu());
  ist("das Bild selbst wird nicht gespeichert", /QUJD/.test(localStorage.getItem("divergenz_ki_preset_v1") || ""), false);
  aufbauen();
  wahr("der Befund übersteht den Neuaufbau", /Gesehen: Ein leerer Bahnsteig/.test(status().textContent || ""));
  // Bild mit Begriff: der Begriff lenkt.
  eingabe().value = " Kafka ";
  await waehle();
  ist("der Begriff geht als Richtung mit", bildHinweis, "Kafka");
  // Ein lokales Textmodell kann keine Bilder: verständliche Meldung.
  bildModus = "fehler";
  await waehle();
  wahr("lokales Modell ohne Bildverständnis: Hinweis auf Vision",
    status().classList.contains("fehler") && /Vision-Modell/.test(status().textContent || ""));
  ist("das vorige Preset bleibt dabei stehen", preset().value, KI_PRESET_ID);
  bildModus = "gut";
  // Weder Begriff noch Bild.
  eingabe().value = ""; kiKnopf().click(); await warte();
  wahr("ohne beides: Meldung nennt auch das Bild", /Bild wählen/.test(status().textContent || ""));
  // Der Auftrag.
  const bp = buildBildPresetPrompt("Kafka");
  wahr("Auftrag: Bildbefund verlangt", /"bildbefund"/.test(bp));
  wahr("Auftrag: keine Namen realer Personen", /OHNE Namen erkannter, realer Personen/.test(bp));
  wahr("Auftrag: die Richtung steht drin", /Deute das Bild in Richtung: Kafka/.test(bp));
  wahr("Auftrag: der ganze 2.0-Auftrag folgt", /"version": "2.0"/.test(bp) && /beigefügte Bild/.test(bp));
  wahr("ohne Richtung keine Richtungszeile", !/Deute das Bild/.test(buildBildPresetPrompt("")));
  presetSchloss().click(); knopf(/Alles würfeln/).click();

  // ── 6 · Zusagen, die eine Messung nicht sieht ────────────────────────────
  const css = readFileSync("src/ui/theme.css", "utf8");
  const studio = readFileSync("src/ui/studio.ts", "utf8");
  const gruen = css.match(/--gruen-ok:\s*([^;]+);/)?.[1]?.trim() || "";
  ist("es gibt die Variable für das Grün", gruen, "hsl(120 65% 42% / 0.20)");
  wahr("sie ist dasselbe Grün wie das volle Grün der vier W",
    /hsl\(\$\{hue\} 65% 42% \/ 0\.20\)/.test(studio) && /120 \* Math\.max/.test(studio));
  wahr("die grüne Zeile benutzt sie", /\.ki-status\.an\{background:var\(--gruen-ok\)/.test(css));
  ist("kein zweites, leicht anderes Grün für den Status", (css.match(/\.ki-status[^{]*\{[^}]*hsl\(/g) || []).length, 0);
  wahr("der Auftrag verbietet Zitate bei Autoren und Werken", /KEINE Zitate/.test(buildPreset2Prompt("Kafka")));
  wahr("die Hilfe erklärt es", /KI-Preset im Studio/.test(readFileSync("src/ui/helpView.ts", "utf8")));

  console.log(`Prüfstand KI-Preset — ${geprueft} Prüfungen, ${bestanden} bestanden`);
  const proc = globalThis as unknown as { process?: { exit: (c: number) => void } };
  if (fails.length) {
    console.error(`\n❌ KI-Preset: ${fails.length} Fehler:`);
    fails.forEach((f) => console.error("  - " + f));
    proc.process?.exit(1);
  } else {
    console.log(`\n✅ KI-Preset: alle ${geprueft} Prüfungen bestanden.`);
    proc.process?.exit(0);
  }
})();
