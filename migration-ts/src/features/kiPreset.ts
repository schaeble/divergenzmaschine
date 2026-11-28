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
import { generateAiPreset2, preset2Drama, type AiPreset2 } from "./preset2";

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

/** Ruft die KI und baut daraus das vorübergehende Preset. Wirft bei Fehlern —
 *  gespeichert wird erst, was vollständig und gültig ist. */
export async function erzeugeKiPreset(begriff: string): Promise<KiPreset> {
  const b = begriff.trim();
  if (!b) throw new Error("Erst einen Begriff eingeben.");
  const r = await erzeuger(b);
  return { begriff: b, name: (r.name || b).trim(), bank: r.bank, drama: preset2Drama(r.obj) };
}
