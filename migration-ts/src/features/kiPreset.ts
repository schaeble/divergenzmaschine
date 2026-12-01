// KI-Preset im Studio (4.394.0, gewünscht): Aus einem beliebigen Begriff —
// Titel, Autor, Stichwort — baut die KI im Hintergrund ein Preset 2.0. Es ist
// VORÜBERGEHEND: Es erscheint nicht in der Liste zum Ankreuzen und landet nicht
// bei den eigenen Presets. Es hält, solange das Preset-Schloss zu ist, auch über
// einen Neustart; mit offenem Schloss ersetzt es der nächste Wurf, und dann ist
// es weg.
//
// Deshalb ein EIGENER Speicherplatz, getrennt von den gespeicherten 2.0-Presets
// (USER2_KEY). Läge es dort, stünde es in der Liste — genau das sollte es nicht.
//
// Mitgenommen werden Wörter und Dramaturgie. Nicht mitgenommen: die
// Einstellungen (Ton, Form …) und die Kontext-Begriffe für die lebendigen
// Pools. Die Pools nehmen Begriffe dauerhaft auf — ein vorübergehendes Preset
// darf keine bleibenden Spuren hinterlassen. Und Ton/Form bleiben, was der
// Benutzer im Studio eingestellt oder gesperrt hat.
import type { Bank } from "../types";
import type { DramaData } from "../generation/dramaturgie";
import { leseBilddatei } from "./zeitungsbilder";
import { zerlegeDatenUrl } from "./bildsammler";
import { generateAiPreset2, generateAiPreset2Bild, preset2Drama, type AiPreset2 } from "./preset2";

/** Wert des unsichtbaren Eintrags in der Preset-Auswahl (wie Auto-Mix, Mehrfachauswahl). */
export const KI_PRESET_ID = "__ki__";
const KI_PRESET_KEY = "divergenz_ki_preset_v1";

export interface KiPreset {
  /** Was der Benutzer eingegeben hat. */
  begriff: string;
  /** Der Name, den die KI dem Preset gegeben hat. */
  name: string;
  bank: Bank;
  drama: DramaData | null;
  /** Aus einem Bild entstanden (4.396.0)? Dann steht hier, was die KI darin
   *  gesehen hat — damit man ein Missverständnis sofort bemerkt. */
  ausBild?: boolean;
  befund?: string;
}

export function ladeKiPreset(): KiPreset | null {
  try {
    const r = localStorage.getItem(KI_PRESET_KEY);
    if (!r) return null;
    const o = JSON.parse(r) as KiPreset;
    return o && o.bank && typeof o.name === "string" ? o : null;
  } catch { return null; }
}
export function speichereKiPreset(p: KiPreset): void {
  try { localStorage.setItem(KI_PRESET_KEY, JSON.stringify(p)); } catch { /* voll */ }
}
export function verwirfKiPreset(): void {
  try { localStorage.removeItem(KI_PRESET_KEY); } catch { /* egal */ }
}

/** Die Bezeichnung überall, wo das Preset genannt wird: „KI · Name". */
export const kiPresetLabel = (p: KiPreset): string => `KI · ${p.name || p.begriff}`;

// Der Erzeuger ist austauschbar, damit die Prüfbank ohne Netz und ohne
// Schlüssel den ganzen Ablauf im Studio durchspielen kann.
type Erzeuger = (begriff: string) => Promise<AiPreset2>;
let erzeuger: Erzeuger = (b) => generateAiPreset2(b);
export function setzeKiErzeuger(f: Erzeuger | null): void { erzeuger = f || ((b) => generateAiPreset2(b)); }

type BildErzeuger = (bild: { media: string; daten: string }, hinweis: string) => Promise<AiPreset2 & { befund: string }>;
let bildErzeuger: BildErzeuger = (b, h) => generateAiPreset2Bild(b, h);
export function setzeKiBildErzeuger(f: BildErzeuger | null): void { bildErzeuger = f || ((b, h) => generateAiPreset2Bild(b, h)); }

// Das Bild wird vor dem Senden verkleinert (höchstens 1200 px) und IMMER neu
// kodiert — so verlässt es das Gerät ohne Metadaten (Ort, Kamera, Zeit).
type BildLeser = (f: File) => Promise<{ media: string; daten: string }>;
const leserVorgabe: BildLeser = async (f) => {
  const r = await leseBilddatei(f, true);
  const z = zerlegeDatenUrl(r.daten);
  if (!z) throw new Error("Das Bild ließ sich nicht umwandeln.");
  return z;
};
let bildLeser: BildLeser = leserVorgabe;
export function setzeKiBildLeser(f: BildLeser | null): void { bildLeser = f || leserVorgabe; }
export const leseKiBild = (f: File): Promise<{ media: string; daten: string }> => bildLeser(f);

/** Wie erzeugeKiPreset, aber aus einem Bild; der Begriff im Feld lenkt nur die
 *  Deutung und darf leer sein. Das Bild selbst wird nicht gespeichert. */
export async function erzeugeKiPresetAusBild(bild: { media: string; daten: string }, hinweis: string): Promise<KiPreset> {
  const h = hinweis.trim();
  const r = await bildErzeuger(bild, h);
  return { begriff: h, name: (r.name || "Bild").trim(), bank: r.bank, drama: preset2Drama(r.obj), ausBild: true, befund: r.befund };
}

/** Ruft die KI und baut daraus das vorübergehende Preset. Wirft bei Fehlern —
 *  gespeichert wird erst, was vollständig und gültig ist. */
export async function erzeugeKiPreset(begriff: string): Promise<KiPreset> {
  const b = begriff.trim();
  if (!b) throw new Error("Erst einen Begriff eingeben.");
  const r = await erzeuger(b);
  return { begriff: b, name: (r.name || b).trim(), bank: r.bank, drama: preset2Drama(r.obj) };
}
