// Studio-Tab: Kontext, Regler, Preset, Generieren/Variante/Kopieren,
// Lesemodus (Vollbild) und Vorlesen (SpeechSynthesis).
import type { GenInput, FormKind } from "../types";
import { loadBank, saveBank } from "../storage";
import { getAllPresets, saveActiveBankLabel, buildAutoMixBank, buildMergedBank, lastAutoMixSources, AUTOMIX_ID, presetLabel } from "../wordbank";
import { markedPresetOptions, getUserPreset2 } from "../features/preset2";
import { setDramaData, hasDramaData, loadDramaData } from "../generation/dramaturgie";
import { loadUmwelt, saveUmwelt, umweltTeile, type UmweltWirkung } from "../features/umwelt";
import { RESSORTS, RESSORT_IDS } from "../features/ressorts";
import { builtinDrama } from "../presets.drama.data";
import { loadKnobs, saveKnobs, KNOB_VORGABE, KNOB_SPANNE, regle, loadZiele, vergissVerlauf, type Knobs, type ZielQuelle } from "../features/knobs";
import { buildStory } from "../generation/buildStory";
import { getMarkovTraceFor } from "../generation/markovTrace";
import { buildModelFromCorpus, savePersistentCorpus } from "../corpus";
import { feedLivePools, LIVE_W } from "../features/livepools";
import { enforceWordTarget } from "../generation/length";
import { randomContext } from "../generation/context";
import { titelFuer } from "../generation/titel";
import { archivEintraege, eintragNachId, bauformAendern, ladeQuelle, setzeQuelle, platzBrauchbar, bogenFuerErzeugung, SCHLAGFOLGEN, bogenBeschriftung, letzterGezogen } from "../features/erzaehlerbank";
import { phasenAusSchlagfolge } from "../atoms/assemble";
import { ladeKurve, speichereKurve, schlagfolgeAusKurve, reglerAusKurve, kurveSpitzen, KURVEN_VORLAGEN, STUETZEN } from "../features/spannungskurve";
import { zeitlupeSchalten, zeitlupeLesen, stufenDiff } from "../features/zeitlupe";
import { variabilitaetFuer, messeUndMerke, variabilitaetWort } from "../features/variabilitaet";
import { ladeFaden, speichereFaden, fadenAus, schlagDerFolge, BAUFORM_JE_SCHLAG, SCHLAG_NAME, dingSatz, fadenstaerke, fadenBeschreibung, SERIEN_DRAMATURGIE, serienDramaturgieAn, setzeSerienDramaturgie, serienBeschreibung, dingStufe, serienEcho } from "../features/faden";
import { setBogenOverride } from "../generation/dramaturgie";
import { ziehVorrat, vorratStand, type VorratFund } from "../features/wikisammler";
import { ziehBildvorrat, ladeBildvorrat, type BildFund } from "../features/bildsammler";
import { ziehThema, themenStand } from "../features/themenpool";
import { ziehFrage, fragenStand } from "../features/fragen";
import { normWhere, normWhen, normWho, rateWhere, rateWhen, rateWho } from "../generation/ctxnorm";
import { getTraceFor, fuegeteilAnteil } from "../atoms/trace";
import { saveSchnappschuss, loadSchnappschuss } from "../features/sources";
import { renderTextstruktur } from "./structureView";
import { mischAbstand } from "../features/register";
import {
  ladeIndex, sichereIndex, mischeIndex, woerterVon, markiereBehalten,
  textSchluessel as indexSchluessel,
} from "../features/textindex";
import { analysiereHerkunft, QUELLEN_LABEL, w4Varianten } from "../features/sources";
import { extractLeadVerb, looksLikeFullClause, splitSpeakers } from "../generation/wordcls";
import { el, select, field, textInput, button } from "./dom";
import {
  TONE_OPTS, FORM_OPTS, STRUCTURE_OPTS, MODE_OPTS, PERSP_OPTS, RHYTHM_OPTS,
  TENSION_OPTS, CAST_OPTS, INSTAB_OPTS,
  VARIANZ_OPTS, DISRUPTOR_OPTS, MARKOV_OPTS, ARCH_OPTS, WELT_OPTS,
} from "../generation/optionen";
import { erkenneLage, erkenneErzaehler, erkenneZeit, erkenneGrundsatz, istNurName, LAGEN } from "../features/weltblatt";
import { utopieMaterial } from "../features/utopieMaterial";
import { utopieTitel } from "../generation/utopie";
import { erkenneHeld, maerchenTitelAusText } from "../generation/maerchen";
import { erkenneTiere, erkenneLehre, schemaFuerTiere, fabelTitelAusText } from "../generation/fabel";
import { erkenneGruendung, istEigenname, mythosTitelAusText } from "../generation/mythos";
import { wuerfleGattung4W, wuerfleFormUndGattung, gattungKopfKontext, gattungSaat, KOPF_WOVON } from "../features/gattungWurf";
import {
  ladeStand as ladeReiter, sichereStand as sichereReiter, ordne as ordneReiter,
  verschiebe as verschiebeReiter, schalte as schalteReiter, derKanon, PFLICHT as REITER_PFLICHT,
} from "../features/reiter";
import { icon } from "./icons";
import { saveAnlage } from "../features/schaltplan";
import {
  KOPF_FORMEN, LAENGE_NAMEN, REIBUNG_NAMEN, REIBUNG_STUFEN, PROBEN,
  stellung as kopfStellung, ladeWahl as ladeKopfWahl, sichereWahl as sichereKopfWahl, probeAus, ziehSaat, kopfKontext, type VierW,
} from "../features/einfach";
import { waehleGespreizt } from "../features/register";
import { wuerfleVierW } from "../features/wuerfeln";
import { openReader } from "./reader";
import { worldLogGeneration, worldFillContext } from "../features/world";
import { uebernehmeKontext, geaendert as geaenderteFelder, offeneQuellen, ziehQuelle, QUELLE_LABEL, W4_FELDER, type W4 } from "../features/kontext";
import { loadTreasury, addToTreasury, addToTreasurySecret, clearTreasury } from "../features/treasury";
import { speichereText } from "../features/textexport";
import { trageUrteilEin, neigung, abneigung, ladeGeschmack, REGLER_NAME } from "../features/geschmack";
import { schwaecheLivePools } from "../features/livepools";
import { VERSION as DM_VERSION } from "../version";
import { THEMES, loadTheme, applyTheme, loadAccent, saveAccent, applyAccent } from "../features/theme";
import {
  loadAiKey, saveAiKey, loadAiModel, saveAiModel, loadAnbieter, saveAnbieter, type KiAnbieter,
  loadLokalUrl, saveLokalUrl, loadLokalModell, saveLokalModell, lokalModelle, callClaudeEx, LOKAL_URL_VORGABE,
  lmsDenkenAbschaltbar, kiBereit, kiLokal,
} from "../features/ki";
import { KI_PRESET_ID, ladeKiPreset, speichereKiPreset, verwirfKiPreset, kiPresetLabel, erzeugeKiPreset, erzeugeKiPresetAusBild, leseKiBild, type KiPreset } from "../features/kiPreset";
import { storageReport, lesePosten, formatBytes } from "../features/storage-status";
import { loadFont, loadFontSize, saveFontPrefs, applyStoryFont } from "../features/fonts";
import { runProbe, runRanking, bestOf, type Ranking } from "../generation/scoring";
import { TONE_DATA } from "../generation/tone.data";
import { liveTexts } from "../features/livepools";

// Überlebt den Tab-Wechsel: mountStudio läuft bei jeder Rückkehr neu.
let studioSchonGewuerfelt = false;
const studioReglerStand: Record<string, string> = {};
/** Ein Wurf, der ANDERSWO gefallen ist (Schaltplan im Reiter Diagnose), wird
 *  hier hinterlegt. Ohne das zeigte der Plan Stellungen, die das Studio bei der
 *  Rückkehr gar nicht hätte — der Plan wäre dann selbst die Rateei, die er
 *  abschaffen soll. Die Rückkehr in den Reiter liest genau diesen Stand. */
export function uebernimmWurf(nachId: Record<string, string>): void {
  for (const [id, wert] of Object.entries(nachId)) studioReglerStand[id] = wert;
}

export function mountStudio(root: HTMLElement): void {
  // Woher die vier W beim letzten Wurf kamen — wandert in die Ablage, aus der
  // der Schaltplan unter Diagnose liest.
  let letzteQuelle = "";
  root.innerHTML = "";
  const wrap = el("div", {});

  const where = textInput("f-where", "Wo?", "auf der Schafsweide");
  const when = textInput("f-when", "Wann?", "vor langer Zeit");
  const who = textInput("f-who", "Wer? (mehrere durch Komma = Dialog)", "Baucis, Philemon");
  const what = textInput("f-what", "Was passiert?", "ein Wunder geschieht");
  // Der letzte Studiotext für Werkstatt, Diagnose & Co. — und daneben die vier
  // W, aus denen er entstand (4.395.1). Die Werkstatt schickt sie dem Gerüst
  // mit, aber nur, wenn ihr Rohtext genau dieser Text ist; ein Text aus dem
  // Verlauf oder einer Übergabe trägt keinen Kontext (die Felder können längst
  // anderes zeigen).
  const merkeText = (t: string, mitKontext: boolean): void => {
    try {
      localStorage.setItem("dm_last_text", t);
      localStorage.setItem("dm_last_ctx", JSON.stringify(mitKontext
        ? { text: t, where: where.value.trim(), when: when.value.trim(), who: who.value.trim(), what: what.value.trim() }
        : { text: "" }));
    } catch { /* voll */ }
  };
  // ── Welt (4.373.0), in der Oberfläche „Gattung" ──────────────────────────
  // „Welt" heißt dort schon der Reiter des Weltensimulators und im einfachen
  // Kopf die Einteilung real/gehoben/irreal; ein drittes „Welt" hätte
  // verwechselt werden können. Intern bleibt der Name.
  //
  // Steht neben Ton und Form, gehört aber zu den vier W: Bei „Utopie"
  // beschreiben sie eine Welt statt eines Ereignisses. Früh angelegt, weil
  // die Hinweiszeilen unter den Feldern sie lesen.
  //
  // Seit 4.382.0 MIT Schloss, anfangs geschlossen (dann bleibt alles wie
  // vorher). Offen zieht „Alles würfeln" ZUERST eine Gattung und würfelt die
  // vier W danach aus ihrem Vorrat — so passen die Felder zur Gattung. Der
  // gewöhnliche Würfel der Stilregler lässt sie in Ruhe: Er fasst die vier W
  // nicht an, und eine neue Gattung mit alten Feldern passte nie.
  const WELT_KEY = "divergenz_welt_v1";
  const WELT_4W_KEY = "divergenz_welt_4w_v1";
  const welt = select("f-welt", WELT_OPTS, "keine");
  try { const w = localStorage.getItem(WELT_KEY); if (w && WELT_OPTS.some(([v]) => v === w)) welt.value = w; } catch { /* egal */ }
  // „Welt an" heißt: Utopie ODER Dystopie (4.375.0). Beide bauen aus dem
  // Weltblatt; was sie unterscheidet, steht in generation/utopie.ts.
  const istUtopie = (): boolean => welt.value === "utopie" || welt.value === "dystopie";
  const istDystopie = (): boolean => welt.value === "dystopie";
  // Irgendeine Gattung mit eigenem Gerüst (Utopie, Dystopie, Märchen, 4.376.0).
  const istGattung = (): boolean => welt.value !== "keine";
  // Wo eine Gattung wirkt: in Prosa und, seit 4.386.0, im Multi-Shot — dessen
  // Shots erzählen den Prosatext der Gattung nach.
  const gattungsForm = (f: string): boolean => f === "prose" || f === "video";
  const istMaerchen = (): boolean => welt.value === "maerchen";
  const istFabel = (): boolean => welt.value === "fabel";
  const istMythos = (): boolean => welt.value === "mythos";
  const gattungName = (): string => welt.options[welt.selectedIndex]?.text || welt.value;
  const clearable = (input: HTMLInputElement): HTMLElement => {
    const x = el("button", { class: "clr", type: "button", title: "Feld leeren" }, "×");
    x.addEventListener("click", () => { input.value = ""; input.dispatchEvent(new Event("input")); input.focus(); });
    return el("div", { class: "inwrap" }, input, x);
  };
  // Festhalter: gesperrte Regler/Felder bleiben beim Würfeln unverändert (persistiert).
  const LOCK_KEY = "divergenz_studio_locks_v1";
  const locked = new Set<string>((() => { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || "[]") as string[]; } catch { return []; } })());
  const saveLocks = (): void => { try { localStorage.setItem(LOCK_KEY, JSON.stringify([...locked])); } catch { /* voll */ } };
  // Gesperrte Felder merken sich zusätzlich ihren Wert über den Neustart.
  const LOCKVAL_KEY = "divergenz_locked_vals_v1";
  const lockVals: Record<string, string> = (() => { try { return JSON.parse(localStorage.getItem(LOCKVAL_KEY) || "{}") as Record<string, string>; } catch { return {}; } })();
  const saveLockVals = (): void => { try { localStorage.setItem(LOCKVAL_KEY, JSON.stringify(lockVals)); } catch { /* voll */ } };
  // Das Gattungs-Schloss ist beim ersten Start nach 4.382.0 zu — wer es nie
  // anfasst, merkt keinen Unterschied. Danach gilt, was der Nutzer setzt.
  try {
    if (!localStorage.getItem("divergenz_welt_schloss_v1")) {
      locked.add(welt.id); lockVals[welt.id] = welt.value;
      saveLocks(); saveLockVals();
      localStorage.setItem("divergenz_welt_schloss_v1", "1");
    }
  } catch { /* egal */ }
  const lockCtrls: Record<string, HTMLSelectElement | HTMLInputElement> = {};
  // Ein Schloss kann jetzt an MEHREREN Stellen stehen (Werkzeugkasten und Chip).
  // Die Maler werden deshalb mit ihrem Knopf gefuehrt: Die Chipzeile wird bei
  // jeder Erzeugung neu gebaut, ihre alten Knoepfe haengen dann im Nichts und
  // wuerden die Liste sonst unbegrenzt fuellen.
  type Maler = { b: HTMLButtonElement; paint: () => void };
  const lockPainters: Record<string, Maler[]> = {};
  // Haekchen speichern ihren Zustand in .checked, nicht in .value - ohne diese
  // Unterscheidung merkte sich das Schloss bei Editieren, Struktur und Bauplan nichts.
  const istHaken = (c: HTMLSelectElement | HTMLInputElement): boolean =>
    c instanceof HTMLInputElement && c.type === "checkbox";
  const wertVon = (c: HTMLSelectElement | HTMLInputElement): string =>
    istHaken(c) ? ((c as HTMLInputElement).checked ? "1" : "0") : c.value;
  const setzeWert = (c: HTMLSelectElement | HTMLInputElement, v: string): void => {
    if (istHaken(c)) {
      const h = c as HTMLInputElement;
      if (h.checked !== (v === "1")) { h.checked = v === "1"; h.dispatchEvent(new Event("change")); }
    } else c.value = v;
  };
  const restoreLocked = (): void => { for (const id of locked) { const c = lockCtrls[id]; if (c && lockVals[id] !== undefined) setzeWert(c, lockVals[id]!); } };
  // Name je Schloss — für die Anzeige, welche Schlösser zu sind.
  const lockNamen: Record<string, string> = {};
  const lockName = (id: string): string => {
    if (lockNamen[id]) return lockNamen[id]!;
    const c = lockCtrls[id];
    const lbl = c?.closest(".field, .lenrow, .ansichtchk")?.querySelector(".field-label > span, .mlabel > span, label");
    return (lbl?.textContent || id.replace(/^f-/, "")).trim().replace(/\s+—.*$/, "");
  };
  const lockBtn = (ctrl: HTMLSelectElement | HTMLInputElement, name?: string): HTMLButtonElement => {
    lockCtrls[ctrl.id] = ctrl;
    if (name) lockNamen[ctrl.id] = name;
    const upd = (): void => { if (locked.has(ctrl.id)) { lockVals[ctrl.id] = wertVon(ctrl); saveLockVals(); } };
    ctrl.addEventListener("input", upd); ctrl.addEventListener("change", upd);
    const b = el("button", { class: "lockbtn", type: "button", title: "Beim Würfeln festhalten (Wert bleibt auch nach Neustart)" }) as HTMLButtonElement;
    const paint = (): void => { b.innerHTML = ""; b.append(icon(locked.has(ctrl.id) ? "lock" : "lockOpen")); b.classList.toggle("on", locked.has(ctrl.id)); };
    const liste = (lockPainters[ctrl.id] ||= []);
    liste.push({ b, paint });
    const repaint = (): void => {
      const l = lockPainters[ctrl.id] || [];
      const lebend = l.filter((m) => m.b === b || m.b.isConnected);
      l.length = 0; l.push(...lebend);
      lebend.forEach((m) => m.paint());
    };
    b.addEventListener("click", () => {
      if (locked.has(ctrl.id)) { locked.delete(ctrl.id); delete lockVals[ctrl.id]; }
      else { locked.add(ctrl.id); lockVals[ctrl.id] = wertVon(ctrl); }
      saveLocks(); saveLockVals(); repaint(); updOeffnen();
    });
    paint(); return b;
  };
  // ── Alle Schlösser öffnen ──────────────────────────────────────────────
  // Gewünscht: ein Schalter im Studio, der alle Schlösser auf einmal öffnet.
  // Schlösser sitzen verstreut — Werkzeugkasten, Chips, Stellschrauben —, und
  // wer zwölf davon gesetzt hat, sucht sie sonst einzeln. Der Knopf zählt
  // mit, damit man sieht, ob überhaupt eines zu ist, und ist ohne Schlösser
  // ausgegraut. Die Werte bleiben stehen; nur der Schutz vor dem Würfel fällt.
  const alleSchloesserOeffnen = (): void => {
    const ids = [...locked];
    locked.clear();
    for (const id of ids) { delete lockVals[id]; (lockPainters[id] || []).forEach((m) => m.paint()); }
    saveLocks(); saveLockVals(); updOeffnen();
  };
  const oeffnenLbl = el("span", {});
  const oeffnenBtn = el("button", { type: "button", title: "Alle Schlösser auf einmal öffnen — die Werte bleiben stehen, nur der Schutz vor dem Würfel fällt." }, icon("lockOpen"), " ", oeffnenLbl) as HTMLButtonElement;
  // Gewünscht: Der Knopf zeigt, WELCHE Schlösser zu sind — als Liste im
  // Knopf selbst („2 Schlösser öffnen: Markov · Ton"), damit man nicht
  // suchen muss; bei vielen gekürzt, die volle Liste im Tooltip.
  const updOeffnen = (): void => {
    const n = locked.size;
    const namen = [...locked].map(lockName);
    const kurz = namen.length > 4 ? namen.slice(0, 4).join(" · ") + ` · +${namen.length - 4}` : namen.join(" · ");
    oeffnenLbl.textContent = n === 0 ? "Keine Schlösser" : (n === 1 ? "1 Schloss öffnen: " : `${n} Schlösser öffnen: `) + kurz;
    oeffnenBtn.title = n === 0
      ? "Kein Regler ist gesperrt."
      : "Gesperrt: " + namen.join(", ") + " — ein Klick öffnet alle. Die Werte bleiben stehen, nur der Schutz vor dem Würfel fällt.";
    oeffnenBtn.disabled = n === 0;
  };
  oeffnenBtn.addEventListener("click", alleSchloesserOeffnen);
  updOeffnen();

  const lockField = (label: string, sel: HTMLSelectElement): HTMLElement =>
    el("div", { class: "field" }, el("span", { class: "field-label lockrow" }, el("span", {}, label), lockBtn(sel, label)), sel);

  const ctxDice = el("button", {}, icon("dice"), " Kontext würfeln");
  ctxDice.addEventListener("click", () => { const c = istGattung() ? wuerfleGattung4W(welt.value) : randomContext(); if (!locked.has(where.id)) where.value = c.where; if (!locked.has(when.id)) when.value = c.when; if (!locked.has(who.id)) who.value = c.who; if (!locked.has(what.id)) what.value = c.what; updHints(); ctxSichern(); });
  // Wiki-Taste: derselbe Griff wie der Würfel, nur aus dem Sammler-Vorrat.
  // Sie greift NICHT ins Netz — sie liest, was der Reiter „Sammler“ abgelegt
  // hat, und arbeitet damit auch offline.
  // „Alles würfeln": der Kontext aus der WELT (Figuren, Orte, Zeitleiste des
  // Reiters Welt — bevorzugt eine Figur mit Spannung, das „Was" aus ihrem
  // Status) UND alle Stilregler in einem Griff. Der Unterschied zu „Kontext
  // würfeln": Dort kommen die vier W aus einem festen Zufallsvorrat, hier aus
  // dem, was in deiner Welt schon geschehen ist. Gesperrte Felder und Regler
  // bleiben, wie sie sind — sonst wäre das Schloss wertlos.
  const alleBtn = el("button", { class: "primary", title: "Vier W aus einer gewürfelten Quelle (Welt, Wiki-Vorrat oder Bildvorrat) + alle Stilregler (gesperrte bleiben)" }, icon("dice"), " Alles würfeln");
  alleBtn.addEventListener("click", () => {
    const felder = {
      where: { id: where.id, wert: where.value }, when: { id: when.id, wert: when.value },
      who: { id: who.id, wert: who.value }, what: { id: what.id, wert: what.value },
    };
    // Die Quelle wird mitgewürfelt: Welt, Wiki-Vorrat oder Bildvorrat, je
    // nachdem, was gefüllt ist. Welche es war, sagt die Zeile darunter — sonst
    // wüsste man bei vier gleichen Feldern nicht, ob der Vorrat leer war.
    // Bei gewählter Gattung (4.381.0) kommen die vier W aus ihrem eigenen
    // Vorrat. Die Ereignis-Quellen lieferten „Ich kam als Hai nach Velwen"
    // und einen Grundsatz „Sucht Nahrung." — Werte, die keine Gattung liest.
    // Offenes Gattungs-Schloss (4.382.0): erst die Gattung, dann alles andere.
    // Seit 4.392.0 fällt zuerst die Form (gemeldet: „verändert die Form nicht,
    // Prosa überwiegt"), und die Gattung richtet sich nach ihr.
    {
      const wurf = wuerfleFormUndGattung({ form: form.value, formZu: locked.has(form.id), welt: welt.value, weltZu: locked.has(welt.id), formen: Array.from(form.options).map((o) => o.value) });
      if (wurf.form !== form.value) { form.value = wurf.form; studioReglerStand[form.id] = wurf.form; form.dispatchEvent(new Event("change")); }
      if (wurf.welt !== welt.value) gattungUmschalten(wurf.welt);
    }
    const gattungWurf = istGattung();
    const quelle = gattungWurf ? "welt" : ziehQuelle(offeneQuellen(vorratStand().funde, ladeBildvorrat().length, themenStand().funde));
    let vorschlag: Partial<Record<W4, string>> = {};
    let woher: string = gattungWurf ? `Gattung · ${gattungName()}` : QUELLE_LABEL[quelle];
    let omniStil: Record<string, string> | null = null;
    let omniGew = "";
    if (gattungWurf) {
      vorschlag = wuerfleGattung4W(welt.value);
    } else if (quelle === "wiki") {
      const f = ziehVorrat();
      if (f) { vorschlag = f.ctx; woher = `Wiki · ${f.titel}`; } else vorschlag = worldFillContext();
    } else if (quelle === "abschrift") {
      const f = ziehBildvorrat();
      if (f) { vorschlag = f.ctx; woher = `Abschrift · ${f.name}`; } else vorschlag = worldFillContext();
    } else if (quelle === "thema") {
      const f = ziehThema();
      if (f) { vorschlag = f.ctx; woher = `Thema · ${f.themaLabel}`; } else vorschlag = worldFillContext();
    } else if (quelle === "fragen") {
      const f = ziehFrage();
      vorschlag = { where: f.where, when: f.when, who: f.who, what: f.what };
      woher = `Fragen · ${f.who}`;
    } else if (quelle === "omni") {
      // Die Wahrnehmung gibt die Stilregler mit vor; sie werden weiter unten
      // NACH dem allgemeinen Wurf gesetzt, sonst überschriebe er sie sofort.
      const ow = wuerfleVierW({ where: where.value, when: when.value, who: who.value, what: what.value },
        locked, "omni");
      vorschlag = ow.w4; woher = ow.quelle; omniStil = ow.regler || null; omniGew = ow.gewicht || "";
    } else if (quelle === "ideen") {
      // Der Reiter Ideen ist seit 4.297.0 eine Quelle wie die Welt. Der Einwand
      // dazu war berechtigt: Eine Prämisse trägt dieselben vier W, und der Weg
      // „→ Studio" übergibt seit jeher genau die.
      const iw = wuerfleVierW({ where: where.value, when: when.value, who: who.value, what: what.value },
        locked, "ideen");
      vorschlag = iw.w4; woher = iw.quelle;
    } else {
      vorschlag = worldFillContext();
    }
    // Die Regel steht in `uebernehmeKontext` und wird dort geprüft: Ein
    // gesperrtes Feld bleibt, ein leerer Vorschlag überschreibt nichts.
    // Bei der Gattung darf ein leerer Vorschlag ein Feld leeren — „Wann" bei
    // der Fabel, „Es war einmal" beim Märchen sind gewollt leer.
    const neu = gattungWurf
      ? Object.fromEntries(W4_FELDER.map((f) => [f, locked.has(felder[f].id) ? felder[f].wert : (vorschlag[f] ?? "")])) as Record<W4, string>
      : uebernehmeKontext(felder, vorschlag, (id) => locked.has(id));
    const bewegt = geaenderteFelder(felder, neu);
    where.value = neu.where; when.value = neu.when; who.value = neu.who; what.value = neu.what;
    // Drei Fälle, drei Sätze. „Alle gesperrt" und „der Vorschlag stand schon
    // da" sehen gleich aus und sind es nicht — bei einem Vorrat mit einem
    // einzigen Fund passiert das Zweite dauernd.
    const alleZu = W4_FELDER.every((f) => locked.has(felder[f].id));
    wikiHint.textContent = bewegt.length ? `${woher}: ${bewegt.length} von 4 Feldern`
      : alleZu ? "alle vier Felder sind gesperrt"
      : `${woher}: nichts Neues dabei`;
    wikiTitel(); abschriftTitel(); themaTitel();
    letzteQuelle = woher;
    updHints(); ctxSichern();
    rollAlle(true);
    // Erst jetzt: Was die Wahrnehmung vorgibt, steht über dem allgemeinen Wurf.
    if (omniStil) {
      const setzeStil = (el: HTMLSelectElement, v: string | undefined): void => {
        if (!v || locked.has(el.id)) return;
        if (!Array.from(el.options).some((o) => o.value === v)) return;
        el.value = v; studioReglerStand[el.id] = v;
      };
      // Die Form ist seit 4.392.0 schon gewürfelt; der Wahrnehmungs-Stil der
      // Quelle setzt sie nicht mehr (er zog sie sonst wieder zu seinen Formen).
      setzeStil(structure, omniStil["structure"]);
      setzeStil(persp, omniStil["perspective"]); setzeStil(rhythm, omniStil["rhythm"]);
      setzeStil(varianz, omniStil["varLevel"]); setzeStil(mode, omniStil["mode"]);
      setzeStil(tone, omniStil["tone"]); setzeStil(markov, omniStil["markovMode"]);
      setzeStil(archA, omniStil["archetypeA"]); setzeStil(archB, omniStil["archetypeB"]);
      if (omniGew) {
        const g = omniGew.split("/");
        [wWo, wWann, wWer, wWas].forEach((sl, i) => {
          if (locked.has(sl.id) || g[i] === undefined) return;
          sl.value = g[i]!; sl.dispatchEvent(new Event("input"));
        });
      }
    }
    renderPresetChecks();
    generate();
    anlageSichern();
  });

  const wikiBtn = el("button", {}, icon("book"), " Wiki");
  const wikiHint = el("span", { class: "ctxhint" });
  const wikiTitel = (): void => {
    const st = vorratStand();
    wikiBtn.title = st.funde
      ? `Zufälliger Fund aus dem Sammler-Vorrat (${st.funde} Funde aus ${st.tage} ${st.tage === 1 ? "Tag" : "Tagen"}) — ohne Netz`
      : "Der Sammler-Vorrat ist leer — im Reiter „Sammler“ einen Tag holen";
  };
  wikiTitel();
  wikiBtn.addEventListener("click", () => {
    const f: VorratFund | null = ziehVorrat();
    if (!f) {
      wikiHint.textContent = "Vorrat leer — im Reiter „Sammler“ einen Tag holen";
      return;
    }
    // Leere Werte eines Fundes lassen das Feld stehen: Der Sammler füllt nur,
    // was er aus den Strukturdaten sicher bestimmen konnte.
    const setz = (inp: HTMLInputElement, v: string): void => { if (v && !locked.has(inp.id)) inp.value = v; };
    setz(where, f.ctx.where); setz(when, f.ctx.when); setz(who, f.ctx.who); setz(what, f.ctx.what);
    wikiHint.textContent = `${f.quelleLabel}: ${f.titel}`;
    updHints(); ctxSichern(); wikiTitel();
  });
  // Abschrift-Taste: derselbe Griff wie „Wiki", nur aus dem BILDvorrat. Zwei
  // Ablagen und nicht eine, weil das Material verschieden ist — der Feed der
  // Wikipedia gibt Ereignisse, ein Foto gibt Dinge und Orte. In einem Topf
  // zoege man mal das eine und mal das andere, ohne zu wissen, was kommt.
  // Greift ebenfalls NICHT ins Netz: Was der Bildsammler abgelegt hat, ist da.
  // Themen-Taste: derselbe Griff wie „Wiki" und „Abschrift", nur aus dem
  // Themenpool des Sammlers — Personen und ihre Werke, aus Wikidata geholt.
  // Greift ebenfalls NICHT ins Netz: Was im Pool liegt, ist da.
  const themaBtn = el("button", {}, icon("book"), " Thema");
  const themaTitel = (): void => {
    const st = themenStand();
    themaBtn.title = st.funde
      ? `Zufälliger Fund aus dem Themenpool (${st.funde} Funde aus ${st.themen} ${st.themen === 1 ? "Thema" : "Themen"}) — ohne Netz`
      : "Der Themenpool ist leer — im Reiter „Sammler“ unter „Themenpool“ ein Thema holen";
  };
  themaTitel();
  themaBtn.addEventListener("click", () => {
    const f = ziehThema();
    if (!f) {
      wikiHint.textContent = "Themenpool leer — im Reiter „Sammler“ unter „Themenpool“ ein Thema holen";
      return;
    }
    const setz = (inp: HTMLInputElement, v: string): void => { if (v && !locked.has(inp.id)) inp.value = v; };
    setz(where, f.ctx.where); setz(when, f.ctx.when); setz(who, f.ctx.who); setz(what, f.ctx.what);
    wikiHint.textContent = `${f.themaLabel}: ${f.titel}`;
    updHints(); ctxSichern(); themaTitel();
  });

  // Fragen-Taste: derselbe Griff wie „Thema", nur aus einem EINGEBAUTEN Pool —
  // fünfzig existenzielle Fragen mit Ort, Zeit und Fragendem. Sie braucht keinen
  // Vorrat und kann deshalb als einzige der vier Tasten nie ins Leere greifen.
  const fragenBtn = el("button", {}, icon("book"), " Fragen");
  fragenBtn.title = `Zufällige Frage aus dem eingebauten Pool (${fragenStand().funde} Einträge) — ohne Netz`;
  fragenBtn.addEventListener("click", () => {
    const f = ziehFrage();
    const setz = (inp: HTMLInputElement, v: string): void => { if (v && !locked.has(inp.id)) inp.value = v; };
    setz(where, f.where); setz(when, f.when); setz(who, f.who); setz(what, f.what);
    wikiHint.textContent = `Fragen: ${f.who}, ${f.when}`;
    updHints(); ctxSichern();
  });

  const abschriftBtn = el("button", {}, icon("book"), " Abschrift");
  const abschriftTitel = (): void => {
    const n = ladeBildvorrat().length;
    abschriftBtn.title = n
      ? `Zufälliger Fund aus dem Bildvorrat (${n} ${n === 1 ? "Fund" : "Funde"}) — ohne Netz`
      : "Der Bildvorrat ist leer — im Reiter \u201eSammler\u201c unter \u201eBilder als Material\u201c Funde in den Vorrat legen";
  };
  abschriftTitel();
  abschriftBtn.addEventListener("click", () => {
    const f: BildFund | null = ziehBildvorrat();
    if (!f) {
      wikiHint.textContent = "Bildvorrat leer \u2014 im Reiter \u201eSammler\u201c Bilder lesen und in den Vorrat legen";
      return;
    }
    const setz = (inp: HTMLInputElement, v: string): void => { if (v && !locked.has(inp.id)) inp.value = v; };
    setz(where, f.ctx.where); setz(when, f.ctx.when); setz(who, f.ctx.who); setz(what, f.ctx.what);
    wikiHint.textContent = `Abschrift: ${f.name}`;
    updHints(); ctxSichern(); abschriftTitel();
  });

  const ctxKeep = el("button", { class: "toggle" }, icon("pin"), " Kontext merken");
  const CTX_KEY = "divergenz_ctx_v1";
  ctxKeep.title = "Wo/Wann/Wer/Was sichern und bei jedem Start laden";
  const setCtxKeep = (on: boolean): void => {
    ctxKeep.classList.toggle("on", on);
    ctxKeep.setAttribute("aria-pressed", String(on));
    try { if (on) localStorage.setItem(CTX_KEY, JSON.stringify({ where: where.value, when: when.value, who: who.value, what: what.value })); else localStorage.removeItem(CTX_KEY); } catch { /* voll */ }
  };
  ctxKeep.addEventListener("click", () => setCtxKeep(!ctxKeep.classList.contains("on")));
  // Der Schalter hat den Kontext bisher nur im Moment des Klicks gesichert. Wer ihn
  // früh einschaltet und die Felder danach ändert, bekam beim nächsten Aufbau die
  // alte Momentaufnahme zurück — genau der scheinbare Reset auf „London / Tom“.
  const ctxSichern = (): void => {
    if (!ctxKeep.classList.contains("on")) return;
    try { localStorage.setItem(CTX_KEY, JSON.stringify({ where: where.value, when: when.value, who: who.value, what: what.value })); } catch { /* voll */ }
  };
  [where, when, who, what].forEach((f) => { f.addEventListener("input", ctxSichern); f.addEventListener("change", ctxSichern); });
  // Stärke-Regler (experimentell, nur Prosa): je 4W-Feld direkt darunter.
  const mkWeight = (id: string): HTMLInputElement => el("input", { id, class: "wgt", type: "range", min: "0", max: "3", step: "1", value: "0", title: "Stärke — mehr über dieses Feld" }) as HTMLInputElement;
  const wWo = mkWeight("f-w-wo"), wWann = mkWeight("f-w-wann"), wWer = mkWeight("f-w-wer"), wWas = mkWeight("f-w-was");
  // Live-Hinweis: zeigt, wie die Engine den Wert grammatisch einsetzt („→ im Hafen“)
  const hintWo = el("span", { class: "ctxhint" });
  const hintWann = el("span", { class: "ctxhint" });
  const hintWer = el("span", { class: "ctxhint" });
  const hintWas = el("span", { class: "ctxhint" });
  /** Die Hinweiszeilen bei Welt „Utopie": Sie sagen, welche ROLLE die Eingabe
   *  im Weltblatt bekommt — das erklärt im Tippen, dass hier andere Werte
   *  gefragt sind als bei einem Ereignis. */
  const updHintsUtopie = (): void => {
    const wo = where.value.trim(), wann = when.value.trim(), wer = who.value.trim(), was = what.value.trim();
    const LAGE_NAME: Record<string, string> = { eis: "Eis", wueste: "Wüste", insel: "Insel", gebirge: "Gebirge", wald: "Wald", tal: "Tal und Wasser", stadt: "Stadt" };
    if (!wo) hintWo.textContent = "→ wird gezogen";
    else if (istNurName(wo)) hintWo.textContent = `→ Name der Welt: ${wo} · die Lage wird gezogen`;
    else { const t = erkenneLage(wo); hintWo.textContent = t ? `→ Lage: ${LAGE_NAME[t]} · knapp ist ${LAGEN[t].knapp}, gerechnet wird in ${LAGEN[t].mass}` : `→ ${normWhere(wo) || wo} · eigene Lage, knapp ist Zeit`; }
    const z = erkenneZeit(wann);
    hintWann.textContent = !wann ? "→ wird gezogen"
      : z === "nachbruch" ? "→ nach einem Bruch: die Ordnung trägt Narben"
      : z === "zukunft" ? "→ Zukunft" : z === "vergangenheit" ? "→ Vergangenheit: Bericht im Rückblick" : "→ Zeit ohne feste Lage";
    const e = erkenneErzaehler(wer);
    const zusatz = wer.includes(",") && e.art !== "gehend" ? " · nur die erste Figur erzählt" : "";
    // In der Dystopie heißt die Kehrseite „Riss": das, was die Leute trotzdem tun.
    const ks = istDystopie() ? "der Riss" : "die Kehrseite";
    hintWer.textContent = !wer ? `→ ein Gast erzählt (Vorgabe) · ${ks} kommt spät`
      : e.art === "gehend" ? (istDystopie() ? "→ jemand, der fliehen muss: Der Text beginnt mit dem Warten auf die Dunkelheit" : "→ jemand, der gehen muss: Der Text beginnt mit dem Abschied, die Kehrseite ist der Grund")
      : e.art === "bewohner" ? "→ Bewohner: die Innensicht, ein Fremder kommt erst in der Mitte" + zusatz
      : `→ Gast: Ankunft, ${istDystopie() ? "Kontrolle" : "Staunen"}, ${ks} kommt spät` + zusatz;
    const g = erkenneGrundsatz(was);
    const art = istDystopie() ? "als Zwang" : "wörtlich zitiert";
    hintWas.textContent = !was ? "→ wird gezogen"
      : g ? `→ Grundsatz ${art} · ${ks} folgt aus „${g.id === "los" ? "Los" : g.id[0]!.toUpperCase() + g.id.slice(1)}“`
      : `→ Grundsatz ${art} · eigene Prämisse, ${ks} bleibt allgemein`;
    for (const i of [where, when, who, what]) i.style.backgroundColor = "";
  };
  /** Hinweise beim Gründungsmythos: Wo wird Ort oder Name, Wer der Gründer,
   *  Was das Gegründete. */
  const updHintsMythos = (): void => {
    const wo = where.value.trim(), wann = when.value.trim(), wer = who.value.trim(), was = what.value.trim();
    const g = erkenneGruendung(was);
    hintWo.textContent = !wo ? "→ „an dieser Stelle“"
      : istEigenname(wo) ? (g?.name ? `→ der Name kommt aus „Was entsteht?“ (${g.name}); hier: „an dieser Stelle“` : `→ wird der Name des Gegründeten — er fällt erst, wenn gegründet ist`)
      : `→ ${normWhere(wo) || wo}`;
    hintWann.textContent = !wann ? "→ „Am Anfang …“"
      : /^(morgen|übermorgen|bald|heute|demnächst|nächste)/i.test(wann) ? "→ passt nicht in die Urzeit — es bleibt bei „Am Anfang“"
      : `→ „${(normWhen(wann) || wann).replace(/^./, (c) => c.toUpperCase())}, so sagen die Alten, …“`;
    const h = erkenneHeld(wer);
    hintWer.textContent = !wer ? "→ wird gezogen" : h ? `→ Gründer: ${h.def}` : "→ nicht lesbar (Artikel + Nomen oder ein Name) — wird gezogen";
    hintWas.textContent = !was ? "→ wird gezogen"
      : g ? (g.name ? `→ ${g.name} — Name und Gegründetes zugleich` : `→ ${g.def}: „… war noch nicht da.“ — „So entstand ${g.def}.“`)
      : "→ nicht lesbar — wird gezogen";
    for (const i of [where, when, who, what]) i.style.backgroundColor = "";
  };
  /** Hinweise bei der Fabel: welche Tiere, welche Fabel, welche Lehre. */
  const updHintsFabel = (): void => {
    const wo = where.value.trim(), wer = who.value.trim(), was = what.value.trim();
    hintWo.textContent = wo ? `→ ${normWhere(wo) || wo}` : "→ wird gezogen";
    hintWann.textContent = "→ die Fabel kennt keine Zeit — das Feld bleibt ohne Wirkung";
    const lehre = erkenneLehre(was);
    const tiere = erkenneTiere(wer);
    const wahl = tiere.length ? schemaFuerTiere(tiere, lehre) : null;
    hintWer.textContent = !wer ? "→ werden gezogen"
      : !tiere.length ? "→ kein bekanntes Tier — werden gezogen (Fuchs, Rabe, Löwe, Maus, Hase, Igel, Wolf, Lamm, Storch …)"
      : wahl ? `→ ${wahl.a.nom} und ${wahl.b.nom}: Fabel „${wahl.s.name}“`
      : `→ ${tiere.map((t) => t.nomen).join(" und ")} passen in keine Fabel${lehre ? " zu dieser Lehre" : ""} — werden gezogen`;
    hintWas.textContent = !was ? "→ wird gezogen"
      : lehre ? `→ Lehre erkannt (Fabel „${lehre.name}“) — wird wörtlich übernommen`
      : "→ nicht erkannt — eine Lehre wird gezogen, die eingetragene bleibt ohne Wirkung";
    for (const i of [where, when, who, what]) i.style.backgroundColor = "";
  };
  /** Hinweise beim Märchen: Wer wird zum Helden, Was zum Mangel. */
  const updHintsMaerchen = (): void => {
    const wo = where.value.trim(), wann = when.value.trim(), wer = who.value.trim(), was = what.value.trim();
    hintWo.textContent = wo ? `→ ${normWhere(wo) || wo}` : "→ wird gezogen";
    hintWann.textContent = !wann ? "→ „Es war einmal …“"
      : /^(morgen|übermorgen|bald|heute|demnächst|nächste)/i.test(wann) ? "→ passt nicht in die Eingangsformel — es bleibt bei „Es war einmal“"
      : `→ „${(normWhen(wann) || wann).replace(/^./, (c) => c.toUpperCase())}, so erzählt man, …“`;
    const h = erkenneHeld(wer);
    hintWer.textContent = !wer ? "→ wird gezogen" : h ? `→ Held: ${h.def}${wer.includes(",") ? " · nur die erste Figur zieht aus" : ""}` : "→ nicht als Held lesbar (Artikel + Nomen oder ein Name) — wird gezogen";
    hintWas.textContent = !was ? "→ wird gezogen" : "→ der Mangel, mit dem es beginnt: „Eines Tages hieß es im ganzen Land: …“";
    for (const i of [where, when, who, what]) i.style.backgroundColor = "";
  };
  const updHints = (): void => {
    if (istUtopie()) { updHintsUtopie(); return; }
    if (istMaerchen()) { updHintsMaerchen(); return; }
    if (istFabel()) { updHintsFabel(); return; }
    if (istMythos()) { updHintsMythos(); return; }
    const h = (inp: HTMLInputElement, fn: (v: string) => string, out: HTMLElement): void => {
      const v = inp.value.trim(); const n = v ? fn(v) : "";
      out.textContent = v && n && n !== v ? "→ " + n : "";
    };
    h(where, normWhere, hintWo); h(when, normWhen, hintWann);
    // Wer: normalisierte Form UND die Rollenverteilung (erste Figur = Hauptfigur)
    {
      const v = who.value.trim();
      if (!v) hintWer.textContent = "";
      else {
        const n = normWho(v);
        const sp = splitSpeakers(n);
        const norm = n !== v ? "→ " + n + " · " : "";
        if (sp.length <= 1) hintWer.textContent = norm + "eine Figur — sie trägt die Handlung";
        else if (form.value === "script") hintWer.textContent = norm + `${sp.length} Sprecher: ${sp.join(", ")} — reihum im Dialog`;
        else hintWer.textContent = norm + `Hauptfigur: ${sp[0]} · Nebenfigur${sp.length > 2 ? "n" : ""}: ${sp.slice(1).join(", ")} — die Handlung aus „Was passiert?" gehört der Hauptfigur, die übrigen werden eingewoben`;
      }
    }
    // Was: zeigt, WIE die Engine den Wert einwebt (Satz / Handlung / Vorhaben / Ereignis)
    const a = what.value.trim();
    let wasScore = -1;
    if (!a) hintWas.textContent = "";
    else {
      const lead = extractLeadVerb(a);
      if (lead.isInfinitiveLed) { hintWas.textContent = "→ als Vorhaben eingewoben („will " + lead.rest + "“)"; wasScore = 0.9; }
      else if (lead.verb) { hintWas.textContent = "→ als Handlung eingewoben (Verb: " + lead.verb + ")"; wasScore = 1; }
      else if (looksLikeFullClause(lead.verb, lead.rest)) { hintWas.textContent = "→ als eigener Satz eingewoben"; wasScore = 1; }
      else { hintWas.textContent = "→ als Ereignis-Phrase eingewoben"; wasScore = a.length >= 4 ? 0.7 : 0.4; }
    }
    // Farbcode: Feldhintergrund rot→grün je nach Einsetzbarkeit
    const tint = (inp: HTMLInputElement, score: number): void => {
      if (score < 0) { inp.style.backgroundColor = ""; return; }
      const hue = Math.round(120 * Math.max(0, Math.min(1, score)));
      inp.style.backgroundColor = `hsl(${hue} 65% 42% / 0.20)`;
    };
    tint(where, rateWhere(where.value)); tint(when, rateWhen(when.value)); tint(who, rateWho(who.value)); tint(what, wasScore);
  };
  [where, when, who, what].forEach((i) => i.addEventListener("input", updHints));
  const field4w = (label: string, inp: HTMLInputElement, weight: HTMLInputElement, hint?: HTMLElement): HTMLElement =>
    el("label", { class: "field" },
      el("span", { class: "field-label lockrow" }, el("span", {}, label), lockBtn(inp, label)),
      el("div", { class: "field4w" }, clearable(inp), weight),
      ...(hint ? [hint] : []));
  // Bauplan F: Die Umwelt als fuenfte Angabe. Sie beschreibt nicht den Text,
  // sondern das, woran er sich messen lassen muss - deshalb steht sie hier und
  // nicht im Werkzeugkasten: Man tippt sie zusammen mit den vier W.
  const gespeicherteUmwelt = loadUmwelt();
  const umweltIn = el("input", { id: "f-umwelt", type: "text",
    placeholder: "Frost, 7Z-49, ∅, Verwaltung — mit Komma getrennt",
    value: gespeicherteUmwelt.zeichen }) as HTMLInputElement;
  const umweltSel = el("select", { id: "f-umwelt-wirkung", title: "Wie die Zeichen auf die Auswahl wirken" }) as HTMLSelectElement;
  ([["aus", "aus"], ["nahrung", "Nahrung — aufnehmen"], ["gift", "Gift — meiden"]] as [UmweltWirkung, string][])
    .forEach(([v, t]) => umweltSel.append(el("option", { value: v }, t)));
  umweltSel.value = gespeicherteUmwelt.wirkung;
  const umweltHint = el("span", { class: "ctxhint" });
  const umweltZeigen = (): void => {
    const n = umweltTeile(umweltIn.value).length;
    umweltHint.textContent = umweltSel.value === "aus" || !n ? ""
      : `→ ${n} ${n === 1 ? "Zeichen wirkt" : "Zeichen wirken"} auf die Bestenauslese`;
  };
  const umweltSichern = (): void => {
    saveUmwelt({ zeichen: umweltIn.value, wirkung: umweltSel.value as UmweltWirkung });
    umweltZeigen();
    umweltLegZeigen();
  };
  umweltIn.addEventListener("input", umweltSichern);
  umweltSel.addEventListener("change", () => { umweltSichern(); generate(); });
  umweltZeigen();

  const fWo = field4w("Wo?", where, wWo, hintWo), fWann = field4w("Wann?", when, wWann, hintWann);
  const fWer = field4w("Wer?", who, wWer, hintWer), fWas = field4w("Was passiert?", what, wWas, hintWas);
  // Die Zeile über den Feldern — nur bei Welt „Utopie" sichtbar.
  const weltZeile = el("div", { class: "muted mini weltzeile", style: "display:none;margin:0 0 6px" });
  wrap.append(weltZeile, el("div", { class: "grid2" }, fWo, fWann, fWer, fWas),
    el("label", { class: "field" },
      el("span", { class: "field-label lockrow" },
        el("span", { class: "hilfe", title: "Begriffe, Wörter, Zahlenkombinationen oder Zeichen. Sie erzeugen keinen Text — sie richten die Auswahl: Nahrung bevorzugt Fassungen, die sie aufnehmen, Gift bevorzugt Fassungen, die sie meiden. Wirkt nur bei eingeschalteter Bestenauslese." }, "Umwelt"),
        umweltSel),
      umweltIn, umweltHint),
    el("div", { class: "btnrow" }, ctxDice, alleBtn, oeffnenBtn, wikiBtn, abschriftBtn, themaBtn, fragenBtn, ctxKeep, wikiHint));

  const lockBar = el("div", { class: "lockbar" });
  const preset = select("f-preset", markedPresetOptions());
  const MULTI_ID = "__multi__";
  const MULTI_KEY = "dm_multi_presets_v1";
  const saveMulti = (): void => { try { if (multiIds.length >= 2) localStorage.setItem(MULTI_KEY, JSON.stringify(multiIds)); else localStorage.removeItem(MULTI_KEY); } catch { /* voll */ } };
  const loadMulti = (): string[] => { try { const r = localStorage.getItem(MULTI_KEY); const a = r ? JSON.parse(r) : []; return Array.isArray(a) ? a.filter((x) => typeof x === "string") : []; } catch { return []; } };
  let multiIds: string[] = loadMulti();
  // ── KI-Preset (4.394.0) ──────────────────────────────────────────────
  // Ein vorübergehendes Preset aus einem Begriff. Es hat einen unsichtbaren
  // Eintrag in der Auswahl wie Auto-Mix und die Mehrfachauswahl, steht aber
  // nicht in der Liste zum Ankreuzen. Beim Öffnen überlebt es nur mit
  // geschlossenem Preset-Schloss — sonst ist es verworfen, bevor der
  // Zufallsstart es überhaupt ziehen könnte.
  let kiPreset: KiPreset | null = ladeKiPreset();
  if (kiPreset && !(locked.has(preset.id) && lockVals[preset.id] === KI_PRESET_ID)) { verwirfKiPreset(); kiPreset = null; }
  const kiOption = (): HTMLOptionElement | null => preset.querySelector('option[value="' + KI_PRESET_ID + '"]');
  const ensureKiOption = (): void => {
    if (!kiPreset) { kiOption()?.remove(); return; }
    let o = kiOption();
    if (!o) { o = document.createElement("option"); o.value = KI_PRESET_ID; preset.insertBefore(o, preset.firstChild); }
    o.textContent = kiPresetLabel(kiPreset);
  };
  ensureKiOption();
  /** Bank und Dramaturgie des KI-Presets einsetzen. */
  const kiAnwenden = (): void => {
    if (!kiPreset) return;
    saveBank(kiPreset.bank); saveActiveBankLabel(kiPresetLabel(kiPreset));
    setDramaData(kiPreset.drama ? { ...kiPreset.drama, name: `Preset ${kiPresetLabel(kiPreset)} (2.0)` } : null);
  };
  // Die Statuszeile neben der Eingabe; gefüllt weiter unten, gemalt hier, damit
  // der change-Handler sie mitführen kann.
  const kiPresetStatus = el("span", { class: "ki-status" });
  let kiLaeuft = false;
  const kiStatusMalen = (fehler?: string): void => {
    kiPresetStatus.classList.remove("an", "laeuft", "fehler");
    if (fehler) { kiPresetStatus.classList.add("fehler"); kiPresetStatus.textContent = "KI-Preset fehlgeschlagen: " + fehler; return; }
    if (kiLaeuft) { kiPresetStatus.classList.add("laeuft"); kiPresetStatus.textContent = "KI erzeugt …"; return; }
    if (kiPreset && preset.value === KI_PRESET_ID) {
      kiPresetStatus.classList.add("an");
      kiPresetStatus.textContent = "Aktiv: " + kiPresetLabel(kiPreset) + (kiPreset.ausBild ? " · aus Bild" : "");
      // Was die KI im Bild gesehen hat — so fällt ein Missverständnis sofort auf.
      if (kiPreset.befund) kiPresetStatus.append(el("span", { class: "ki-befund" }, "Gesehen: " + kiPreset.befund));
      return;
    }
    kiPresetStatus.textContent = "";
  };
  // Der einfache Kopf haengt sich hier ein: Jede Aenderung der Preset-Auswahl
  // zieht den Reibungsregler nach. Deklariert VOR den Auswahl-Funktionen,
  // gefuellt erst beim Aufbau des Kopfes weiter unten.
  let kopfPresetSync: (() => void) | null = null;
  preset.addEventListener("change", () => {
    // Jede andere Wahl verwirft das KI-Preset: Es ist vorübergehend.
    if (preset.value !== KI_PRESET_ID && kiPreset) { kiPreset = null; verwirfKiPreset(); ensureKiOption(); }
    kiStatusMalen();
    if (preset.value === KI_PRESET_ID) { if (multiIds.length) { multiIds = []; saveMulti(); } kiAnwenden(); updRekHint(); return; }
    if (preset.value === MULTI_ID) { if (multiIds.length >= 2) applyMulti(); return; }
    if (multiIds.length) { multiIds = []; saveMulti(); }
    if (preset.value === AUTOMIX_ID) { saveBank(buildAutoMixBank()); saveActiveBankLabel("Auto-Mix"); setDramaData(null); return; }
    const p = getAllPresets()[preset.value];
    if (!p) return;
    saveBank(p.bank); saveActiveBankLabel(p.label || preset.value);
    const a2 = preset.value.startsWith("user:") ? getUserPreset2(preset.value.slice(5)) : null;
    // Eingebaute Presets bringen ihre Dramaturgie jetzt selbst mit — fest im
    // Programm statt per KI erzeugt. Ohne sie fiel der Dramaturgie-Bauweg
    // wortlos auf den gewoehnlichen zurueck.
    if (!a2) { const bd = builtinDrama(preset.value); setDramaData(bd ? { ...bd, name: `Preset ${presetLabel(preset.value.replace(/^builtin:/, ""))}` } : null); updRekHint(); return; }
    if (a2) {
      setDramaData(a2.drama ? { ...a2.drama, name: `Preset ${preset.value.replace(/^(user|builtin):/, "")} (2.0)` } : null);
      const setV = (sel: HTMLSelectElement, v?: string): void => { if (v && Array.from(sel.options).some((o) => o.value === v)) sel.value = v; };
      const st = a2.settings;
      setV(tone, st.tone); setV(form, st.form); setV(structure, st.structure); setV(disruptor, st.disruptor); setV(instab, st.instability);
    }
    updRekHint();
  });
  // Nach dem Bank-Laden den einfachen Kopf nachziehen — als EIGENER Listener,
  // damit die fruehen returns im Handler darueber ihn nicht ueberspringen.
  preset.addEventListener("change", () => kopfPresetSync?.());

  // ── Preset-Auswahl: eins ODER mehrere ankreuzen (steuert das versteckte Select) ──
  const stripIcon = (l: string): string => l.replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s*✦2\.0$/, "").trim();
  const applyMulti = (): void => {
    if (multiIds.length < 2) return;
    saveBank(buildMergedBank(multiIds));
    const labels = multiIds.map((id) => stripIcon(getAllPresets()[id]?.label || id));
    saveActiveBankLabel("Mix: " + labels.join(" + "));
    // Die Erzaehlboegen der gewaehlten Presets zusammenfuehren, statt sie zu
    // verwerfen. Vorher stand hier setDramaData(null) - bei jeder Mehrfachauswahl
    // war der Bogen also weg, und genau so arbeitet dieses Studio meistens.
    const boegen = multiIds.map((id) => builtinDrama(id)).filter(Boolean);
    if (!boegen.length) { setDramaData(null); return; }
    const misch = (feld: keyof NonNullable<ReturnType<typeof builtinDrama>>): string[] => {
      const raus: string[] = [];
      for (const b of boegen) for (const t of (b![feld] as string[]) || []) if (!raus.includes(t)) raus.push(t);
      return raus;
    };
    setDramaData({
      einstieg: misch("einstieg"), mitte: misch("mitte"), hoehepunkt: misch("hoehepunkt"),
      schluss: misch("schluss"), ausloeser: misch("ausloeser"), veraenderungen: misch("veraenderungen"),
      konflikte: misch("konflikte"), zeitanomalien: misch("zeitanomalien"), regeln: misch("regeln"),
      name: `Presets ${multiIds.map((id) => presetLabel(id.replace(/^builtin:/, "")).replace(/^👤 /, "")).join(" + ")}`,
    });
  };
  const ensureMultiOption = (): void => {
    let o = preset.querySelector('option[value="' + MULTI_ID + '"]') as HTMLOptionElement | null;
    if (!o) { o = document.createElement("option"); o.value = MULTI_ID; preset.insertBefore(o, preset.firstChild); }
    // Namen statt blosser Anzahl - "Mehrere (2)" sagt nicht, welche zwei.
    const nm = multiIds.map((id) => stripIcon(getAllPresets()[id]?.label || id));
    o.textContent = nm.length <= 3 ? nm.join(" + ") : nm.slice(0, 3).join(" + ") + ` +${nm.length - 3}`;
  };
  preset.style.display = "none"; // verstecktes Zustands-Element; die Checkbox-Liste steuert es
  const presetList = el("div", { class: "mplist", id: "presets" });
  const presetStatus = el("span", { class: "muted mini" });
  const autoMixStudioBtn = el("button", { class: "automixbtn", type: "button", title: "Pro Kategorie ein zufälliges Preset zusammenwürfeln" }, icon("dice"), " Auto-Mix würfeln");
  autoMixStudioBtn.addEventListener("click", () => {
    multiIds = []; saveMulti();
    preset.value = AUTOMIX_ID; preset.dispatchEvent(new Event("change"));
    // Beim Aufbau die Dramaturgie des gewaehlten Presets herstellen. Bisher geschah das
  // NUR im change-Handler - wer die App oeffnete und sofort generierte, baute ohne
  // Erzaehlbogen, obwohl das Preset einen mitbringt.
  if (!preset.value.startsWith("user:") && preset.value !== AUTOMIX_ID && preset.value !== MULTI_ID) {
    setDramaData(builtinDrama(preset.value));
  }
  renderPresetChecks();
  updHints();
  requestAnimationFrame(positionArrows);
  });
  // Eingabe für das KI-Preset. Bewusst OHNE id: Das Preset-Feld trägt ein
  // Schloss, und der Schaltplan zählt jedes Bedienelement mit id darin als
  // Regler. Ein Textfeld, aus dem ein Preset entsteht, ist keiner — gewürfelt
  // wird es auch nicht (der Würfel nimmt nur Auswahlen und Schieber).
  const kiIn = el("input", { type: "text", class: "ki-eingabe", placeholder: "Begriff, Titel, Autor …",
    "aria-label": "Begriff für ein KI-Preset", title: "Die KI baut daraus ein vorübergehendes Preset 2.0. Es steht nicht in der Liste und hält, solange das Preset-Schloss zu ist." }) as HTMLInputElement;
  const kiBtn = el("button", { type: "button", class: "ki-btn", title: "Preset per KI erzeugen — im Hintergrund, das Studio bleibt bedienbar" }, icon("flask"), " KI-Preset") as HTMLButtonElement;
  // Bildknopf (4.396.0): Ein Bild statt — oder zusammen mit — einem Begriff.
  // Nur der Knopf, kein Ziehen und Einfügen (so gewünscht).
  const kiBildWahl = el("input", { type: "file", accept: "image/*", style: "display:none" }) as HTMLInputElement;
  const kiBildBtn = el("button", { type: "button", class: "ki-bild", "aria-label": "Preset aus einem Bild",
    title: "Preset aus einem Bild — der Begriff im Feld lenkt die Deutung und darf leer sein. Das Bild wird verkleinert, ohne Metadaten verschickt und nicht gespeichert." },
    icon("photo")) as HTMLButtonElement;
  const kiZugangFehlt = "kein KI-Zugang — unter Einstellungen ▸ KI-Zugang einen Schlüssel oder das lokale Modell eintragen.";
  const kiErzeugen = async (bild?: File): Promise<void> => {
    if (kiLaeuft) return;
    const begriff = kiIn.value.trim();
    if (!bild && !begriff) { kiStatusMalen("erst einen Begriff eingeben oder ein Bild wählen."); kiIn.focus(); return; }
    if (!kiBereit()) { kiStatusMalen(kiZugangFehlt); return; }
    kiLaeuft = true; kiBtn.disabled = true; kiBildBtn.disabled = true; kiStatusMalen();
    try {
      const neu = bild ? await erzeugeKiPresetAusBild(await leseKiBild(bild), begriff) : await erzeugeKiPreset(begriff);
      kiLaeuft = false;
      // Erst jetzt, mit vollständiger Antwort, wird umgestellt. Bis hierhin
      // stand das alte Preset unberührt.
      if (multiIds.length) { multiIds = []; saveMulti(); }
      kiPreset = neu; speichereKiPreset(neu); ensureKiOption();
      preset.value = KI_PRESET_ID; preset.dispatchEvent(new Event("change"));
      // Das Schloss geht von selbst zu — sonst würfe der nächste Wurf das
      // eben erzeugte Preset gleich wieder weg.
      locked.add(preset.id); lockVals[preset.id] = KI_PRESET_ID; saveLocks(); saveLockVals();
      (lockPainters[preset.id] || []).forEach((m) => m.paint()); updOeffnen();
      studioReglerStand[preset.id] = KI_PRESET_ID;
      renderPresetChecks(); kiStatusMalen(); anlageSichern(); updHints();
    } catch (e) {
      kiLaeuft = false;
      const m = e instanceof Error ? e.message : String(e);
      // Ein Textmodell ohne Bildverständnis scheitert mit einer Servermeldung,
      // die niemand versteht — dazu ein Satz, was gemeint ist.
      kiStatusMalen(bild && kiLokal() ? m + " — kann das lokale Modell Bilder lesen (Vision-Modell)?" : m);
    } finally { kiBtn.disabled = false; kiBildBtn.disabled = false; }
  };
  kiBtn.addEventListener("click", () => { void kiErzeugen(); });
  kiBildBtn.addEventListener("click", () => { kiBildWahl.value = ""; kiBildWahl.click(); });
  kiBildWahl.addEventListener("change", () => { const f = kiBildWahl.files?.[0]; if (f) void kiErzeugen(f); });
  kiIn.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); void kiErzeugen(); } });
  if (kiPreset) kiIn.value = kiPreset.begriff;
  const renderPresetChecks = (ziel: HTMLElement = presetList): void => {
    ziel.innerHTML = "";
    const selected = new Set<string>(preset.value === MULTI_ID ? multiIds : [preset.value]);
    const boxes: HTMLInputElement[] = [];
    const CATL: Record<string, string> = { motifs: "Motive", hooks: "Hooks", props: "Requisiten", turns: "Wendungen", obstacles: "Hindernisse", stakes: "Einsätze", endings: "Enden" };
    const mixSrc = preset.value === AUTOMIX_ID ? lastAutoMixSources() : {};
    const alleP = getAllPresets();
    markedPresetOptions().filter(([v]) => v !== AUTOMIX_ID).forEach(([v, l]) => {
      const cb = el("input", { type: "checkbox" }) as HTMLInputElement;
      cb.checked = selected.has(v); cb.value = v;
      cb.addEventListener("change", () => {
        applySelection(boxes.filter((b) => b.checked).map((b) => b.value));
        // Der Aufklapper unter dem Chip ist eine zweite Ansicht derselben Auswahl -
        // ohne dies bliebe er nach dem Klick stehen und zeigte den alten Stand.
        if (ziel !== presetList) renderPresetChecks(ziel);
      });
      boxes.push(cb);
      const cats = mixSrc[v];
      const item = el("label", { class: "chk mpitem" + (cats ? " mixsrc" : "") }, cb, " " + l);
      if (cats) { item.title = "Auto-Mix-Quelle: " + cats.map((k) => CATL[k] || k).join(", "); item.append(el("span", { class: "mixsrc-badge" }, String(cats.length))); }
      // Variabilität (4.356.0): gemessen, wie verschieden die Texte eines
      // Presets ausfallen — als Zahl neben dem Namen; für eigene Presets auf
      // Knopfdruck (Klick auf das „?“ misst sechs Läufe).
      const pb = alleP[v]?.bank;
      if (pb && localStorage.getItem("dm_variabilitaet_zeigen_v1") === "1") {
        const w = variabilitaetFuer(v, pb);
        const badge = el("span", { class: "var-badge", title: w !== null ? `Variabilität ${w} % — ${variabilitaetWort(w)}: Verschiedenheit zweier Texte dieses Presets (sechs Läufe, gleiche Einstellungen). Klick: neu messen.` : "Variabilität noch nicht gemessen — Klick misst sechs Läufe (ein paar Sekunden)." }, w !== null ? `${w} %` : "?");
        badge.addEventListener("click", (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          badge.textContent = "…";
          window.setTimeout(() => { const n = messeUndMerke(v, pb); badge.textContent = `${n} %`; badge.title = `Variabilität ${n} % — ${variabilitaetWort(n)} (gerade gemessen). Klick: neu messen.`; }, 20);
        });
        item.append(badge);
      }
      ziel.append(item);
    });
    const curOpt = Array.from(preset.options).find((o) => o.value === preset.value);
    if (preset.value === MULTI_ID) {
      // Namen statt bloßer Anzahl — bei vielen Presets die ersten drei plus Rest
      const namen = multiIds.map((id) => stripIcon(getAllPresets()[id]?.label || id));
      const kurz = namen.length <= 3 ? namen.join(" + ") : namen.slice(0, 3).join(" + ") + ` + ${namen.length - 3} weitere`;
      presetStatus.textContent = `Aktiv: ${kurz}`;
      presetStatus.title = namen.join(" + ");
    } else if (preset.value === AUTOMIX_ID) {
      presetStatus.textContent = "Aktiv: Auto-Mix — Quellen schattiert"; presetStatus.title = "";
    } else {
      presetStatus.textContent = "Aktiv: " + (curOpt ? (curOpt.textContent || "—") : "—"); presetStatus.title = "";
    }
    // Die Mehrfachauswahl wirft kein change-Ereignis auf dem Feld — der Kopf
    // erfaehrt sie nur hier.
    kopfPresetSync?.();
  };
  function applySelection(rawIds: string[]): void {
    const ids = rawIds.filter((v) => v !== MULTI_ID && v !== AUTOMIX_ID && v !== "__omni__");
    if (ids.length === 0) { renderPresetChecks(); return; }
    if (ids.length === 1) { multiIds = []; saveMulti(); preset.value = ids[0]!; preset.dispatchEvent(new Event("change")); renderPresetChecks(); return; }
    // `preset.value = ...` loest KEIN change-Ereignis aus — und daran haengt
    // das Sichern des Anlagenstands. Der Einzelfall-Zweig darueber wirft es
    // ausdruecklich (`dispatchEvent`), dieser hier tat es nicht: Bei einer
    // Mehrfachauswahl blieb im Schaltplan stehen, was zuletzt bei irgendeiner
    // ANDEREN Reglerbewegung gesichert worden war. Studio und Plan zeigten
    // deshalb verschiedene Presets, und zwar nicht bloss verschieden
    // geschrieben, sondern voellig andere.
    multiIds = ids; saveMulti(); applyMulti(); ensureMultiOption(); preset.value = MULTI_ID;
    // Auch das KI-Preset hängt am change-Ereignis — eine Mehrfachauswahl
    // ersetzt es, also wird es hier verworfen (gefunden von der Prüfbank).
    if (kiPreset) { kiPreset = null; verwirfKiPreset(); ensureKiOption(); }
    kiStatusMalen();
    // Auch der MERKZETTEL haengt am change-Ereignis, das dieser Zweig nicht
    // wirft. Ohne diese Zeile stand dort das zuletzt EINZELN gewaehlte Preset;
    // die Rueckkehr aus einem anderen Reiter stellte es wieder her, raeumte
    // die Mehrfachauswahl weg — und die Reibung landete bei einstimmig
    // (gemeldet, 4.323.2).
    studioReglerStand[preset.id] = MULTI_ID;
    renderPresetChecks(); anlageSichern(); liveRegen();
  }

  const tone = select("f-tone", TONE_OPTS, "mystery");
  const form = select("f-form", FORM_OPTS, "prose");
  const shots = el("input", { id: "f-shots", type: "number", value: "5", min: "3", max: "10" }) as HTMLInputElement;
  const secs = el("input", { id: "f-secs", type: "number", value: "30", min: "3", max: "600" }) as HTMLInputElement;
  const structure = select("f-structure", STRUCTURE_OPTS, "rekombination");
  // ── Bogen aus der Erzählerbank ─────────────────────────────────────────
  // Gewünscht: Die Erzählerbank (zehn Geschichten, Reiter neben der Wortbank)
  // dient als Dramaturgie-Set; der Bogen ist FEST gewählt und wird nur auf
  // Wunsch gewürfelt. „aus Preset" lässt alles wie bisher.
  const bogenSel = select("f-bogen", [["preset", "aus Preset"]], "preset");
  const bogenFuellen = (): void => {
    const wahl = ladeQuelle();
    bogenSel.innerHTML = "";
    // „aus Preset" nennt den Bogen des Presets beim Namen (4.364.0) — damit
    // man nicht erst in den Quelltext muss, um zu wissen, wessen Bogen baut.
    const dn = loadDramaData()?.name || "";
    bogenSel.append(el("option", { value: "preset" }, dn && !/Erzählerbank/.test(dn) ? `aus Preset: ${dn.replace(/^Preset[s]? /, "")}` : "aus Preset"));
    // Das Archiv als Bank (4.341.0): alle Geschichten, nach Bauform gruppiert.
    const alle = archivEintraege().filter((e) => platzBrauchbar(e));
    for (const [k, v] of Object.entries(SCHLAGFOLGEN)) {
      const gruppe = alle.filter((e) => (e.folge || "standard") === k);
      if (!gruppe.length) continue;
      const og = el("optgroup", { label: v.name });
      for (const e of gruppe) og.append(el("option", { value: e.id }, e.titel || "Ohne Titel"));
      bogenSel.append(og);
    }
    bogenSel.append(el("option", { value: "wuerfeln" }, alle.length ? `würfeln je Erzeugung (${alle.length} im Archiv)` : "würfeln je Erzeugung"));
    bogenSel.value = Array.from(bogenSel.options).some((o) => o.value === wahl) ? wahl : "preset";
  };
  bogenFuellen();
  // ── Kopplung Bogen ↔ Struktur (Punkt 1 des Zielbilds) ───────────────────
  // Ein gewählter Bogen wirkt nur bei Prosa in „Dramaturgie" oder
  // „Rekombination mit Bogen". Bisher blieb die Wahl sonst still — die letzte
  // stille Falle der Bedienung. Jetzt: (1) Die Wahl eines Bogens stellt die
  // Struktur auf „Dramaturgie", sichtbar und mit einem Klick zurücknehmbar.
  // (2) Unter dem Regler steht immer, ob der Bogen WIRKT — und wenn nicht,
  // warum, dort, wo man ihn einstellt, nicht erst im Schaltplan.
  const bogenStatus = el("div", { class: "muted mini bogen-status" });
  let strukturVorher: string | null = null;
  const bogenStatusMalen = (): void => {
    bogenStatus.innerHTML = "";
    const q = bogenSel.value;
    if (q === "preset") { bogenStatus.style.display = "none"; return; }
    bogenStatus.style.display = "";
    const bogenStruktur = structure.value === "dramaturgie" || structure.value === "bogen";
    const brauchbar = archivEintraege().filter((e) => platzBrauchbar(e)).length;
    const platzLeer = /^a:/.test(q) && !eintragNachId(q);
    // Multi-Shot (4.343.1): Der Bogen wirkt dort unabhängig von der Struktur —
    // die Schlagfolge wird auf die Shots verteilt.
    if (form.value === "video") { bogenStatus.append(platzLeer ? "wirkt nicht: der gewählte Eintrag fehlt im Archiv" : q === "wuerfeln" && !brauchbar ? "wirkt nicht: das Archiv der Erzählerbank ist leer" : "wirkt · der Prosatext folgt der Schlagfolge, die Shots folgen dem Prosatext"); return; }
    if (form.value !== "prose") bogenStatus.append("wirkt nicht: nur bei Form „Prosa“ oder „Multi-Shot“");
    else if (!bogenStruktur) {
      const knopf = el("button", { type: "button", class: "mini-link" }, "auf „Dramaturgie“ stellen");
      knopf.addEventListener("click", () => { strukturVorher = structure.value; structure.value = "dramaturgie"; structure.dispatchEvent(new Event("change")); });
      bogenStatus.append("wirkt nicht: Struktur ist „", structure.options[structure.selectedIndex]?.text || structure.value, "“ — ", knopf);
    } else if (platzLeer) bogenStatus.append("wirkt nicht: der gewählte Eintrag fehlt im Archiv — in der Erzählerbank wählen");
    else if (q === "wuerfeln" && !brauchbar) bogenStatus.append("wirkt nicht: das Archiv der Erzählerbank ist leer");
    else if (strukturVorher) {
      const zurueck = el("button", { type: "button", class: "mini-link" }, `zurück auf „${STRUCTURE_OPTS.find(([v]) => v === strukturVorher)?.[1] || strukturVorher}“`);
      zurueck.addEventListener("click", () => { structure.value = strukturVorher!; strukturVorher = null; structure.dispatchEvent(new Event("change")); });
      bogenStatus.append("wirkt · Struktur wurde auf „Dramaturgie“ gestellt — ", zurueck);
    } else bogenStatus.append(`wirkt · Struktur „${structure.options[structure.selectedIndex]?.text || structure.value}“`);
  };
  preset.addEventListener("change", () => { window.setTimeout(bogenFuellen, 0); });
  bogenSel.addEventListener("change", () => {
    setzeQuelle(bogenSel.value); bauformSync();
    // Automatik: Bogen gewählt, Struktur kennt ihn nicht → umstellen, merken, anzeigen.
    if (bogenSel.value !== "preset" && form.value === "prose" && structure.value !== "dramaturgie" && structure.value !== "bogen") {
      strukturVorher = structure.value;
      structure.value = "dramaturgie";
      structure.dispatchEvent(new Event("change"));
    }
    if (bogenSel.value === "preset") strukturVorher = null;
    bogenStatusMalen();
  });
  // Bauform des geladenen Platzes — als Auswahlfeld, damit die Struktur-Ansicht
  // sie SCHALTEN kann (gewünscht: Blasen schaltbar). Nicht im Werkzeugkasten
  // sichtbar; dort wird die Bauform am Platz gepflegt. Eine Änderung hier
  // schreibt die Bauform in den Platz der Erzählerbank.
  const bauformSel = select("f-bauform", Object.entries(SCHLAGFOLGEN).map(([k, v]) => [k, v.name] as [string, string]), "standard");
  const bauformSync = (): void => {
    const q = ladeQuelle();
    const e = /^a:/.test(q) ? eintragNachId(q) : null;
    bauformSel.disabled = !e;
    bauformSel.title = e ? `Bauform von „${e.titel || "Ohne Titel"}“ ändern — der Eintrag zieht ins Archiv der neuen Bauform` : "Bauform gehört zum gewählten Eintrag — bei „aus Preset“ oder „würfeln“ nicht schaltbar";
    if (e) bauformSel.value = e.folge || "standard";
  };
  bauformSel.addEventListener("change", () => {
    const q = ladeQuelle();
    if (!/^a:/.test(q)) return;
    const neuId = bauformAendern(q, bauformSel.value);
    if (neuId) { setzeQuelle(neuId); bogenFuellen(); }
  });
  bauformSync();
  // Beim Rückwechsel in den Reiter können sich die Plätze geändert haben.
  document.addEventListener("visibilitychange", bogenFuellen);
  const mode = select("f-mode", MODE_OPTS, "auto");
  const persp = select("f-persp", PERSP_OPTS, "auto");
  const rhythm = select("f-rhythm", RHYTHM_OPTS, "auto");
  const tension = select("f-tension", TENSION_OPTS, "off");
  const cast = select("f-cast", CAST_OPTS, "0.5");
  const instab = select("f-instab", INSTAB_OPTS, "2");
  const markov = select("f-markov", MARKOV_OPTS, "off");
  const disruptor = select("f-disruptor", DISRUPTOR_OPTS, "auto");
  // Zeitungsseite - nur fuer die Form "Bericht". "Auto" raet aus Wer/Was/Wo.
  const ressort = select("f-ressort", [["auto", "Auto (aus dem Stoff)"],
    ...RESSORT_IDS.map((id) => [id, RESSORTS[id].label] as [string, string])], "auto");
  const varianz = select("f-varianz", VARIANZ_OPTS, "mid");
    const archA = select("f-archa", ARCH_OPTS, "neutral");
  const archB = select("f-archb", ARCH_OPTS, "neutral");
  // Alle würfelbaren Stil-Regler (Würfeln-Knopf UND Zufallsstart nutzen dieselbe Liste)
  const ROLL_SELECTS = [tone, form, structure, mode, persp, rhythm, tension, cast, instab, markov, disruptor, varianz, ressort, archA, archB, preset];
  // Gewünscht: die Variabilitäts-Zahl mit Schalter (dm_variabilitaet_zeigen_v1, Vorgabe aus).
  const varChk = el("input", { type: "checkbox", id: "var-zeigen" }) as HTMLInputElement;
  varChk.checked = localStorage.getItem("dm_variabilitaet_zeigen_v1") === "1";
  varChk.addEventListener("change", () => { try { localStorage.setItem("dm_variabilitaet_zeigen_v1", varChk.checked ? "1" : "0"); } catch { /* voll */ } renderPresetChecks(); });
  const varLbl = el("label", { class: "chk mini", title: "Zeigt neben jedem Preset die gemessene Variabilität seines Materials: wie verschieden die Wortbank-Sätze zweier Texte ausfallen. Eingebaute Presets liegen alle bei 76–85; die Zahl unterscheidet eigene und kleine Presets." }, varChk, " Variabilität zeigen");
  const presetField = el("div", { class: "field presetfield" },
    el("span", { class: "field-label lockrow" }, el("span", {}, "Preset — eins oder mehrere ankreuzen"), presetStatus, lockBtn(preset, "Preset")),
    preset,
    el("div", { class: "btnrow presetknoepfe" }, autoMixStudioBtn, el("span", { class: "ki-zeile" }, kiIn, kiBtn, kiBildBtn, kiBildWahl)),
    kiPresetStatus,
    presetList);
  // Der Schalter steht NEBEN dem Preset-Feld, nicht darin: Das Feld trägt ein
  // Schloss, und alles darin gilt dem Schaltplan als Regler.
  wrap.append(presetField, el("div", { class: "btnrow mini", style: "margin:-6px 0 8px" }, varLbl));
  wrap.append(el("div", { class: "grid3" }, lockField("Ton", tone), lockField("Form", form),
    el("div", { class: "field" }, el("span", { class: "field-label hilfe lockrow", title: "Wovon der Text handelt — unabhängig von der Form. „Utopie“: Die vier Felder beschreiben eine Welt statt eines Ereignisses. Schloss zu: bleibt beim Würfeln stehen; die Form wechselt dann zwischen Prosa und Multi-Shot. Schloss offen: „Alles würfeln“ würfelt zuerst die Form über alle Formen; fällt sie auf Prosa oder Multi-Shot, kommt eine Gattung dazu oder keine, und die vier Felder kommen aus ihrem Vorrat." }, el("span", {}, "Gattung"), lockBtn(welt, "Gattung")), welt)));
  // ── Welt umschalten ───────────────────────────────────────────────────────
  // Beschriftung, Platzhalter und Hinweise wechseln mit der Welt; die vier W
  // werden JE WELT gemerkt. Wer von „keine" auf „Utopie" schaltet, hätte sonst
  // „Die Brücke stürzt ein" als Grundsatz einer Utopie stehen.
  const W4_TEXTE = {
    keine: { wo: ["Wo?", "auf der Schafsweide"], wann: ["Wann?", "vor langer Zeit"], wer: ["Wer?", "Baucis, Philemon"], was: ["Was passiert?", "ein Wunder geschieht"] },
    utopie: { wo: ["Wo liegt sie?", "eine Insel im Nordmeer"], wann: ["Wann?", "nach dem letzten Krieg"], wer: ["Wer erzählt?", "ein Reisender · eine, die gehen muss"], was: ["Was ist anders?", "Es gibt kein Geld."] },
    dystopie: { wo: ["Wo liegt sie?", "eine Stadt unter dem Eis"], wann: ["Wann?", "im Jahr 2300"], wer: ["Wer erzählt?", "ein Reisender · eine, die gehen muss"], was: ["Was ist Pflicht?", "Niemand lügt."] },
    maerchen: { wo: ["Wo spielt es?", "hinter den sieben Bergen"], wann: ["Wann?", "vor langer Zeit"], wer: ["Wer zieht aus?", "ein armer Schneider"], was: ["Was fehlt?", "Der Brunnen ist versiegt."] },
    mythos: { wo: ["Wo?", "am großen Fluss · oder ein Name: Velmar"], wann: ["Wann?", "nach der großen Flut"], wer: ["Wer gründet?", "eine Hirtin"], was: ["Was entsteht?", "die Stadt · oder ein Name"] },
    fabel: { wo: ["Wo?", "am Rand eines Waldes"], wann: ["Wann? (ohne Wirkung)", "— die Fabel kennt keine Zeit"], wer: ["Welche Tiere?", "Fuchs, Rabe"], was: ["Was soll sie lehren?", "Wie du mir, so ich dir."] },
  } as const;
  const BEISPIELE: Record<string, Record<string, string>> = {
    utopie: { where: "eine Insel im Nordmeer", when: "nach dem letzten Krieg", who: "ein Kartograf", what: "Es gibt kein Geld." },
    dystopie: { where: "eine Stadt unter dem Eis", when: "im Jahr 2300", who: "eine, die gehen muss", what: "Niemand lügt." },
    maerchen: { where: "hinter den sieben Bergen", when: "vor langer Zeit", who: "eine arme Müllerstochter", what: "Der Brunnen im Dorf ist versiegt." },
    fabel: { where: "am Rand eines Waldes", when: "", who: "Fuchs, Storch", what: "Wie du mir, so ich dir." },
    mythos: { where: "am großen Fluss", when: "nach der großen Flut", who: "eine Hirtin", what: "die Stadt" },
  };
  const lade4W = (): Record<string, Record<string, string>> => { try { return JSON.parse(localStorage.getItem(WELT_4W_KEY) || "{}") as Record<string, Record<string, string>>; } catch { return {}; } };
  const setze4W = (w: Record<string, string>): void => {
    where.value = w.where ?? ""; when.value = w.when ?? ""; who.value = w.who ?? ""; what.value = w.what ?? "";
    // Wie eine Eingabe von Hand: Schloss-Werte, Merkzettel, Hinweise ziehen nach.
    for (const i of [where, when, who, what]) { i.dispatchEvent(new Event("input")); i.dispatchEvent(new Event("change")); }
  };
  // Regler, die bei der Utopie nichts bewegen (4.374.0). Sie werden
  // ausgegraut statt still mitgeführt — ein Regler, der nichts tut, ist
  // schlimmer als keiner. Die Utopie hat ihr eigenes Gerüst (Struktur, Bogen,
  // Spannung), erzählt in der Ich-Form (Perspektive), setzt ihre Sätze selbst
  // (Rhythmus, Stellschrauben, Markov, Störer) und zieht keine Atome
  // (Modus, Archetypen, Varianz, Instabilität, Figuren, 4W-Stärke).
  const UTOPIE_AUS = ["f-structure", "f-bogen", "f-bauform", "f-mode", "f-persp", "f-rhythm", "f-tension", "f-cast",
    "f-instab", "f-markov", "f-disruptor", "f-varianz", "f-archa", "f-archb", "f-w-wo", "f-w-wann", "f-w-wer", "f-w-was"];
  const UTOPIE_AUS_TITEL = "Bei einer Gattung (Utopie, Dystopie, Märchen) ohne Wirkung: Sie baut nach eigenem Gerüst aus ihrem Blatt.";
  const reglerFuerUtopie = (): void => {
    const an = istGattung() && gattungsForm(form.value);
    const ziele = Array.from(wrap.querySelectorAll<HTMLSelectElement | HTMLInputElement>("select, input"))
      .filter((c) => UTOPIE_AUS.includes(c.id) || /^k-/.test(c.id));
    for (const c of ziele) {
      const feld = c.closest(".field, .knobrow, .lenrow") as HTMLElement | null;
      if (an && !c.disabled) {
        c.dataset.utopieAus = "1"; c.dataset.titelVorher = c.title || ""; c.disabled = true; c.title = UTOPIE_AUS_TITEL;
        if (feld) feld.style.opacity = "0.45";
      } else if (!an && c.dataset.utopieAus) {
        // Nur zurücknehmen, was HIER gesperrt wurde — andere Sperren bleiben.
        c.disabled = false; c.title = c.dataset.titelVorher || ""; delete c.dataset.utopieAus; delete c.dataset.titelVorher;
        if (feld) feld.style.opacity = "";
      }
    }
  };
  const weltBeschriften = (): void => {
    reglerFuerUtopie();
    const t = istMythos() ? W4_TEXTE.mythos : istFabel() ? W4_TEXTE.fabel : istMaerchen() ? W4_TEXTE.maerchen : istDystopie() ? W4_TEXTE.dystopie : istUtopie() ? W4_TEXTE.utopie : W4_TEXTE.keine;
    const paare: [HTMLElement, HTMLInputElement, readonly string[]][] = [[fWo, where, t.wo], [fWann, when, t.wann], [fWer, who, t.wer], [fWas, what, t.was]];
    for (const [f, inp, [lbl, ph]] of paare) {
      const span = f.querySelector(".field-label > span");
      if (span) span.textContent = lbl!;
      inp.placeholder = ph!;
    }
    // Die Fabel kennt keine Zeit: Das Wann-Feld wird gesperrt statt still
    // übergangen — ein Feld, das nichts bewirkt, soll das zeigen.
    const wannAus = istFabel() && gattungsForm(form.value);
    if (wannAus && !when.disabled) { when.dataset.utopieAus = "1"; when.disabled = true; (when.closest(".field") as HTMLElement | null)?.style.setProperty("opacity", "0.45"); }
    else if (!wannAus && when.dataset.utopieAus) { when.disabled = false; delete when.dataset.utopieAus; (when.closest(".field") as HTMLElement | null)?.style.removeProperty("opacity"); }
    weltZeile.innerHTML = "";
    if (!istGattung()) { weltZeile.style.display = "none"; return; }
    weltZeile.style.display = "";
    const bsp = el("button", { type: "button", class: "mini", title: "Trägt ein ausgefülltes Beispiel in die vier Felder ein." }, "Beispiel einsetzen");
    bsp.addEventListener("click", () => { setze4W(BEISPIELE[welt.value] || BEISPIELE.utopie!); generate(); });
    weltZeile.append(el("span", {}, istMythos()
      ? "Gattung Gründungsmythos: Ort, Urzeit, Gründer und das, was entsteht. Leere Felder werden gezogen. "
      : istFabel()
      ? "Gattung Fabel: Ort, zwei Tiere und die Lehre. Leere Felder werden gezogen; eine Lehre, die keiner Fabel zuzuordnen ist, bleibt ohne Wirkung. "
      : istMaerchen()
      ? "Gattung Märchen: Die vier Felder beschreiben Ort, Zeit, Held und Mangel. Leere Felder werden gezogen. "
      : `Gattung ${gattungName()}: Die vier Felder beschreiben eine Welt, kein Ereignis. Leere Felder werden gezogen. `), bsp);
    // Was das Preset beisteuert — gezählt ohne Lage; die Lage filtert beim
    // Erzeugen noch einmal (in der Wüste fällt die Gischt heraus).
    const m = utopieMaterial(loadBank(), null);
    weltZeile.append(m.motive.length
      // Das Märchen nimmt keine Requisiten — es hat seine Gabe.
      // Das Märchen nimmt keine Requisiten, die Fabel nur ein Motiv.
      ? el("div", { style: "margin-top:4px" }, istFabel() || istMythos()
        ? `Aus den gewählten Presets passen ${m.motive.length} Motive — eines davon steht ${istMythos() ? "im Mythos" : "in der Fabel"}. Struktur, Perspektive, Rhythmus, Modus und Stellschrauben wirken hier nicht.`
        : `Aus den gewählten Presets passen ${m.motive.length} Motive, ${m.wendungen.length} Wendungen${istMaerchen() ? " und" : ","} ${m.verwandlungen.length} Verwandlungen${istMaerchen() ? "" : ` und ${m.requisiten.length} Requisiten`}. Struktur, Perspektive, Rhythmus, Modus und Stellschrauben wirken hier nicht.`)
      : el("div", { style: "margin-top:4px" }, `⚠ Aus den gewählten Presets passt kein Motiv in die Gattung ${gattungName()} — das Preset bleibt hier ohne Wirkung.`));
    if (!gattungsForm(form.value)) weltZeile.append(el("div", { style: "margin-top:4px" }, `⚠ Die Gattung ${gattungName()} ist für die Formen „Prosa“ und „Multi-Shot“ angeschlossen. Bei „${form.options[form.selectedIndex]?.text || form.value}“ bleibt sie ohne Wirkung.`));
  };
  let weltVorher = welt.value;
  // Umschalten ohne Erzeugen — der Würfel erzeugt am Ende selbst.
  const gattungUmschalten = (neu?: string): void => {
    if (neu !== undefined) welt.value = neu;
    if (locked.has(welt.id)) { lockVals[welt.id] = welt.value; saveLockVals(); }
    const alle = lade4W();
    alle[weltVorher] = { where: where.value, when: when.value, who: who.value, what: what.value };
    try { localStorage.setItem(WELT_4W_KEY, JSON.stringify(alle)); localStorage.setItem(WELT_KEY, welt.value); } catch { /* voll */ }
    // Für die andere Welt: was dort zuletzt stand — bei der ersten Utopie leer,
    // damit die Platzhalter zeigen, was gefragt ist.
    setze4W(alle[welt.value] || { where: "", when: "", who: "", what: "" });
    weltVorher = welt.value;
    weltBeschriften(); updHints();
    // Der einfache Kopf hört mit (4.383.0) — gleich, ob von Hand, aus dem
    // Reglerkasten oder vom Würfel umgeschaltet wurde.
    welt.dispatchEvent(new Event("gattung"));
  };
  welt.addEventListener("change", () => { gattungUmschalten(); generate(); });
  form.addEventListener("change", weltBeschriften);
  weltBeschriften();
  // Die Regler des Werkzeugkastens entstehen erst weiter unten; das Ausgrauen
  // braucht sie, also noch einmal, wenn der Aufbau fertig ist.
  setTimeout(weltBeschriften, 0);


  const lenSlider = el("input", { id: "f-len", type: "range", min: "40", max: "400", step: "5", value: "110", style: "flex:1" }) as HTMLInputElement;
  const lenVal = el("span", { class: "muted" }, "110");
  let lenTimer: ReturnType<typeof setTimeout> | undefined;
  let baseText = "";
  let rolling = false;  // true während "Würfeln" alle Selects ändert (verhindert Mehrfach-Generierung)
  const applyLengthLive = (): void => {
    const target = parseInt(lenSlider.value, 10);
    const form = readInput().form;
    // Die Utopie baut ihre Länge beim Erzeugen aus Rang-Sätzen; nachträglich
    // gekürzt verlöre sie Pflichtsätze wie die Kehrseite.
    if (form === "prose" && istGattung()) { generate(); return; }
    if (form === "prose") {
      const src = baseText.trim() ? baseText : (out.textContent || "");
      if (!src.trim()) { generate(); return; }
      out.textContent = enforceWordTarget(src, target, loadBank(), markov.value !== "off" ? buildModelFromCorpus(2) : undefined);
      nachTextwechsel();
      merkeText(out.textContent || "", true);
      refreshFeeds();
    } else if (form === "script" || form === "bericht" || form === "meldung") {
      // Beide bauen ihre Laenge beim Erzeugen, nicht nachtraeglich: Ein Bericht
      // laesst sich nicht kuerzen, ohne Fakten zu verlieren.
      generate();
    } else {
      // Prosagedicht, Strang, Reim, Haiku und Multi-Shot bauen ihre Länge
      // ebenfalls beim Erzeugen (4.388.0). Vorher stand hier „ohne Wirkung",
      // und der Regler bewegte bis zum nächsten Erzeugen nichts.
      generate();
    }
  };
  // Wie weit der Regler bei dieser Form oder Gattung trägt (4.388.0). Eine
  // Fabel bleibt eine Fabel: Über rund 170 Wörter hinaus hat sie nichts mehr
  // zu erzählen. Statt den Regler still leerlaufen zu lassen, steht es da.
  const lenGrenze = el("span", { class: "muted mini len-grenze" });
  const laengenGrenze = (): { max: number; text: string } | null => {
    const f = form.value, g = welt.value;
    if (f === "meldung") return { max: 0, text: "Meldung: rund 50 Wörter, der Regler wirkt hier nicht" };
    if (f === "script") return { max: 280, text: "Szene/Dialog endet bei etwa 280 Wörtern" };
    if (f === "prose" && g === "fabel") return { max: 170, text: "eine Fabel endet bei etwa 170 Wörtern" };
    if (f === "prose" && g === "mythos") return { max: 240, text: "ein Gründungsmythos endet bei etwa 240 Wörtern" };
    return null;
  };
  const lenGrenzeMalen = (): void => {
    const gr = laengenGrenze();
    const ziel = parseInt(lenSlider.value, 10);
    lenGrenze.textContent = gr && ziel > gr.max ? ` · ${gr.text}` : "";
  };
  form.addEventListener("change", lenGrenzeMalen);
  welt.addEventListener("change", lenGrenzeMalen);
  welt.addEventListener("gattung", lenGrenzeMalen);
  lenSlider.addEventListener("input", () => {
    lenVal.textContent = lenSlider.value;
    lenGrenzeMalen();
    clearTimeout(lenTimer);
    lenTimer = setTimeout(applyLengthLive, 180);
  });
  const lenRow = el("div", { class: "field lenrow" }, el("span", { class: "mlabel lockrow" }, el("span", {}, "Textlänge"), lockBtn(lenSlider, "Textlänge")), lenSlider, " ", lenVal, lenGrenze);

  // Schriftart + Schriftgröße der Ausgabe (neben der Textlänge)
  const fontSel = el("select", { id: "f-font" },
    ...([["serif","Serif"],["classic","Times"],["sans","Sans"],["mono","Mono"]] as [string,string][])
      .map(([v,l]) => el("option", { value: v }, l))) as HTMLSelectElement;
  const sizeSlider = el("input", { id: "f-fontsize", type: "range", min: "14", max: "32", step: "0.5", value: String(loadFontSize()) }) as HTMLInputElement;
  const sizeVal = el("span", { class: "muted" }, String(loadFontSize()));
  fontSel.value = loadFont();
  const applyFont = (): void => { applyStoryFont(out, fontSel.value, parseFloat(sizeSlider.value)); sizeVal.textContent = sizeSlider.value; saveFontPrefs(fontSel.value, parseFloat(sizeSlider.value)); };
  fontSel.addEventListener("change", applyFont);
  sizeSlider.addEventListener("input", applyFont);
  const fontRow = el("label", { class: "field lenrow fontrow" }, el("span", { class: "mlabel" }, "Schrift"), " ", fontSel, " ", el("span", { class: "mlabel" }, "Größe"), " ", sizeSlider, " ", sizeVal);

  const out = el("pre", { id: "f-out", class: "out" });
  // ── Titel über dem Text ────────────────────────────────────────────────
  // Gewünscht: ein grammatisch richtiger Titel gemäß Inhalt, per Schalter
  // ein- und ausschaltbar. Die Regeln stehen in generation/titel.ts; hier
  // nur Anzeige und Schalter. Der Titel ist KEIN Teil des Textes — er wird
  // nicht in die Schatzkammer geschrieben (die Zeitung baut ihre Überschrift
  // selbst) und nicht mitkopiert; er steht über dem Text, wie eine Zeile im
  // Buchsatz, und wandert mit in den Leser.
  const TITEL_KEY = "dm_titel_an";
  const titelEl = el("h2", { class: "text-titel", id: "f-titel" });
  const titelChk = el("input", { type: "checkbox", id: "f-titel-an" }) as HTMLInputElement;
  try { titelChk.checked = localStorage.getItem(TITEL_KEY) !== "aus"; } catch { titelChk.checked = true; }
  const titelLbl = el("label", { class: "chk", title: "Ein Titel über dem Text — aus einer Bildzeile des Textes oder aus Wer und Was." }, titelChk, " Titel");
  // Vergebene Titel merken, damit sie sich bei gleicher Einstellung nicht
  // wiederholen — die letzten vierzig, über Sitzungen hinweg.
  const GESEHEN_KEY = "dm_titel_gesehen";
  const ladeGesehen = (): string[] => { try { const r = JSON.parse(localStorage.getItem(GESEHEN_KEY) || "[]"); return Array.isArray(r) ? r.filter((x) => typeof x === "string") : []; } catch { return []; } };
  const merkeGesehen = (t: string): void => {
    if (!t) return;
    const g = ladeGesehen().filter((x) => x !== t); g.push(t);
    try { localStorage.setItem(GESEHEN_KEY, JSON.stringify(g.slice(-40))); } catch { /* voll */ }
  };
  // Der Titel gehört zum Text: einmal je Erzeugung gewählt, dann fest — ein
  // Umbau oder Rückgängig im Textfeld wechselt ihn nicht.
  let titelAktuell = "", titelText = "";
  const aktuellerTitel = (): string => {
    if (!titelChk.checked) return "";
    const txt = out.textContent || "";
    if (txt !== titelText) {
      // Bei Utopie und Dystopie ist der Name der Welt der Titel (4.375.0).
      const weltName = form.value !== "prose" ? "" : istUtopie() ? utopieTitel(txt) : istMaerchen() ? maerchenTitelAusText(txt) : istFabel() ? fabelTitelAusText(txt) : istMythos() ? mythosTitelAusText(txt) : "";
      titelAktuell = weltName || titelFuer(txt, { who: who.value, where: where.value, when: when.value, what: what.value }, form.value, ladeGesehen());
      titelText = txt;
      merkeGesehen(titelAktuell);
    }
    return titelAktuell;
  };
  let fadenKopf = "";           // „Folge 3 · Wende" — Teil des Titels, gesetzt von „Fortsetzung"
  let folgeBauform: string[] | null = null;   // die Schlagfolge der Folge, solange eine Fortsetzung läuft
  const renderTitel = (): void => {
    const t0 = aktuellerTitel();
    const t = fadenKopf ? (t0 ? `${fadenKopf} — ${t0}` : fadenKopf) : t0;
    titelEl.textContent = t;
    titelEl.style.display = t ? "" : "none";
    // Gemeldet: Beim Drucken fehlte der Titel — Drucken und Zeitungsseite holen
    // sich den Text aus dm_last_text und kannten den Titel nicht.
    try { localStorage.setItem("dm_last_titel", t); } catch { /* voll */ }
  };
  titelChk.addEventListener("change", () => {
    try { localStorage.setItem(TITEL_KEY, titelChk.checked ? "an" : "aus"); } catch { /* voll */ }
    renderTitel();
  });
  // Neue Variante per Pfeil (PC) oder Wischen links/rechts (Handy)
  const genArrows: HTMLButtonElement[] = [];
  const mkGenArrow = (dir: "left" | "right"): HTMLButtonElement => {
    const b = el("button", { class: "genarrow " + dir, type: "button", title: "Neue Variante generieren", "aria-label": "Neue Variante generieren" }, dir === "left" ? "‹" : "›") as HTMLButtonElement;
    // pointerdown statt click: löst sofort aus, auch wenn sich das Layout danach ändert
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); generate(); });
    genArrows.push(b);
    return b;
  };
  // Ziehgriff am unteren Rand: Das Textfenster laesst sich nach unten oder oben
  // ziehen, und die Ziellaenge folgt der Geste. Auf dem Handy ist der Weg zum
  // Laengenregler weit oben unbequem - hier liegt er am Text selbst.
  const grip = el("div", { class: "lengrip", role: "slider", tabindex: "0",
    title: "Ziehen: Textlänge ändern · Doppelklick: Fensterhöhe zurücksetzen" });
  const gripVal = el("span", { class: "lengrip-val" });
  grip.append(gripVal);
  const PX_JE_SCHRITT = 6;                       // 6 px Ziehweg = ein Reglerschritt (5 Wörter)
  let zieht = false, startY = 0, startWert = 0, startHoehe = 0, geaendert = false;
  const zeigeWert = (v: number): void => { gripVal.textContent = v + " Wörter"; };
  grip.addEventListener("pointerdown", (e) => {
    const ev = e as PointerEvent;
    if (locked.has(lenSlider.id)) {
      gripVal.textContent = "Textlänge ist gesperrt";
      grip.classList.add("warn");
      setTimeout(() => { grip.classList.remove("warn"); gripVal.textContent = ""; }, 1600);
      return;
    }
    zieht = true; geaendert = false;
    startY = ev.clientY; startWert = parseInt(lenSlider.value, 10) || 110;
    startHoehe = out.getBoundingClientRect().height;
    grip.classList.add("zieht"); zeigeWert(startWert);
    grip.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  grip.addEventListener("pointermove", (e) => {
    if (!zieht) return;
    const dy = (e as PointerEvent).clientY - startY;
    const schritt = parseInt(lenSlider.step, 10) || 10;
    const min = parseInt(lenSlider.min, 10), max = parseInt(lenSlider.max, 10);
    const roh = startWert + Math.round(dy / PX_JE_SCHRITT) * schritt;
    const neuW = Math.max(min, Math.min(max, roh));
    if (String(neuW) !== lenSlider.value) {
      lenSlider.value = String(neuW); lenVal.textContent = String(neuW); geaendert = true;
    }
    zeigeWert(neuW);
    // Das Fenster folgt der Geste, damit das Ziehen sich nach etwas anfuehlt.
    out.style.minHeight = Math.max(120, startHoehe + dy) + "px";
    positionArrows();
  });
  const gripEnde = (e: Event): void => {
    if (!zieht) return;
    zieht = false; grip.classList.remove("zieht");
    gripVal.textContent = "";
    try { grip.releasePointerCapture((e as PointerEvent).pointerId); } catch { /* egal */ }
    // Die waehrend der Geste gesetzte Hoehe wieder freigeben: Sonst bleibt sie
    // stehen, und bei kuerzerem Text klafft darunter eine wachsende Leerflaeche.
    // Das Fenster soll dem Text folgen, nicht dem Finger von vorhin.
    out.style.minHeight = "";
    positionArrows();
    if (geaendert) generate();
  };
  grip.addEventListener("pointerup", gripEnde);
  grip.addEventListener("pointercancel", gripEnde);
  grip.addEventListener("dblclick", () => { out.style.minHeight = ""; positionArrows(); });
  // Tastatur: Pfeile hoch/runter aendern die Laenge in Reglerschritten
  grip.addEventListener("keydown", (e) => {
    const ev = e as KeyboardEvent;
    if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
    if (locked.has(lenSlider.id)) return;
    const schritt = parseInt(lenSlider.step, 10) || 10;
    const min = parseInt(lenSlider.min, 10), max = parseInt(lenSlider.max, 10);
    const v = Math.max(min, Math.min(max, (parseInt(lenSlider.value, 10) || 110) + (ev.key === "ArrowDown" ? schritt : -schritt)));
    lenSlider.value = String(v); lenVal.textContent = String(v); ev.preventDefault(); generate();
  });
  // ── Spannungskurve als Farbsaum am linken Rand des Textfensters (4.345.2) ─
  // Gewünscht (1 + 2): kein Diagramm mehr. Der Regler ist aus demselben Stoff
  // wie die Tönung: Am linken Rand läuft die Tönung in einen weichen Saum aus —
  // breiter und wärmer, wo die Kurve hoch steht. Man greift in den Saum und
  // zieht nach rechts (mehr) oder links (weniger); die Höhe des Griffs wählt
  // die Stützstelle. Erst wenn die Hand am Rand ist, erscheint ein weicher
  // Pinselzug (Catmull-Rom, halbtransparent) und an der gegriffenen Höhe eine
  // Kerbe; beim Loslassen verblasst beides wieder in den Saum. Nur im
  // Editiermodus, nur wenn die Kurve an ist.
  const NS = "http://www.w3.org/2000/svg";
  const SPUR_B = 40;
  const spur = document.createElementNS(NS, "svg");
  spur.setAttribute("class", "sk-spur"); spur.setAttribute("tabindex", "0");
  spur.setAttribute("aria-label", "Spannungskurve am Textrand: in den Saum greifen und ziehen, rechts = mehr Spannung; Tastatur: auf/ab wählt die Stelle, links/rechts ändert sie");
  const saum = document.createElementNS(NS, "path"); saum.setAttribute("class", "sk-saum");
  const zug = document.createElementNS(NS, "path"); zug.setAttribute("class", "sk-zug");
  const kerbe = document.createElementNS(NS, "line"); kerbe.setAttribute("class", "sk-kerbe");
  spur.append(saum, zug, kerbe);
  let kurve = ladeKurve();
  let gewaehlt = -1;                       // Stützstelle unter der Hand / im Fokus
  let ziehe = false;
  const skChk = el("input", { type: "checkbox", id: "f-spannungskurve", title: "An: Die Kurve setzt Rhythmus je Position, Schlagfolge des Bogens und den Regler Spannung. Aus: Saum und Tönung verschwinden." }) as HTMLInputElement;
  const skVorlage = select("f-sk-vorlage", Object.entries(KURVEN_VORLAGEN).map(([k, v]) => [k, v.name] as [string, string]), "steigend");
  const skStand = el("span", { class: "muted mini" });
  const hoehe = (): number => Math.max(120, out.offsetHeight || 300);
  const yVon = (i: number, H: number): number => 8 + (i / (STUETZEN - 1)) * (H - 16);
  const xVon = (v: number): number => 3 + v * (SPUR_B - 8);
  // Catmull-Rom → kubische Bézier: der weiche Zug durch die Stützstellen.
  const weich = (pts: [number, number][]): string => {
    if (pts.length < 2) return "";
    let d = `M${pts[0]![0].toFixed(1)},${pts[0]![1].toFixed(1)}`;
    for (let k = 0; k < pts.length - 1; k++) {
      const p0 = pts[Math.max(0, k - 1)]!, p1 = pts[k]!, p2 = pts[k + 1]!, p3 = pts[Math.min(pts.length - 1, k + 2)]!;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  };
  const spurMalen = (): void => {
    const an = feedsChk.checked && kurve.an;
    spur.style.display = an ? "" : "none";
    out.classList.toggle("sk-getoent", an);
    outWrap.classList.toggle("sk-an", an);
    if (!an) { out.style.backgroundImage = ""; skStand.textContent = ""; return; }
    const H = hoehe();
    spur.setAttribute("viewBox", `0 0 ${SPUR_B} ${H}`); spur.setAttribute("height", String(H)); spur.setAttribute("width", String(SPUR_B));
    const pts: [number, number][] = kurve.werte.map((v, i) => [xVon(v), yVon(i, H)]);
    const zugD = weich(pts);
    zug.setAttribute("d", zugD);
    // Der Saum: die Fläche zwischen Rand und weichem Zug, ohne Kontur.
    saum.setAttribute("d", `M0,${yVon(0, H).toFixed(1)} L${pts[0]![0].toFixed(1)},${pts[0]![1].toFixed(1)} ` + zugD.slice(zugD.indexOf(" ") + 1).replace(/^C/, "C") + ` L0,${yVon(STUETZEN - 1, H).toFixed(1)} Z`);
    if (gewaehlt >= 0) {
      const y = yVon(gewaehlt, H), x = xVon(kurve.werte[gewaehlt]!);
      kerbe.setAttribute("x1", String(Math.max(0, x - 7))); kerbe.setAttribute("x2", String(x + 7)); kerbe.setAttribute("y1", String(y)); kerbe.setAttribute("y2", String(y));
      kerbe.style.display = "";
    } else kerbe.style.display = "none";
    // Tönung: ein Verlauf von oben nach unten aus den sieben Werten.
    const stops = kurve.werte.map((v, i) => `rgba(214,72,40,${(0.03 + v * 0.16).toFixed(3)}) ${Math.round((i / (STUETZEN - 1)) * 100)}%`);
    out.style.backgroundImage = `linear-gradient(to bottom, ${stops.join(", ")})`;
    const sp = kurveSpitzen(kurve.werte);
    const endeHoch = kurve.werte[STUETZEN - 1]! >= 0.7;
    const regler = reglerAusKurve(kurve.werte);
    skStand.textContent = `setzt: Höhepunkt bei ${Math.round(sp.max * 100)} %` + (sp.zweite !== null ? `, zweite Wende bei ${Math.round(sp.zweite * 100)} %` : "")
      + ` · Ende ${endeHoch ? "offen" : "geschlossen"} · Spannung ${regler === "off" ? "aus" : regler === "top" ? "oben" : regler === "mid" ? "Mitte" : "unten"}`;
  };
  const skSichern = (): void => { speichereKurve(kurve); spurMalen(); };
  const stelleBei = (clientY: number): number => {
    const r = spur.getBoundingClientRect();
    const H = hoehe();
    const y = (clientY - r.top) / r.height * H;
    let best = 0;
    for (let i = 1; i < STUETZEN; i++) if (Math.abs(yVon(i, H) - y) < Math.abs(yVon(best, H) - y)) best = i;
    return best;
  };
  const wertBei = (clientX: number): number => {
    const r = spur.getBoundingClientRect();
    const x = (clientX - r.left) / r.width * SPUR_B;
    return Math.max(0, Math.min(1, (x - 3) / (SPUR_B - 8)));
  };
  // Die Hand am Rand: Zug und Kerbe erscheinen, die nächste Stützstelle wird gewählt.
  spur.addEventListener("pointerenter", () => { spur.classList.add("sk-hand"); });
  spur.addEventListener("pointerleave", () => { if (!ziehe) { spur.classList.remove("sk-hand"); gewaehlt = -1; spurMalen(); } });
  spur.addEventListener("pointermove", (ev) => {
    if (ziehe) { kurve.werte[gewaehlt] = wertBei(ev.clientX); spurMalen(); return; }
    const n = stelleBei(ev.clientY);
    if (n !== gewaehlt) { gewaehlt = n; spurMalen(); }
  });
  spur.addEventListener("pointerdown", (ev) => {
    ziehe = true; gewaehlt = stelleBei(ev.clientY); spur.setPointerCapture(ev.pointerId);
    kurve.werte[gewaehlt] = wertBei(ev.clientX); spur.classList.add("sk-hand"); spurMalen();
  });
  const loslassen = (): void => { if (!ziehe) return; ziehe = false; spur.classList.remove("sk-hand"); gewaehlt = -1; skSichern(); generate(); };
  spur.addEventListener("pointerup", loslassen);
  spur.addEventListener("pointercancel", loslassen);
  spur.addEventListener("keydown", (ev) => {
    const k = (ev as KeyboardEvent).key;
    if (k === "ArrowUp" || k === "ArrowDown") { ev.preventDefault(); gewaehlt = Math.max(0, Math.min(STUETZEN - 1, (gewaehlt < 0 ? 0 : gewaehlt) + (k === "ArrowDown" ? 1 : -1))); spur.classList.add("sk-hand"); spurMalen(); }
    else if ((k === "ArrowRight" || k === "ArrowLeft") && gewaehlt >= 0) { ev.preventDefault(); kurve.werte[gewaehlt] = Math.max(0, Math.min(1, kurve.werte[gewaehlt]! + (k === "ArrowRight" ? 0.05 : -0.05))); skSichern(); }
    else if (k === "Enter" && gewaehlt >= 0) { ev.preventDefault(); generate(); }
  });
  spur.addEventListener("blur", () => { spur.classList.remove("sk-hand"); gewaehlt = -1; spurMalen(); });
  skChk.checked = kurve.an;
  skChk.addEventListener("change", () => { kurve.an = skChk.checked; skSichern(); generate(); });
  skVorlage.addEventListener("change", () => { const v = KURVEN_VORLAGEN[skVorlage.value]; if (v) { kurve.werte = [...v.werte]; skSichern(); if (kurve.an) generate(); } });
  const skLeiste = el("span", { class: "sk-leiste", style: "display:none" }, el("label", { class: "chk" }, skChk, " Spannungskurve"), skVorlage, skStand);
  // Zeitlupe als Layer (4.353.0): Ebene über dem Text und Stapel der Stufen
  // rechts — gefüllt und gesteuert weiter unten (renderZeit).
  const zeitStapel = el("div", { class: "zl-stapel", style: "display:none", role: "tablist", "aria-label": "Stufen der Text-Werdung" });
  const zeitEbene = el("div", { class: "zl-ebene", style: "display:none" });
  // Der Würfel im Rahmen (4.358.0, gewünscht): oben rechts im Textfenster, wie
  // die Pfeile halbtransparent, und sagt beim Überfahren, welche Schlösser
  // halten — damit man nicht nach oben muss.
  //
  // Er hieß „Alles würfeln", drückte aber den Knopf „Würfeln": nur die
  // Stilregler, nicht die vier W und nicht die Gattung (gemeldet, 4.385.0:
  // „würfelt nicht alles"). Jetzt drückt er „Alles würfeln".
  const rahmenWuerfel = el("button", { class: "genarrow wuerfel", type: "button", "aria-label": "Alles würfeln" }, "⚄") as HTMLButtonElement;
  const rahmenWuerfelTitel = (): void => {
    const namen = Array.from(locked).map((id) => { const f = wrap.querySelector("#" + CSS.escape(id))?.closest(".field, .lenrow, .rankrow, .knobrow"); return f?.querySelector(".field-label span, .knob-label, label")?.textContent?.trim() || id; });
    rahmenWuerfel.title = "Alles würfeln: vier W, Stilregler, Presets" + (locked.has(welt.id) ? "" : ", Gattung") + (namen.length ? ` — ${namen.length} ${namen.length === 1 ? "Schloss bleibt" : "Schlösser bleiben"}: ${namen.join(" · ")}` : " — kein Schloss gesetzt") + ". Presets: eins bis drei, zufällig; bei fester Geschichte der Erzählerbank wechselt ihre Bauform.";
  };
  rahmenWuerfel.addEventListener("pointerenter", rahmenWuerfelTitel);
  rahmenWuerfel.addEventListener("pointerdown", (e) => { e.preventDefault(); alleBtn.click(); });
  const outWrap = el("div", { class: "outwrap" }, mkGenArrow("left"), spur, out, zeitEbene, zeitStapel, mkGenArrow("right"), rahmenWuerfel, grip);
  // Pfeile mittig im SICHTBAREN Ausschnitt des Textfensters halten — unabhängig
  // von der Inhaltshöhe (kein Springen beim Generieren).
  const positionArrows = (): void => {
    const r = outWrap.getBoundingClientRect();
    if (r.height <= 0) return;
    const visTop = Math.max(r.top, 0);
    const visBot = Math.min(r.bottom, window.innerHeight);
    let center = (visTop + visBot) / 2 - r.top;
    center = Math.max(40, Math.min(r.height - 40, center));
    for (const a of genArrows) a.style.top = center + "px";
  };
  window.addEventListener("scroll", positionArrows, { passive: true });
  window.addEventListener("resize", positionArrows);
  let swipeX = 0, swipeY = 0;
  out.addEventListener("touchstart", (e) => { const t = e.touches[0]; if (t) { swipeX = t.clientX; swipeY = t.clientY; } }, { passive: true });
  out.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0]; if (!t) return;
    const dx = t.clientX - swipeX, dy = t.clientY - swipeY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) generate();
  }, { passive: true });
  const kling = el("div", { class: "kling" });

  // ── Einspeisungen färben: zeigt, welche Textteile aus welcher Quelle stammen ──
  const feedsChk = el("input", { type: "checkbox", id: "f-feeds" }) as HTMLInputElement;
  const legDot = (c: string, l: string): HTMLElement => el("span", { class: "feeditem" }, el("span", { class: "feeddot " + c }), " " + l);
  // Bauplan: zeigt bei der Struktur „Rekombination“, aus welchen Atomen der Text entstand
  const planChk = el("input", { type: "checkbox", id: "f-plan" }) as HTMLInputElement;
  const planBox = el("div", { class: "bauplan", style: "display:none" });
  const PHASE_LABEL: Record<string, string> = { exposition: "Eröffnung", verdichtung: "Verdichtung", umschlag: "Umschlag", schluss: "Schluss" };
  const KAT_LABEL: Record<string, string> = { motifs: "Motiv", hooks: "Haken", props: "Requisite", turns: "Wendung", obstacles: "Hindernis", stakes: "Einsatz", endings: "Ende",
    // Bogen-Material (Erzählerbank / Preset 2.0) — gewünscht: ein Bauplan auch
    // für „Rekombination mit Bogen"; dort muss man sehen, WAS aus dem Bogen kam.
    einstieg: "Bogen · Einstieg", mitte: "Bogen · Mitte", hoehepunkt: "Bogen · Höhepunkt", schluss: "Bogen · Schluss",
    ausloeser: "Bogen · Auslöser", veraenderungen: "Bogen · Veränderung", konflikte: "Bogen · Konflikt", zeitanomalien: "Bogen · Zeit", regeln: "Bogen · Regel" };
  const renderPlan = (): void => {
    const mitBogen = structure.value === "bogen";
    const on = planChk.checked && (structure.value === "rekombination" || mitBogen);
    planBox.style.display = on ? "" : "none";
    if (!on) return;
    const tr = getTraceFor(out.textContent || "");
    planBox.innerHTML = "";
    if (!tr.length) { planBox.append(el("span", { class: "muted mini" }, mitBogen ? "Noch kein Text mit Bogen erzeugt." : "Noch kein Rekombinations-Text erzeugt.")); return; }
    // Bei „Rekombination mit Bogen": Kopfzeile mit Bauform, Phasenfolge (aus
    // der Schlagfolge gespreizt), Stellung der Stellschraube und dem Anteil
    // der Bausteine, die aus dem Bogen kamen — daran sieht man, ob der Regler
    // getan hat, was er soll.
    if (mitBogen) {
      const d = loadDramaData();
      const folge = phasenAusSchlagfolge(d?.folge);
      const q = ladeQuelle();
      const platz = letzterGezogen() || (/^a:/.test(q) ? eintragNachId(q) : null);
      const bauform = platz ? (SCHLAGFOLGEN[platz.folge || "standard"]?.name || platz.folge || "") : (q === "wuerfeln" ? "gewürfelt" : d?.folge ? "aus Preset" : "ohne Bogen — lineare Folge");
      const ausBogen = tr.filter((x) => x.quelle === "dramaturgie").length;
      planBox.append(el("div", { class: "muted mini bp-kopf" },
        `Bogen: ${platz ? `${platz.titel || "Ohne Titel"} · ` : ""}${bauform} · Erzählbogen ${loadKnobs().bogen} % · ${ausBogen} von ${tr.length} Bausteinen aus dem Bogen`));
      const kurz: Record<string, string> = { exposition: "E", verdichtung: "V", umschlag: "U", schluss: "S" };
      planBox.append(el("div", { class: "muted mini bp-kopf", title: "Phasenfolge, aus der Schlagfolge auf zehn Schritte gespreizt: E Eröffnung · V Verdichtung · U Umschlag · S Schluss" },
        "Phasenfolge: " + folge.map((ph) => kurz[ph] || ph[0]!.toUpperCase()).join(" ")));
    }
    // Kennzahlen: Fügeteil-Anteil (Deckel 25 %) und verschlucktes Material
    const anteil = Math.round(fuegeteilAnteil() * 100);
    // Sätze im Text, die zu keinem Baustein gehören (Ton-Einschübe, Nachbearbeitung)
    const norm = (t: string): string => t.toLowerCase().replace(/[^a-zäöüß ]/g, " ").replace(/\s+/g, " ").trim();
    const bausteine = tr.map((x) => norm(x.text)).filter(Boolean);
    const fremd = (out.textContent || "").split(/(?<=[.!?…])\s+/)
      .map((x) => norm(x)).filter((x) => x.split(" ").length >= 3)
      .filter((satz) => !bausteine.some((b) => b.includes(satz.slice(0, 24)) || satz.includes(b.slice(0, 24))));
    planBox.append(el("div", { class: "muted mini bp-kopf" },
      `${tr.length} Bausteine · ${anteil} % Fügeteile${anteil > 25 ? " ⚠" : ""}` +
      (fremd.length ? ` · ${fremd.length} Satz/Sätze aus der Nachbearbeitung (Ton, Glättung)` : "")));
    let letztePhase = "";
    for (const s of tr) {
      if (s.phase !== letztePhase) {
        planBox.append(el("div", { class: "bp-phase ph-" + s.phase }, PHASE_LABEL[s.phase] || s.phase));
        letztePhase = s.phase;
      }
      const herkunft = s.quelle === "vorlage" ? "Fügeteil · " + s.typ : (KAT_LABEL[s.kategorie] || s.kategorie);
      const row = el("div", { class: "bp-zeile q-" + s.quelle },
        el("span", { class: "bp-tag" }, herkunft),
        el("span", { class: "bp-text" }, s.text));
      if (s.fueller) for (const f of s.fueller) row.append(el("span", { class: "bp-fill" }, "↳ " + (KAT_LABEL[f.kategorie] || f.kategorie) + ": " + f.text));
      planBox.append(row);
    }
  };
  planChk.addEventListener("change", renderPlan);

  // ── Zeitlupe als Layer im Editiermodus (4.353.0) ─────────────────────────
  // Gewünscht: kein automatischer Durchlauf, keine Box unter dem Text — die Stufen der
  // Text-Werdung als klickbare LAYER im Editorfenster. Rechts im Textfenster
  // ein Stapel von Reitern (eine je Stufe); ein Klick legt den Text dieser
  // Stufe als Ebene ÜBER den Text, mit Änderungsmarken gegenüber der Stufe
  // davor (grün neu, gelb geändert, blass gleich, rot durchgestrichen, was
  // fiel). Der wirkliche Text bleibt darunter unangetastet — die Ebene ist nur
  // Sicht. Die letzte Stufe („Ende") nimmt die Ebene weg: Dort ist der Text
  // selbst die Stufe, und das Editieren bleibt möglich. Nur im Editiermodus.
  const zeitChk = el("input", { type: "checkbox", id: "f-zeitlupe" }) as HTMLInputElement;
  let zeitStufe = -1;                      // -1 = keine Ebene (der Text selbst)
  let zeitSchritt = -1;                    // Stufe 3: gewählter Schritt im Bau (-1 = ganzer Bau)
  const renderZeit = (): void => {
    const on = zeitChk.checked;
    zeitlupeSchalten(on);
    const sichtbar = on && feedsChk.checked;
    zeitStapel.style.display = sichtbar ? "" : "none";
    if (!sichtbar) { zeitEbene.style.display = "none"; out.classList.remove("zl-unter"); return; }
    // Die Aufzeichnung DIESES Textes — nicht die des letzten Laufs (bei
    // Bestenauslese ist der Sieger selten der letzte Kandidat).
    const st = zeitlupeLesen(out.textContent || "");
    zeitStapel.innerHTML = "";
    if (!st.length) {
      zeitStapel.append(el("span", { class: "muted mini zl-hinweis" }, zeitlupeLesen().length
        ? "Zu diesem Text gibt es keine Aufzeichnung — er kam nicht durch den Bau (Variante, Bearbeitung, Schatzkammer). Den nächsten Text erzeugen."
        : "Quelltext an — den nächsten Text erzeugen, dann stehen hier seine Stufen."));
      zeitEbene.style.display = "none"; out.classList.remove("zl-unter"); return;
    }
    if (zeitStufe >= st.length) zeitStufe = st.length - 1;
    st.forEach((x, i) => {
      const letzte = i === st.length - 1;
      const still = i > 0 && x.text === st[i - 1]!.text;
      const b = el("button", { type: "button", role: "tab", class: "zl-layer" + ((zeitStufe === i || (zeitStufe < 0 && letzte)) ? " zl-aktiv" : "") + (still ? " zl-still" : ""),
        title: `${i + 1} · ${x.name} — ${x.kurz}${still ? " (ohne Änderung)" : ""}` }, `${i + 1}`, el("span", { class: "zl-name" }, x.name)) as HTMLButtonElement;
      b.addEventListener("click", () => { zeitStufe = letzte ? -1 : i; zeitSchritt = -1; renderZeit(); });
      zeitStapel.append(b);
    });
    if (zeitStufe < 0) { zeitEbene.style.display = "none"; out.classList.remove("zl-unter"); return; }
    const akt = st[zeitStufe]!;
    zeitEbene.innerHTML = "";
    // ── Stufe 3 (4.354.0): die Zeitlupe innerhalb des Baus ──────────────
    // Der Layer „Bau" trägt die Schritte des Zusammenbaus: ein Stapel „1 … n"
    // unter der Kopfzeile; ein Klick zeigt den Text bis dahin, das neue Atom
    // grün, daneben die Entscheidung — Phase, erwarteter Typ, Gewicht und
    // Anteil des Gewinners, die Zerlegung des Gewichts, und die zwei
    // Konkurrenten, die es nicht wurden. Bei der Dramaturgie sind die Schritte
    // die Schläge.
    if (akt.schritte && akt.schritte.length) {
      const sch = akt.schritte;
      if (zeitSchritt >= sch.length) zeitSchritt = sch.length - 1;
      // Gewünscht: die Quellen an den Schritten. Jeder Knopf trägt die Farbe
      // seiner Quelle (dieselben Farben wie die Legende der Editieren-Ansicht)
      // und einen Buchstaben; die Kopfzeile nennt die Quelle mit Namen.
      const QUELLE: Record<string, { name: string; cls: string; kurz: string }> = {
        wortbank: { name: "Wortbank", cls: "feed-wb", kurz: "W" }, vorlage: { name: "Vorlage", cls: "feed-plain", kurz: "V" },
        korpus: { name: "Korpus", cls: "feed-korpus", kurz: "K" }, markov: { name: "Markov", cls: "feed-markov", kurz: "M" },
        dramaturgie: { name: "Erzählbogen", cls: "feed-drama", kurz: "B" }, bogen: { name: "Erzählbogen", cls: "feed-drama", kurz: "B" },
        kontext: { name: "4W-Kontext", cls: "feed-4w", kurz: "4" }, "kontext+bogen": { name: "Kontext + Erzählbogen", cls: "feed-drama", kurz: "4B" }, rahmen: { name: "Rahmen", cls: "feed-plain", kurz: "R" }, ton: { name: "Ton", cls: "feed-ton", kurz: "T" },
      };
      const qv = (q: string): { name: string; cls: string; kurz: string } => QUELLE[q] || { name: q, cls: "feed-plain", kurz: q.charAt(0).toUpperCase() };
      // Gewünscht: Bei Wortbank-Atomen die HERKUNFT — aus welchem Preset der
      // Satz stammt, denn die aktive Bank ist oft aus mehreren gemischt. Der
      // Satz wird normalisiert in allen Presets (eingebaut und eigene) gesucht;
      // Platzhalter-Vorlagen und gefüllte Sätze stehen wörtlich in keinem, dann
      // bleibt es „Wortbank".
      const herkunftCache = new Map<string, string>();
      const normH = (t: string): string => (t || "").toLowerCase().replace(/[^a-zäöüß ]/g, "").replace(/\s+/g, " ").trim();
      const presetHerkunft = (text: string): string => {
        const n = normH(text);
        if (!n) return "";
        if (herkunftCache.has(n)) return herkunftCache.get(n)!;
        const treffer: string[] = [];
        for (const [id, p] of Object.entries(getAllPresets())) {
          const b = p.bank as unknown as Record<string, unknown>;
          for (const k of ["motifs", "hooks", "props", "turns", "obstacles", "stakes", "endings"]) {
            const l = b[k];
            if (Array.isArray(l) && (l as string[]).some((e) => normH(e) === n)) { treffer.push(p.label || id.replace(/^builtin:/, "")); break; }
          }
          if (treffer.length >= 3) break;
        }
        const r = treffer.join(", ");
        herkunftCache.set(n, r);
        return r;
      };
      const bogenName = (): string => loadDramaData()?.name || bogenBeschriftung().bogen;
      const herkunft = (q: string, text: string): string => (q === "wortbank" ? presetHerkunft(text) : /bogen|dramaturgie/.test(q) ? bogenName() : "");
      const kette = el("div", { class: "zl-schritte", role: "tablist", "aria-label": "Schritte des Zusammenbaus" });
      const ganz = el("button", { type: "button", class: "zl-schritt" + (zeitSchritt < 0 ? " zl-aktiv" : ""), title: "Der ganze Bau, wie die Stufe ihn hinterlässt" }, "Bau") as HTMLButtonElement;
      ganz.addEventListener("click", () => { zeitSchritt = -1; renderZeit(); });
      kette.append(ganz);
      sch.forEach((x, i) => {
        const q = qv(x.quelle);
        const b = el("button", { type: "button", class: "zl-schritt " + q.cls + (zeitSchritt === i ? " zl-aktiv" : "") + (x.atom ? "" : " zl-still"),
          title: `${x.nr} · ${q.name}${herkunft(x.quelle, x.atom) ? " (" + herkunft(x.quelle, x.atom) + ")" : ""}${x.kategorie && x.kategorie !== "—" ? " · " + x.kategorie : ""} · Phase ${x.phase}${x.slot && x.slot !== x.phase ? " · erwartet " + x.slot : ""}` },
          String(x.nr), el("span", { class: "zl-q" }, q.kurz)) as HTMLButtonElement;
        b.addEventListener("click", () => { zeitSchritt = i; renderZeit(); });
        kette.append(b);
      });
      // Legende der Quellen, nur die, die vorkommen.
      const vorkommen = [...new Set(sch.map((x) => x.quelle))];
      const legende = el("div", { class: "muted mini zl-legende" }, ...vorkommen.map((q) => el("span", { class: "zl-legende-item " + qv(q).cls }, `${qv(q).kurz} ${qv(q).name} (${sch.filter((x) => x.quelle === q).length})`)));
      zeitEbene.append(kette, legende);
      // Gewünscht: Der ganze Bau zeigt die Struktur, die aus den Schritten
      // entstand — jedes Atom in der Farbe seiner Quelle (wie der Klick auf
      // den letzten Schritt), nicht ein grün hinterlegter Block.
      if (zeitSchritt < 0) {
        const w = akt.text.split(/\s+/).filter(Boolean).length;
        zeitEbene.append(el("div", { class: "muted mini zl-kopf" }, el("b", {}, `1 · Bau`), ` — ${akt.kurz} `, el("span", { class: "zl-zahl" }, `${sch.length} Schritte · ${w} Wörter`)));
        const t = el("div", { class: "zl-text" });
        for (const y of sch) {
          if (!y.atom) continue;
          t.append(el("span", { class: "zl-satz " + qv(y.quelle).cls, title: `${y.nr} · ${qv(y.quelle).name}${herkunft(y.quelle, y.atom) ? " · " + (y.quelle === "wortbank" ? "Preset " : "") + herkunft(y.quelle, y.atom) : ""}${y.kategorie && y.kategorie !== "—" ? " · " + y.kategorie : ""} · Phase ${y.phase}` }, y.atom + " "));
        }
        zeitEbene.append(t);
        zeitEbene.style.display = "";
        out.classList.add("zl-unter");
        return;
      }
      if (zeitSchritt >= 0) {
        const x = sch[zeitSchritt]!;
        zeitEbene.append(el("div", { class: "muted mini zl-kopf" }, el("b", {}, `Schritt ${x.nr} von ${sch.length}`),
          " — Quelle ", el("span", { class: "zl-legende-item " + qv(x.quelle).cls }, qv(x.quelle).name + (herkunft(x.quelle, x.atom) ? ` · ${x.quelle === "wortbank" ? "Preset " : ""}${herkunft(x.quelle, x.atom)}` : "")), (x.kategorie && x.kategorie !== "—" ? ` · ${x.kategorie}` : "") + ` · ${x.typ}`
          + ` · Phase ${x.phase}` + (x.slot && x.slot !== x.phase ? `, erwartet „${x.slot}“` : "") + (x.kandidaten ? ` · ${x.kandidaten} Kandidaten` : "")));
        // Der Text bis hierher als Folge der Atome, JEDES in der Farbe seiner
        // Quelle (gewünscht: nicht grün, sondern die Kategorie zeigt den
        // Fortschritt) — die früheren leicht blass, das aktuelle mit Rahmen.
        const t = el("div", { class: "zl-text" });
        for (let j = 0; j <= zeitSchritt; j++) {
          const y = sch[j]!;
          if (!y.atom) { if (j === zeitSchritt) t.append(el("span", { class: "zl-satz zl-weg" }, "(ausgefallen) ")); continue; }
          t.append(el("span", { class: "zl-satz " + qv(y.quelle).cls + (j === zeitSchritt ? " zl-jetzt" : " zl-frueher"), title: `${y.nr} · ${qv(y.quelle).name}${herkunft(y.quelle, y.atom) ? " · Preset " + herkunft(y.quelle, y.atom) : ""}${y.kategorie && y.kategorie !== "—" ? " · " + y.kategorie : ""}` }, y.atom + " "));
        }
        zeitEbene.append(t);
        // Die Entscheidung.
        const ent = el("div", { class: "zl-entscheidung" });
        if (x.kandidaten) {
          // Einordnung nach RANG im Feld, nicht nach Anteil: Bei hunderten
          // Kandidaten hat jeder ein Prozent — der Anteil sagt nichts. Der Platz
          // und das Verhältnis zum Durchschnitt sagen es.
          const rang = x.rang ?? 0, n = x.kandidaten;
          const quant = rang && n ? rang / n : 1;
          const faktor = x.durchschnitt ? x.score / x.durchschnitt : 1;
          const urteil = !rang ? "" : quant <= 0.05 || rang <= 2 ? "unter den Besten" : quant <= 0.25 ? "gut platziert" : quant <= 0.5 ? "Mittelfeld" : "Würfelglück — das Gewicht allein hätte kaum gereicht";
          ent.append(el("div", {}, el("b", {}, "Entscheidung: "), `Gewicht ${x.score.toFixed(2)}` + (rang ? ` — Platz ${rang} von ${n}` : "") + (x.durchschnitt ? `, ×${faktor.toFixed(1)} gegenüber dem Durchschnitt (${x.durchschnitt.toFixed(2)})` : "") + (x.bester && x.bester > x.score ? `, bester ${x.bester.toFixed(2)}` : ""),
            el("span", { class: "muted mini" }, urteil ? ` (${urteil})` : ""),
            el("span", { class: "muted mini", title: "Die Ziehung ist ein gewichtetes Los: Jeder Kandidat wird mit seinem Gewicht gezogen. Bei vielen Kandidaten ist der Anteil des einzelnen klein, auch des besten." }, ` · Anteil an der Ziehung ${x.anteil >= 0.005 ? Math.round(x.anteil * 100) : "<1"} %`)));
          const gl = el("div", { class: "muted mini" }, "Zerlegung: " + x.gruende.map((g) => `${g.name} ${g.name.startsWith("Bogen-Gewicht") ? "×" : ""}${g.wert >= 0 && !g.name.startsWith("Bogen-Gewicht") ? "+" : ""}${g.wert.toFixed(2)}`).join(" · "));
          ent.append(gl);
          if (x.konkurrenten.length) {
            const k = el("div", { style: "margin-top:4px" }, el("b", {}, "Konkurrenten, die es nicht wurden: "));
            for (const q of x.konkurrenten) k.append(el("div", { class: "zl-konkurrent" }, el("span", { class: "muted mini" }, `${q.score.toFixed(2)}${q.rang ? ` · Platz ${q.rang}` : ` · ${Math.round(q.anteil * 100)} %`} · `), el("span", { class: "zl-legende-item " + qv(q.quelle).cls }, qv(q.quelle).name + (herkunft(q.quelle, q.text) ? ` · ${herkunft(q.quelle, q.text)}` : "")), el("span", { class: "muted mini" }, `${q.kategorie && q.kategorie !== "—" ? " · " + q.kategorie : ""}: `), q.text));
            ent.append(k);
          }
        } else ent.append(el("div", { class: "muted mini" }, x.gruende.map((g) => g.name).join(" · ")));
        zeitEbene.append(ent);
        zeitEbene.style.display = "";
        out.classList.add("zl-unter");
        return;
      }
    }
    // Die Ebene: Text der Stufe mit Marken gegenüber der Stufe davor.
    const d = stufenDiff(zeitStufe > 0 ? st[zeitStufe - 1]!.text : "", akt.text);
    const neu = d.saetze.filter((x) => x.marke === "neu").length, ge = d.saetze.filter((x) => x.marke === "geaendert").length;
    zeitEbene.append(el("div", { class: "muted mini zl-kopf" }, el("b", {}, `${zeitStufe + 1} · ${akt.name}`), ` — ${akt.kurz} `,
      el("span", { class: "zl-zahl" }, zeitStufe === 0 ? `${akt.text.split(/\s+/).filter(Boolean).length} Wörter` : (neu + ge + d.gefallen.length === 0 ? "ohne Änderung" : `${neu} neu · ${ge} geändert · ${d.gefallen.length} gefallen`))));
    const text = el("div", { class: "zl-text" });
    for (const sz of d.saetze) text.append(el("span", { class: "zl-satz zl-" + sz.marke, title: sz.marke === "neu" ? "neu in dieser Stufe" : sz.marke === "geaendert" ? "in dieser Stufe geändert" : "unverändert" }, sz.text + " "));
    zeitEbene.append(text);
    if (d.gefallen.length) {
      const weg = el("div", { class: "zl-gefallen" }, el("span", { class: "muted mini" }, "gefallen: "));
      for (const g of d.gefallen) weg.append(el("span", { class: "zl-satz zl-weg" }, g + " "));
      zeitEbene.append(weg);
    }
    zeitEbene.style.display = "";
    out.classList.add("zl-unter");
  };
  zeitChk.addEventListener("change", () => { zeitStufe = -1; zeitSchritt = -1; renderZeit(); });
  zeitStapel.addEventListener("keydown", (ev) => {
    const k = (ev as KeyboardEvent).key; const n = zeitlupeLesen().length;
    if (!n) return;
    if (k === "ArrowUp" || k === "ArrowLeft") { ev.preventDefault(); zeitStufe = zeitStufe < 0 ? n - 2 : Math.max(0, zeitStufe - 1); renderZeit(); }
    else if (k === "ArrowDown" || k === "ArrowRight") { ev.preventDefault(); zeitStufe = zeitStufe < 0 ? -1 : (zeitStufe + 1 >= n - 1 ? -1 : zeitStufe + 1); renderZeit(); }
  });

  // Textstruktur direkt unter dem Text: woraus besteht er, mit welchen Einstellungen?
  const struktChk = el("input", { type: "checkbox", id: "f-struktur" }) as HTMLInputElement;
  // Vorrats-Hinweis: Die Rekombination baut aus typisierten Bausteinen, und jeder
  // Satz darf nur einmal vorkommen. Reicht das Material nicht fuer die Ziellaenge,
  // wurde der Text bisher stillschweigend kuerzer - das sieht nach einem Fehler aus,
  // ist aber eine Materialgrenze. Also benennen.
  const vorratHint = el("p", { class: "muted mini", style: "display:none" });
  const updVorrat = (): void => {
    const txt = out.textContent || "";
    const ziel = parseInt(lenSlider.value, 10) || 0;
    const ist = txt.split(/\s+/).filter(Boolean).length;
    const knapp = structure.value === "rekombination" && ziel > 0 && ist > 0 && ist / ziel < 0.85;
    vorratHint.style.display = knapp ? "" : "none";
    if (knapp) vorratHint.textContent = `${ist} statt ${ziel} Wörtern: Der Baustein-Vorrat des gewählten Presets ist erschöpft. `
      + `Die Rekombination lässt jeden Satz nur einmal zu — für längere Texte mehrere Presets aktivieren oder Auto-Mix wählen.`;
  };
  const struktBox = el("div", { class: "struktur-inline", style: "display:none" });
  const renderStruktur = (): void => {
    if (!struktChk.checked) { struktBox.style.display = "none"; return; }
    struktBox.style.display = "";
    struktBox.innerHTML = "";
    quelleHint.style.display = "none";
    bauformSync();                     // die Bauform des Platzes kann im Reiter geändert worden sein
    const snap = loadSchnappschuss();
    struktBox.append(renderTextstruktur(out.textContent || "", snap, {
      Preset: preset, Ton: tone, Form: form, Struktur: structure, Perspektive: persp,
      Rhythmus: rhythm, Markov: markov, Varianz: varianz, Spannung: tension,
      // Gewünscht: die Bogen-Blasen schaltbar — Bogen (Regler aus dem
      // Werkzeugkasten) und Bauform (schreibt in den Platz). Nur, wenn ein
      // Bogen im Spiel war; sonst blieben leere Felder in der Reihe.
      ...(snap?.bogen ? { Bogen: bogenSel, Bauform: bauformSel } : {}),
      // Stellschrauben in der Schnellwahl: die vier, deren Wirkung man beim Lesen
      // sofort merkt, plus die Korpus-Menge. Fuegeteil-Deckel, 4W-Deckel und
      // Nachlege-Abstand bleiben im Werkzeugkasten - sie wirken auf den Bau,
      // nicht auf den Klang.
      ...(knobSel.satzlaenge ? { "Satzlänge": knobSel.satzlaenge } : {}),
      ...(knobSel.atomgroesse ? { "Atomgröße": knobSel.atomgroesse } : {}),
      ...(knobSel.bogen ? { "Erzählbogen": knobSel.bogen } : {}),
      ...(knobSel.ton ? { "Ton-Einschübe": knobSel.ton } : {}),
      ...(knobSel.korpus ? { "Korpus-Bausteine": knobSel.korpus } : {}),
      ...(knobSel.phrase ? { "Phrasensperre": knobSel.phrase } : {}),
    }, (host) => renderPresetChecks(host), (sel) => (sel === bogenSel || sel === bauformSel ? null : lockBtn(sel))));
    struktBox.append(quelleHint, zielHint);
    try {
      const hh = analysiereHerkunft(out.textContent || "", (snap?.tonId || snap?.ton || "neutral").toLowerCase(),
        { where: snap?.where, when: snap?.when, who: snap?.who, what: snap?.what });
      regelschritt({ vorlage: hh.anteile.vorlage, dramaturgie: hh.anteile.dramaturgie,
        ton: hh.anteile.ton, kontext: hh.anteile.kontext });
    } catch { /* egal */ }
  };
  struktChk.addEventListener("change", renderStruktur);
  /** Nach jeder Textaenderung, die nicht aus generate() kommt: Struktur und
   *  Vorrats-Hinweis nachziehen. Beide hingen bisher allein an generate(), sodass
   *  nach Passagen-Austausch, Rueckgaengig, Variante oder einer Uebernahme aus dem
   *  Ranking die Balken noch den vorigen Text beschrieben. */
  const nachTextwechsel = (): void => { renderStruktur(); updVorrat(); renderTitel(); spurMalen(); if (zeitChk.checked) { zeitStufe = -1; zeitSchritt = -1; renderZeit(); } };

  // ── Klick auf einen Balken der Textstruktur (A.2) ──────────────────────
  // Jeder Balken fuehrt zu dem Bedienelement, das ihn steuert - oder sagt, warum
  // es keines gibt. Eine Anzeige, die auf einen wirkungslosen Regler zeigt, waere
  // schlimmer als gar kein Ziel.
  const quelleHint = el("p", { class: "muted mini", style: "display:none" });
  const zeigeHinweis = (txt: string): void => {
    quelleHint.textContent = txt; quelleHint.style.display = "";
  };
  const springZu = (id: string, txt: string): void => {
    const n = document.getElementById(id);
    if (!n) { zeigeHinweis(txt); return; }
    fine.open = true;                                  // Werkzeugkasten aufklappen
    n.scrollIntoView({ behavior: "smooth", block: "center" });
    n.classList.add("hervor");
    setTimeout(() => n.classList.remove("hervor"), 1800);
    zeigeHinweis(txt);
  };
  // A.3: Nach jeder Erzeugung einen Regelschritt in Richtung Ziel. Bewusst nur EIN
  // Schritt je Lauf und mit Totband - eine Regelung, die in einem Zug ans Ziel
  // springt, schwingt und macht den Text unruhig.
  const zielHint = el("p", { class: "muted mini", style: "display:none" });
  const regelschritt = (anteile: Partial<Record<ZielQuelle, number>>): void => {
    const z = loadZiele();
    const offen = (Object.keys(z) as ZielQuelle[]).filter((q) => z[q] !== undefined);
    if (!offen.length) { zielHint.style.display = "none"; return; }
    // Gesperrte Stellschrauben ruehrt die Regelung nicht an - ein Schloss, das
    // eine selbsttaetige Regelung nicht aufhaelt, ist keines.
    const r = regle(anteile, (feld) => locked.has("k-" + feld));
    const teile = offen.map((q) => {
      const ist = Math.round((anteile[q] ?? 0) * 100);
      const marke = r.fest.includes(q) ? " — nicht erreichbar" : "";
      return `${QUELLEN_LABEL[q]} ${ist} % (Ziel ${z[q]} %${marke})`;
    });
    zielHint.style.display = "";
    zielHint.textContent = (r.bewegt ? "Nachgeregelt, wirkt beim nächsten Erzeugen: "
      : r.fest.length ? "Diese Stellschraube trifft das Ziel nicht — nächstmöglicher Wert: "
      : "Ziel erreicht: ") + teile.join(" · ");
    // Reglerstellungen in der Oberfläche nachziehen
    const k = loadKnobs();
    for (const f of ["fuegeteil", "w4max", "abstand", "bogen", "ton"] as (keyof Knobs)[]) {
      const r = document.getElementById("k-" + f) as HTMLSelectElement | null;
      if (r && r.value !== String(k[f])) { r.value = String(k[f]); r.dispatchEvent(new Event("input")); }
    }
  };
  // Schnellwahl an den Chips: Einstellung ändern und sofort neu erzeugen.
  // Nur noch die Ankreuzliste nachziehen: Das Erzeugen besorgt seit dieser
  // Fassung der change-Horcher am Regler selbst. Beides zusammen erzeugte zwei
  // Texte je Klick - man sah den zweiten und hielt den ersten fuer verloren.
  document.addEventListener("dm-schnellwahl", () => { renderPresetChecks(); });
  document.addEventListener("dm-ziel", (e) => { vergissVerlauf((e as CustomEvent).detail?.quelle); renderStruktur(); });
  document.addEventListener("dm-quelle", (e) => {
    const q = (e as CustomEvent).detail as string;
    const rek = structure.value === "rekombination";
    switch (q) {
      case "vorlage":
        springZu("knob-fuegeteil", "„Vorlagen“ sind die Verbindungsstücke. Der Fügeteil-Deckel begrenzt ihren Anteil.");
        break;
      case "kontext":
        springZu("knob-w4max", "Der 4W-Anteil kommt aus Wo/Wann/Wer/Was — Stärke je Feld darüber, Wiederholung über den 4W-Deckel.");
        break;
      case "wortbank":
        springZu("presets", "Die Wortbank ist die Restgröße: alles, was die anderen Quellen nicht liefern. Steuerbar nur über die Preset-Auswahl.");
        break;
      case "ton":
        springZu("f-tone", "Der Ton-Anteil entsteht in der Nachbearbeitung. Die Auswahl bestimmt, welche Sätze eingeschoben werden.");
        break;
      case "dramaturgie":
        zeigeHinweis("Der Erzählbogen wird im Tab Wortbank bearbeitet, unter „Preset bearbeiten und sichern“. Jedes eingebaute Preset bringt einen mit.");
        break;
      case "nachbearbeitung":
        springZu("f-persp", "Nachbearbeitung ist eine Folge, kein Wunsch: Perspektive, Glättung und Verfugung. Man stellt sie nicht ein, man verursacht sie.");
        break;
      case "pools":
        zeigeHinweis(rek
          ? "Lebendige Pools sind im Rekombinationsmodus nicht angeschlossen — der Assembler führt sie nicht als Quelle. Der Regler im Ideen-Tab wirkt nur dort."
          : "Lebendige Pools füllen sich beim Merken und Generieren; im Schablonenweg mischen sie sich unter die Wortbank.");
        break;
      case "markov":
        springZu("f-markov", rek
          ? "Markov speist eigene Bausteine in die Rekombination ein — gefiltert auf Präsens, ohne fremde Figuren, nicht zu lang. Braucht einen gefüllten Korpus."
          : "Markov mischt sich in die Bausteine des Schablonenwegs. Bei leerem Korpus liefert er nichts, gleich wie der Regler steht.");
        break;
      default:
        zeigeHinweis("Für diesen Anteil gibt es keine eigene Stellschraube.");
    }
  });

  // Textstruktur direkt unter dem Text: woraus besteht er, mit welchen Einstellungen?

  // Selbsttest direkt im Studio — greifen alle Features? (Vollansicht im Diagnose-Tab)
  const undoBtn = el("button", { class: "undochip", type: "button", title: "Letzte Änderung rückgängig (Strg+Z)" }, "↩ Rückgängig") as HTMLButtonElement;
  undoBtn.disabled = true;
  // Erste Zeile: nur die Farblegende. Zweite Zeile: die drei Ansichten in der
  // Reihenfolge, in der man sie benutzt, jede mit Schloss - so bleiben sie beim
  // naechsten Start an, statt jedes Mal neu eingeschaltet werden zu muessen.
  const ansicht = (chk: HTMLInputElement, text: string): HTMLElement =>
    el("span", { class: "ansichtchk" }, el("label", { class: "chk" }, chk, " " + text), lockBtn(chk, text));
  // Legendeneintrag der Umwelt zeigt die eingestellte Wirkung an - eine Farbe
  // ohne Bedeutung waere nur ein weiterer Punkt in der Zeile.
  const umweltLeg = el("span", { class: "feeditem", style: "display:none" });
  // Der Wirkungsnachweis: Wie viel hat der Sieger aufgenommen - und haette ohne
  // die Umwelt ein anderer gewonnen? Ohne diese zweite Zahl sieht man nur, dass
  // Zeichen im Text stehen, nicht, ob die Umwelt daran beteiligt war.
  const umweltStatus = el("span", { class: "umweltchip", style: "display:none" });
  const zeigeUmweltEffekt = (e: { wirkung: string; quote: number; quoteOhne: number; gewechselt: boolean } | undefined): void => {
    umweltStatus.innerHTML = "";
    if (!e) { umweltStatus.style.display = "none"; return; }
    umweltStatus.style.display = "";
    umweltStatus.className = "umweltchip" + (e.wirkung === "gift" ? " gift" : "") + (e.gewechselt ? " gewechselt" : "");
    const pct = Math.round(e.quote * 100), pctOhne = Math.round(e.quoteOhne * 100);
    const bar = el("span", { class: "umweltbar" }); bar.append(el("i", { style: `width:${pct}%` }));
    // "gedreht" und "ohne Wirkung" musste erklaert werden - also taugten sie nicht.
    // Die Zeile soll ohne Mouseover verstaendlich sein: Hat die Umwelt entschieden
    // oder nur zugestimmt?
    umweltStatus.title = e.gewechselt
      ? `Unter den zwölf Fassungen hat eine andere gewonnen als ohne die Umwelt: Sie war nach den `
        + `übrigen Maßstäben schlechter, ging mit den Zeichen aber besser um. Ohne die Umwelt hätte `
        + `eine Fassung mit ${pctOhne} % gewonnen.`
      : `Die Umwelt war derselben Meinung wie der Rest der Bewertung — dieselbe Fassung hätte auch `
        + `ohne sie gewonnen. Eine hohe Quote allein beweist nichts: Was das Preset ohnehin dauernd `
        + `sagt, steht auch ohne Umwelt im Text.`;
    umweltStatus.append(el("span", {}, e.wirkung === "nahrung" ? "aufgenommen" : "gemieden"), bar,
      el("span", {}, e.wirkung === "nahrung" ? pct + " %" : (100 - pct) + " %"),
      el("span", { class: "muted" }, e.gewechselt ? "· Umwelt gab den Ausschlag" : "· hätte auch so gewonnen"));
  };
  const umweltLegZeigen = (): void => {
    const u = loadUmwelt();
    umweltLeg.innerHTML = "";
    if (u.wirkung === "aus" || !umweltTeile(u.zeichen).length) { umweltLeg.style.display = "none"; return; }
    umweltLeg.style.display = "";
    umweltLeg.append(el("span", { class: "feeddot " + (u.wirkung === "nahrung" ? "feed-nahrung" : "feed-gift") }),
      u.wirkung === "nahrung" ? "Umwelt (Nahrung)" : "Umwelt (Gift)");
  };
  const feedsRow = el("div", {},
    el("div", { class: "feedsrow" },
      legDot("feed-wb", "Wortbank"), legDot("feed-ton", "Ton"), legDot("feed-4w", "4W-Kontext"),
      legDot("feed-pool", "Lebendige Pools"), legDot("feed-markov", "Markov"),
      legDot("feed-drama", "Erzählbogen"), legDot("feed-korpus", "Korpus"),
      umweltLeg,
      el("span", { class: "muted" }, "· unmarkiert = Vorlagen · alles anklickbar")),
    el("div", { class: "feedsrow ansichtrow" },
      ansicht(feedsChk, "Editieren"), ansicht(struktChk, "Struktur"), ansicht(planChk, "Bauplan"), ansicht(zeitChk, "Quelltext"), undoBtn, umweltStatus, skLeiste));
  umweltLegZeigen();

  interface FMatch { s: number; e: number; cls: string; prio: number; }
  const escFeeds = (t: string): string => t.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));
  const collectFeed = (phrases: string[], cls: string, prio: number, low: string, acc: FMatch[]): void => {
    for (const raw of phrases) {
      const ph = (raw || "").trim(); if (ph.length < 5) continue;
      const pl = ph.toLowerCase(); let from = 0, idx = low.indexOf(pl, from);
      while (idx !== -1) { acc.push({ s: idx, e: idx + pl.length, cls, prio }); from = idx + pl.length; if (acc.length > 4000) return; idx = low.indexOf(pl, from); }
    }
  };
  const renderFeeds = (): void => {
    const plain = out.textContent || "";
    if (!feedsChk.checked) { out.textContent = plain; return; }
    const low = plain.toLowerCase();
    const m: FMatch[] = [];
    if (tone.value !== "neutral") { const td = TONE_DATA[tone.value]; if (td) collectFeed([...td.opener, ...td.flavor], "feed-ton", 3, low, m); }
    collectFeed(w4Varianten({ who: who.value, where: where.value, when: when.value, what: what.value }),
      "feed-4w", 2, low, m);
    try { const b = loadBank() as unknown as Record<string, string[]>; const all: string[] = []; for (const k of Object.keys(b)) if (Array.isArray(b[k])) all.push(...b[k]!); collectFeed(all, "feed-wb", 1, low, m); } catch { /* egal */ }
    try { collectFeed(liveTexts(), "feed-pool", 1, low, m); } catch { /* egal */ }
    try { collectFeed(getMarkovTraceFor(plain), "feed-markov", 2, low, m); } catch { /* egal */ }
    // Erzaehlbogen: eigene Quelle, hoehere Prioritaet als die Wortbank - sonst
    // verschwindet er in ihr, wo Eintraege in beiden stehen.
    // Korpus-Bausteine: die Bauspur weiss, welche gesetzt wurden - genauer als
    // jeder Textabgleich gegen den ganzen Korpus.
    try {
      const kp = (getTraceFor(plain) || []).filter((x) => x.quelle === "korpus").map((x) => x.text);
      if (kp.length) collectFeed(kp, "feed-korpus", 3, low, m);
    } catch { /* egal */ }
    // Bauplan F: Die Umweltzeichen einfaerben - gruen, wenn sie aufgenommen werden
    // sollen, rot, wenn sie gemieden werden sollen. Eigener Sammler, weil
    // collectFeed alles unter fuenf Zeichen verwirft: "Tuer" und "∅" waeren sonst
    // unsichtbar, und gerade die kurzen Zeichen sind der Punkt.
    try {
      const u = loadUmwelt();
      if (u.wirkung !== "aus") {
        const cls = u.wirkung === "nahrung" ? "feed-nahrung" : "feed-gift";
        for (const teil of umweltTeile(u.zeichen)) {
          const pl = teil.toLowerCase(); if (!pl) continue;
          let from = 0, idx = low.indexOf(pl, from);
          while (idx !== -1 && m.length < 4000) { m.push({ s: idx, e: idx + pl.length, cls, prio: 9 }); from = idx + pl.length; idx = low.indexOf(pl, from); }
        }
      }
    } catch { /* egal */ }
    try {
      const dd = loadDramaData();
      if (dd) collectFeed([...dd.einstieg, ...dd.mitte, ...dd.hoehepunkt, ...dd.konflikte,
        ...dd.ausloeser, ...dd.veraenderungen, ...dd.zeitanomalien, ...dd.regeln], "feed-drama", 3, low, m);
    } catch { /* egal */ }
    m.sort((a, b) => a.s - b.s || (b.e - b.s) - (a.e - a.s) || b.prio - a.prio);
    // unmarkierte Lücke: als klick-/editierbaren feed-plain-Span ausgeben (Randweißraum bleibt außen)
    const emitPlain = (seg: string): string => {
      if (!seg) return "";
      if (!seg.trim()) return escFeeds(seg);
      const lead = (seg.match(/^\s*/) || [""])[0];
      const trail = (seg.match(/\s*$/) || [""])[0];
      const core = seg.slice(lead.length, seg.length - trail.length);
      return escFeeds(lead) + `<span class="feed-plain" title="Vorlage — anklicken zum Bearbeiten">` + escFeeds(core) + "</span>" + escFeeds(trail);
    };
    let html = "", i = 0, last = -1;
    // Mouse-over nennt die Textart (gewünscht): jede gefärbte Passage trägt
    // ihre Herkunft als Tooltip — Wortbank, Ton, 4W-Kontext, Lebendige Pools,
    // Markov, Erzählbogen, Korpus, Umwelt. Dieselbe Beschriftung wie die
    // Legende und das Bearbeitungsfenster.
    const FEED_NAMEN: Record<string, string> = { "feed-wb": "Wortbank", "feed-ton": "Ton", "feed-4w": "4W-Kontext", "feed-pool": "Lebendige Pools", "feed-markov": "Markov", "feed-drama": "Erzählbogen", "feed-korpus": "Korpus", "feed-nahrung": "Umwelt (Nahrung)", "feed-gift": "Umwelt (Gift)", "feed-plain": "Vorlage" };
    for (const x of m) { if (x.s < last) continue; html += emitPlain(plain.slice(i, x.s)) + `<span class="${x.cls}" title="${FEED_NAMEN[x.cls] || "Passage"} — anklicken zum Bearbeiten">` + escFeeds(plain.slice(x.s, x.e)) + "</span>"; i = x.e; last = x.e; }
    html += emitPlain(plain.slice(i));
    out.innerHTML = html;
  };
  const refreshFeeds = (): void => { if (feedsChk.checked) renderFeeds(); };
  feedsChk.addEventListener("change", () => { renderFeeds(); skLeiste.style.display = feedsChk.checked ? "" : "none"; spurMalen(); renderZeit(); });
  skLeiste.style.display = feedsChk.checked ? "" : "none";
  spurMalen();

  // ── Passagen-Austausch: farbigen Span anklicken -> Alternativen aus demselben Pool ──
  const feedPop = el("div", { class: "feedpop", style: "display:none" });
  document.body.appendChild(feedPop);
  let popSpan: HTMLElement | null = null;
  const hidePop = (): void => { feedPop.style.display = "none"; popSpan = null; };
  document.addEventListener("click", (e) => { if (feedPop.style.display !== "none" && !feedPop.contains(e.target as Node) && (e.target as HTMLElement) !== popSpan) hidePop(); }, true);
  const persistEdit = (): void => { merkeText(out.textContent || "", true); };

  // ── Undo-Verlauf fürs Editieren (letzte ~12 Textzustände) ──
  const undoStack: string[] = [];
  const updateUndoBtn = (): void => { undoBtn.disabled = undoStack.length === 0; };
  const pushUndo = (): void => { undoStack.push(out.textContent || ""); if (undoStack.length > 12) undoStack.shift(); updateUndoBtn(); };
  const clearUndo = (): void => { undoStack.length = 0; updateUndoBtn(); };
  const doUndo = (): void => { const prev = undoStack.pop(); if (prev === undefined) return; out.textContent = prev; persistEdit(); renderFeeds(); nachTextwechsel(); updateUndoBtn(); };
  undoBtn.addEventListener("click", doUndo);
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key.toLowerCase() !== "z") return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return; // native Undo im Feld
    if (!undoStack.length) return;
    e.preventDefault(); doUndo();
  });

  // Kontext-Nähe: Jaccard über Wortstämme (5-Zeichen-Stämme), offline.
  const FEED_STOP = new Set(["und", "oder", "aber", "denn", "sondern", "sowie", "eine", "einen", "einem", "einer", "eines", "der", "die", "das", "den", "dem", "des", "mit", "von", "für", "auf", "aus", "ist", "sind", "war", "sich", "nicht", "auch", "wie", "als", "was", "wer", "wann", "über", "unter", "durch", "zwischen", "diese", "dieser", "dieses", "sein", "seine", "ihre", "ihrer", "immer", "schon", "noch", "dann", "aber", "wird", "wurde"]);
  const feedStems = (t: string): Set<string> => { const set = new Set<string>(); for (const w of (t.toLowerCase().match(/[a-zäöüß]{4,}/g) || [])) { if (FEED_STOP.has(w)) continue; set.add(w.slice(0, 5)); } return set; };
  const feedJac = (a: Set<string>, b: Set<string>): number => { if (!a.size || !b.size) return 0; let inter = 0; for (const x of a) if (b.has(x)) inter++; return inter / (a.size + b.size - inter); };

  const altsFor = (cls: string, cur: string): string[] => {
    const inText = (out.textContent || "").toLowerCase();
    const norm = (arr: string[]): string[] => [...new Set(arr.map((x) => (x || "").trim()).filter((a) => a.length >= 2 && a.toLowerCase() !== cur.toLowerCase() && !inText.includes(a.toLowerCase())))];
    let pool: string[] = [];
    try {
      if (cls === "feed-wb") { const b = loadBank() as unknown as Record<string, string[]>; let cat: string[] | null = null; for (const k of Object.keys(b)) if (Array.isArray(b[k]) && b[k]!.some((x) => x.toLowerCase() === cur.toLowerCase())) { cat = b[k]!; break; } pool = cat || Object.values(b).flat(); }
      else if (cls === "feed-pool") pool = liveTexts();
      else if (cls === "feed-korpus") { pool = (getTraceFor(out.textContent || "") || []).filter((x) => x.quelle === "korpus").map((x) => x.text); }
      else if (cls === "feed-drama") { const dd = loadDramaData(); pool = dd ? [...dd.einstieg, ...dd.mitte, ...dd.hoehepunkt, ...dd.konflikte, ...dd.ausloeser, ...dd.veraenderungen, ...dd.zeitanomalien, ...dd.regeln] : []; }
      else if (cls === "feed-ton") { const td = TONE_DATA[tone.value]; pool = td ? [...td.opener, ...td.flavor] : []; }
      else if (cls === "feed-4w") pool = [who.value, where.value, when.value, what.value];
      else if (cls === "feed-markov") { const model = buildModelFromCorpus(2); const n = Math.max(6, cur.split(/\s+/).filter(Boolean).length + 2); for (let i = 0; i < 12; i++) { const g = model.generate(n); if (g) pool.push(g); } }
    } catch { /* egal */ }
    const uniq = norm(pool);
    const ctxStems = feedStems((out.textContent || "").split(new RegExp(cur.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")).join(" "));
    const scored = uniq.map((t) => ({ t, sc: feedJac(feedStems(t), ctxStems) }));
    for (let i = scored.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [scored[i], scored[j]] = [scored[j]!, scored[i]!]; } // Zufalls-Tiebreak
    scored.sort((a, b) => b.sc - a.sc);                        // nach Kontextnähe
    const top = scored.slice(0, Math.min(12, scored.length));   // relevanteste behalten
    for (let i = top.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [top[i], top[j]] = [top[j]!, top[i]!]; } // „Neu“ variiert
    return top.slice(0, 6).map((x) => x.t);
  };
  // Steht die Passage am Satzanfang? (Textanfang oder direkt nach Satzzeichen)
  const atSentenceStart = (span: HTMLElement): boolean => {
    try {
      const range = document.createRange();
      range.setStart(out, 0);
      range.setEndBefore(span);
      const before = range.toString().replace(/\s+$/, "");
      if (!before) return true;
      return /[.!?…:][")»“”'\]]?$/.test(before);
    } catch { return false; }
  };
  // Ersten Buchstaben groß (auch hinter öffnendem Anführungszeichen/Klammer)
  const capFirst = (t: string): string => t.replace(/^(\s*["„«»'(\[]*\s*)?(\p{L})/u, (_m, pre: string | undefined, ch: string) => (pre || "") + ch.toLocaleUpperCase("de-DE"));
  const replaceSpan = (span: HTMLElement, txt: string): void => {
    pushUndo();
    const v = atSentenceStart(span) ? capFirst(txt) : txt;
    span.textContent = v; persistEdit(); renderFeeds(); nachTextwechsel(); hidePop();
  };
  const removeSpan = (span: HTMLElement): void => {
    pushUndo();
    span.textContent = "";
    const cleaned = (out.textContent || "").replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?…])/g, "$1").replace(/([.!?…])(?:\s*\1)+/g, "$1").trim();
    out.textContent = cleaned; persistEdit(); renderFeeds(); nachTextwechsel(); hidePop();
  };
  const openPop = (span: HTMLElement): void => {
    popSpan = span;
    const cls = (span.className.match(/feed-[a-z0-9]+/) || ["feed-wb"])[0]!;
    const cur = span.textContent || "";
    const titles: Record<string, string> = { "feed-wb": "Wortbank", "feed-ton": "Ton", "feed-4w": "4W-Kontext", "feed-pool": "Lebendige Pools", "feed-markov": "Markov", "feed-drama": "Erzählbogen", "feed-korpus": "Korpus", "feed-plain": "Text" };
    feedPop.innerHTML = "";
    const closeX = el("button", { class: "feedpop-x", type: "button", title: "Schließen", "aria-label": "Schließen" }, "✕");
    closeX.addEventListener("click", hidePop);
    feedPop.append(closeX);
    feedPop.append(el("div", { class: "muted pophead" }, `„${cur.length > 44 ? cur.slice(0, 44) + "…" : cur}“ · ${titles[cls] || "Passage"}`));
    const del = el("button", { class: "danger" }, "✕ Entfernen"); del.addEventListener("click", () => removeSpan(span));
    if (cls === "feed-plain") {
      // unmarkierter Abschnitt: freie Textbearbeitung (z. B. fehlende Wörter einfügen)
      const ta = el("textarea", { class: "freeedit" }) as HTMLTextAreaElement;
      ta.value = cur;
      const freeBtn = button("Übernehmen");
      freeBtn.addEventListener("click", () => { const v = ta.value.replace(/\s+/g, " ").trim(); if (v) replaceSpan(span, v); else removeSpan(span); });
      feedPop.append(el("div", { class: "muted mini" }, "Text frei bearbeiten — fehlende Wörter einfügen oder umformulieren."), ta, el("div", { class: "row" }, del, freeBtn));
      setTimeout(() => { ta.focus(); const n = ta.value.length; ta.setSelectionRange(n, n); }, 0);
    } else {
      const altwrap = el("div", {});
      const fill = (): void => {
        altwrap.innerHTML = "";
        const alts = altsFor(cls, cur);
        if (!alts.length) altwrap.append(el("div", { class: "muted" }, "Keine Alternativen im Pool."));
        alts.forEach((a) => { const b = el("button", { class: "alt" }, a); b.addEventListener("click", () => replaceSpan(span, a)); altwrap.append(b); });
      };
      fill();
      const reroll = el("button", {}, icon("dice"), " Neu"); reroll.addEventListener("click", fill);
      // Grammatik/Text der Passage direkt anpassen (vorbefüllt) — ohne Neuschreiben/Ersetzen
      const edit = el("textarea", { class: "freeedit" }) as HTMLTextAreaElement; edit.value = cur;
      const editBtn = button("Übernehmen");
      editBtn.addEventListener("click", () => { const v = edit.value.replace(/\s+/g, " ").trim(); if (!v) { removeSpan(span); return; } if (v !== cur) replaceSpan(span, v); else hidePop(); });
      feedPop.append(altwrap, el("div", { class: "row" }, reroll, del), el("div", { class: "muted mini" }, "Oder Grammatik anpassen — Text der Passage direkt bearbeiten:"), edit, el("div", { class: "row" }, editBtn));
    }
    const r = span.getBoundingClientRect();
    feedPop.style.display = "";                    // erst einblenden, damit Maße messbar sind
    const pw = feedPop.offsetWidth || 330;
    const ph = feedPop.offsetHeight || 0;
    const vh = window.innerHeight, vw = window.innerWidth;
    feedPop.style.left = Math.min(vw - pw - 8, Math.max(8, r.left)) + "px";
    let top = r.bottom + 6;                         // bevorzugt unter der Stelle
    if (top + ph > vh - 8) {                        // passt unten nicht: über die Stelle klappen
      const above = r.top - ph - 6;
      top = above >= 8 ? above : Math.max(8, vh - ph - 8); // sonst an den unteren Rand klemmen
    }
    feedPop.style.top = top + "px";
  };
  out.addEventListener("click", (e) => {
    if (!feedsChk.checked) return;
    const t = (e.target as HTMLElement).closest('span[class^="feed-"]') as HTMLElement | null;
    if (!t) return;
    e.preventDefault(); e.stopPropagation(); openPop(t);
  });

  /** Die Reglerstellung als flache Tabelle — genau die Schlüssel, die die
   *  Übergabe `dm_pending_studio` beim nächsten Aufbau wieder einsetzen kann.
   *  Sie wandert mit jedem gemerkten Text in die Schatzkammer: Ohne sie ist
   *  nicht nachvollziehbar, welche Einstellung einen Treffer erzeugt hat. */
  /** Die tatsaechlich aktiven Presets als IDs.
   *
   *  `preset.value` ist NICHT die Antwort: Bei Mehrfachauswahl steht dort
   *  „__multi__", beim Auto-Mix „__automix__". Der Schaltplan bekam genau
   *  diesen Rohwert und zeigte ihn an — waehrend im Studio daneben „Aktiv:
   *  Bergwelt + Formalismus + Griechische Tragoedie" stand. Zwei Anzeigen fuer
   *  dieselbe Sache, und eine davon falsch.
   *
   *  EINE Rechnung fuer alle: Schaltplan und Textindex holen sie hier, statt
   *  sie sich je selbst zusammenzureimen. */
  const aktivePresetIds = (): string[] =>
    preset.value === MULTI_ID ? multiIds.slice()
      : preset.value === AUTOMIX_ID ? Object.keys(lastAutoMixSources())
        : preset.value ? [preset.value] : [];

  const einstellungen = (): Record<string, string> => ({
    tone: tone.value, form: form.value, structure: structure.value, mode: mode.value,
    perspective: persp.value, rhythm: rhythm.value, varLevel: varianz.value,
    markovMode: markov.value, disruptor: disruptor.value, tension: tension.value,
    archetypeA: archA.value, archetypeB: archB.value, instability: instab.value,
    ressort: ressort.value, preset: aktivePresetIds().join("+") || preset.value, lenTarget: lenSlider.value,
    // Die Gattung (4.379.0) — der Schaltplan zeigt sie mit ihren Unterknoten.
    welt: welt.value,
  });

  const genBtn = el("button", { class: "primary" }, icon("play"), " Generieren");
  // „Drucken" und „Zeitungsseite" stehen seit 4.240.0 in der Reiterleiste.
  // Hier standen sie zwischen Erzeugungsknoepfen, obwohl sie nichts erzeugen,
  // sondern etwas Fertiges weiterverarbeiten — und liessen sich nicht
  // ausblenden. Sie holen sich den Text aus „dm_last_text"; damit sie auch die
  // Form kennen, wird die hier mitgeschrieben.
  const merkeForm = (): void => {
    try { localStorage.setItem("dm_last_form", form.value); } catch { /* voll */ }
  };
  form.addEventListener("change", merkeForm);
  merkeForm();
  const varBtn = button("Variante");
  const copyBtn = el("button", {}, icon("copy"), " Kopieren");
  // Speichern (4.368.0): der Text als Datei, mit Kopf — Titel, Form, 4W und
  // Reglerstellung. Kopieren nimmt nur den Text; wer ihn später wiederfindet,
  // weiß sonst nicht mehr, woraus er entstand. Umschalt+Klick: Markdown.
  const saveBtn = el("button", { title: "Als Textdatei speichern — mit Umschalt als Markdown" }, icon("floppy"), " Speichern");
  const diceBtn = el("button", {}, icon("dice"), " Würfeln");
  const rollSel = (s: HTMLSelectElement): void => { if (locked.has(s.id)) return; s.selectedIndex = Math.floor(Math.random() * s.options.length); s.dispatchEvent(new Event("change")); };
  // Gewürfelt wird, was ein SCHLOSS trägt — nicht, was in einer Liste steht.
  //
  // Bis 4.283 stand hier `ROLL_SELECTS`, eine von Hand gepflegte Aufzählung. Die
  // acht Stellschrauben der Rekombination (k-fuegeteil … k-satzlaenge) kamen
  // später dazu und wurden nie eingetragen: Sie bekamen ein Schloss, aber der
  // Würfel fasste sie nie an. Gemessen an der laufenden Oberfläche bewegten sich
  // bei 25 Klicks 16 von 24 Auswahlfeldern — die acht Stellschrauben blieben in
  // JEDEM Lauf stehen, bei „Würfeln" wie bei „Alles würfeln".
  //
  // Dieselbe Familie wie „zwei Türen, ein Schloss" und die veraltete Reglerliste
  // im Wirkungsmesser: Eine abgeschriebene Liste veraltet, sobald jemand etwas
  // hinzufügt. Deshalb wird die Frage umgedreht — nicht „welche Felder gehören
  // in den Würfel?", sondern „welches Feld trägt ein Schloss?". Ein Schloss gibt
  // es nur, damit man etwas VOR dem Würfel schützen kann; wo eines steht, wird
  // also gewürfelt. Neue Regler sind damit automatisch dabei.
  // NACHTRAG 4.289.0: „Länge und Überraschung würfelt sich nicht mit."
  // Der Umbau in 4.284 sagte „gewürfelt wird, was ein Schloss trägt", suchte
  // aber nur nach `select`. Textlänge, Neuheit, Überraschung und die
  // 4W-Gewichtung sind Schieberegler — sie tragen ein Schloss und blieben
  // trotzdem stehen. Dieselbe Lücke, eine Ebene tiefer: nicht die Liste war
  // veraltet, sondern die Frage zu eng gestellt.
  //
  // Häkchen bleiben bewusst draußen. Ihr Schloss bedeutet dort etwas anderes:
  // Die drei Ansichten (Editieren, Struktur, Bauplan) merken sich damit ihren
  // Zustand über den Neustart — es schützt nicht vor dem Würfel, sondern hält
  // eine Anzeige. Ein Würfel, der die Ansicht umschaltet, wäre eine Zumutung.
  const wuerfelbar = (): (HTMLSelectElement | HTMLInputElement)[] =>
    Array.from(wrap.querySelectorAll("select, input[type=range]")).filter((s) => {
      const feld = s.closest(".field") || s.closest(".lenrow") || s.closest(".rankrow");
      // Die Gattung hat ein Schloss, würfelt aber nur in „Alles würfeln" —
      // dort zusammen mit den vier W, die zu ihr passen müssen (4.382.0).
      return !!feld && !!feld.querySelector(".lockbtn") && s !== welt;
    }) as (HTMLSelectElement | HTMLInputElement)[];
  const rollRange = (r: HTMLInputElement): void => {
    if (locked.has(r.id)) return;
    const min = parseFloat(r.min || "0"), max = parseFloat(r.max || "100"), step = parseFloat(r.step || "1") || 1;
    const stufen = Math.floor((max - min) / step) + 1;
    r.value = String(min + Math.floor(Math.random() * stufen) * step);
    r.dispatchEvent(new Event("input"));
    r.dispatchEvent(new Event("change"));
  };
  const rollEins = (c: HTMLSelectElement | HTMLInputElement): void => {
    if (c instanceof HTMLInputElement) rollRange(c); else rollSel(c);
  };
  // Beim Würfeln (4.358.0, gewünscht): bis zu DREI Presets zufällig aktiv.
  // Der Würfel setzte bisher ein einzelnes Preset; jetzt wählt er eins, zwei
  // oder drei (je ein Drittel Wahrscheinlichkeit) aus allen eingebauten und
  // eigenen und stellt die Mehrfachauswahl her — die Mischung, die der
  // Schaltplan als „gemischt"/„weit auseinander" bewertet. Das Preset-Schloss
  // hält wie bisher alles fest.
  const rollPresets = (): void => {
    if (locked.has(preset.id)) return;
    const ids = Object.keys(getAllPresets()).filter((id) => id !== AUTOMIX_ID && id !== MULTI_ID && id !== "__omni__");
    if (ids.length < 2) return;
    const k = Math.min(ids.length, 1 + Math.floor(Math.random() * 3));
    const wahl: string[] = [];
    const rest = [...ids];
    while (wahl.length < k && rest.length) wahl.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]!);
    applySelection(wahl);
  };
  // Bauform des Bogens mitwürfeln (4.358.1, gewünscht, Fassung 2): Die
  // Geschichte der Erzählerbank bleibt, aber ihre Bauform wechselt — derselbe
  // Stoff, jedes Mal anders erzählt. Nur bei fester Geschichte; „aus Preset"
  // und „würfeln je Erzeugung" haben keine Bauform, die man würfeln könnte.
  // Der Eintrag zieht ins Archiv der neuen Bauform um, wie beim Bauform-Chip.
  const rollBauform = (): void => {
    const q = ladeQuelle();
    if (!/^a:/.test(q)) return;
    const e = eintragNachId(q);
    if (!e) return;
    const formen = Object.keys(SCHLAGFOLGEN).filter((k) => k !== (e.folge || "standard"));
    if (!formen.length) return;
    const neu = formen[Math.floor(Math.random() * formen.length)]!;
    const neuId = bauformAendern(q, neu);
    if (neuId) { setzeQuelle(neuId); bogenFuellen(); bauformSync(); }
  };
  const rollAlle = (formSteht = false): void => {
    rolling = true;
    // Bei gewählter Gattung würfelt die Form nur zwischen Prosa und
    // Multi-Shot: Auf Reim, Szene oder Meldung wirkte die Gattung nicht
    // (gemessen, 4.381.0). `formSteht`: „Alles würfeln" hat Form und Gattung
    // schon gemeinsam gezogen (4.392.0) — dann fasst dieser Wurf sie nicht an.
    const gattungHaelt = istGattung();
    wuerfelbar().filter((c) => c !== preset && !((gattungHaelt || formSteht) && c === form)).forEach(rollEins);
    if (gattungHaelt && !formSteht && !locked.has(form.id)) {
      const wahl = Array.from(form.options).map((o) => o.value).filter(gattungsForm);
      const neu = wahl[Math.floor(Math.random() * wahl.length)] || "prose";
      if (neu !== form.value) { form.value = neu; form.dispatchEvent(new Event("change")); }
    }
    rollPresets();
    rollBauform();
    rolling = false;
  };
  diceBtn.addEventListener("click", () => { rollAlle(); renderPresetChecks(); generate(); });
  const keepLbl = el("span", {}, "Merken");
  // ── Der Faden: Fortsetzungen (4.362.0) ────────────────────────────────────
  // „Fortsetzung" nimmt den Text im Fenster als vorige Folge: zieht den Faden
  // (Figur, ein Ding, die offene Frage, der letzte Satz), legt die Folge in
  // die Schatzkammer, würfelt Ort, Zeit, Ton und Preset NEU, setzt Wer und
  // Was aus dem Faden, wählt die Bauform nach dem Schlag der Folge (Serien-
  // Bogen über fünf Folgen) und erzeugt. Über dem Text: „Folge 3 · Wende" und
  // eine „Bisher"-Zeile. Das Ding kommt in die Folge, wenn der Text es nicht
  // von selbst trägt. „Faden lösen" beendet die Serie.
  const fadenBtn = el("button", { title: "Fortsetzung: Diesen Text als vorige Folge nehmen — Figur, ein Ding und die offene Frage wandern mit; Ort, Zeit, Ton und Preset werden neu gewürfelt." }, icon("arrowRight"), " Fortsetzung") as HTMLButtonElement;
  const fadenLoesen = el("button", { class: "danger", style: "display:none", title: "Die Serie beenden: die letzte Folge mit ihrer Nummer in die Schatzkammer legen (falls sie noch nicht dort liegt) und den Faden lösen — der nächste Text beginnt ohne Faden." }, "Serie beenden") as HTMLButtonElement;
  const bisherEl = el("div", { class: "muted bisher", style: "display:none" });
  const fadenZeile = el("div", { class: "muted mini fadenzeile", style: "display:none" });
  const serienTafel = el("div", { class: "muted mini serientafel" });
  const sdChk = el("input", { type: "checkbox", id: "serien-dramaturgie", title: "Serien-Dramaturgie: Die Fortsetzung setzt je Folge die Spannungskurve, die Ziellänge und die Satzlänge nach dem Schlag der Serie — der Höhepunkt zieht sich zusammen, der Schluss wird ruhig. Aus: alles bleibt, wie es steht." }) as HTMLInputElement;
  sdChk.checked = serienDramaturgieAn();
  sdChk.addEventListener("change", () => setzeSerienDramaturgie(sdChk.checked));
  const sdLbl = el("label", { class: "chk mini", style: "display:none" }, sdChk, " Serien-Dramaturgie");
  let letzteFadenstaerke: ReturnType<typeof fadenstaerke> | null = null;
  const fadenStand = (): void => {
    const f = ladeFaden();
    fadenLoesen.style.display = f ? "" : "none";
    sdLbl.style.display = f ? "" : "none";
    fadenBtn.textContent = f ? ` Folge ${f.folge} erzeugen` : " Fortsetzung";
    fadenBtn.prepend(icon("arrowRight"));
  };
  fadenLoesen.addEventListener("click", () => {
    // Serie beenden (4.364.1, gewünscht): Die letzte Folge liegt nur im
    // Fenster — sie wird mit ihrer Nummer abgelegt, wenn sie noch fehlt; dann
    // löst sich der Faden.
    const f = ladeFaden();
    const text = out.textContent || "";
    if (f && fadenKopf && text.trim() && !loadTreasury().some((t) => t.t.trim() === text.trim())) {
      addToTreasury(text, { who: who.value, where: where.value, when: when.value, what: what.value, form: form.value, set: { ...einstellungen(), serie: f.serie, folge: String(f.folge), ...(letzteFadenstaerke ? { faden: fadenBeschreibung(letzteFadenstaerke) } : {}) } });
    }
    if (f?.kurveVorher) { kurve = { an: f.kurveVorher.an, werte: [...f.kurveVorher.werte] }; speichereKurve(kurve); skChk.checked = kurve.an; spurMalen(); }
    if (f?.laengeBasis) { lenSlider.value = String(f.laengeBasis); lenVal.textContent = String(f.laengeBasis); }
    serienTafel.textContent = "";
    speichereFaden(null); fadenKopf = ""; folgeBauform = null; bisherEl.style.display = "none"; fadenZeile.style.display = "none"; letzteFadenstaerke = null; fadenStand(); renderTitel();
  });
  fadenBtn.addEventListener("click", () => {
    const text = out.textContent || "";
    if (!text.trim()) return;
    const bisher = ladeFaden();
    const f = fadenAus(text, who.value.trim() || "Jemand", bisher ? bisher.serie : (aktuellerTitel() || ""), bisher);
    // Die vorige Folge in die Schatzkammer — die Kette der Serie.
    addToTreasury(text, { who: who.value, where: where.value, when: when.value, what: what.value, form: form.value, set: { ...einstellungen(), serie: f.serie, folge: String(f.folge - 1), ...(letzteFadenstaerke ? { faden: fadenBeschreibung(letzteFadenstaerke) } : {}) } });
    speichereFaden(f);
    // Würfeln — aber Wer bleibt: die Figur ist der Faden.
    rolling = true;
    wuerfelbar().filter((c) => c !== preset).forEach(rollEins);
    rollPresets();
    rolling = false;
    who.value = f.figur;
    what.value = f.frage;
    if (form.value !== "prose") form.value = "prose";
    structure.value = "dramaturgie";
    for (const el2 of [who, what, form, structure]) el2.dispatchEvent(new Event("change"));
    // Die Bauform der Folge: Schlag der Serie → Bauform des Bogens.
    const schlag = schlagDerFolge(f.folge, f.laenge);
    // Die Bauform der Folge: generate() stellt die Weiche zuerst auf den
    // Regler zurück — darum wird die Folge-Bauform als Merker gesetzt, den
    // generate() nach der Weiche anwendet (folgeBauform).
    folgeBauform = SCHLAGFOLGEN[BAUFORM_JE_SCHLAG[schlag]]!.folge;
    fadenKopf = `Folge ${f.folge} · ${SCHLAG_NAME[schlag]}`;
    // Serien-Dramaturgie (4.366.0): Spannungskurve, Ziellänge und Satzlänge
    // folgen dem Schlag der Folge — Folge 1 setzt das Maß, der Höhepunkt zieht
    // sich zusammen, der Schluss wird ruhig. Abschaltbar; die Kurve von vor der
    // Serie wird gemerkt und bei "Serie beenden" zurückgestellt.
    serienTafel.textContent = "";
    if (serienDramaturgieAn()) {
      const e2 = SERIEN_DRAMATURGIE[schlag];
      if (!f.laengeBasis) f.laengeBasis = parseInt(lenSlider.value, 10) || 110;
      if (!f.kurveVorher) f.kurveVorher = { an: ladeKurve().an, werte: [...ladeKurve().werte] };
      speichereFaden(f);
      const vorlage = KURVEN_VORLAGEN[e2.kurve];
      if (vorlage) { kurve = { an: true, werte: [...vorlage.werte] }; speichereKurve(kurve); skChk.checked = true; }
      const neueLaenge = Math.max(40, Math.min(400, Math.round(f.laengeBasis * e2.laengeFaktor / 5) * 5));
      lenSlider.value = String(neueLaenge); lenVal.textContent = String(neueLaenge);
      knobs.satzlaenge = e2.satzlaenge; saveKnobs(knobs);
      const kSel = wrap.querySelector("#k-satzlaenge") as HTMLSelectElement | null; if (kSel) kSel.value = String(e2.satzlaenge);
      serienTafel.textContent = serienBeschreibung(schlag, f.laengeBasis, vorlage?.name || e2.kurve) + ` · Ding: ${dingStufe(f.ding, schlag)}` + (f.kernbild && (schlag === "hoehepunkt" || schlag === "schluss") ? ` · Serien-Echo: „${f.kernbild.slice(0, 40)}${f.kernbild.length > 40 ? "…" : ""}“` : "");
    }
    renderPresetChecks();
    // Kettenauslese (4.363.0): drei Kandidaten für die Folge, jeder mit
    // Fadenstärke (Ding, Figur, Frage, Echo über die Naht) und Neuheit; der
    // beste wird genommen. Zusammenhang zählt nur bis zu einer Schwelle —
    // der Faden soll dünn bleiben.
    const stamm = (f.ding.match(/[A-ZÄÖÜ][a-zäöüß]{3,}/) || [""])[0]!.toLowerCase().slice(0, 5);
    // Das Ding in seiner Stufe (4.367.0): Folge für Folge verwandelt es sich —
    // „ein Schlüssel" → „ein Schlüssel, den niemand nimmt" → „ein verbogener
    // Schlüssel" → „…, der zu nichts mehr passt" → „ein Schlüssel im Fluss".
    const dingJetzt = serienDramaturgieAn() ? dingStufe(f.ding, schlag) : f.ding;
    const legeDing = (t: string): { text: string; hingelegt: boolean } => {
      if (!stamm || t.toLowerCase().includes(stamm)) return { text: t, hingelegt: false };
      const s = t.split(/(?<=[.!?…])\s+/);
      const at = Math.max(1, Math.floor(s.length / 3));
      s.splice(at, 0, dingSatz(dingJetzt));
      return { text: s.join(" "), hingelegt: true };
    };
    // Das Serien-Echo (4.367.0): Im Höhepunkt kehrt das Kernbild aus Folge 1
    // gesteigert wieder, im Schluss wörtlich vor dem letzten Satz.
    const echoVorrat = (() => { const b = loadBank() as unknown as Record<string, string[]>; return [...(b.motifs || []), ...(b.hooks || []), ...(b.turns || [])]; })();
    const legeEcho = (t: string): string => (serienDramaturgieAn() && f.kernbild ? serienEcho(t, f.kernbild, schlag, echoVorrat).text : t);
    let bester: { text: string; st: ReturnType<typeof fadenstaerke> } | null = null;
    for (let k = 0; k < 3; k++) {
      generate();
      const roh = out.textContent || "";
      if (!roh.trim()) continue;
      const { text: mitDing0, hingelegt } = legeDing(roh);
      const mitDing = legeEcho(mitDing0);
      const st = fadenstaerke(text, mitDing, f, hingelegt);
      if (!bester || st.wert > bester.st.wert) bester = { text: mitDing, st };
    }
    if (bester) {
      out.textContent = bester.text;
      persistEdit();
      letzteFadenstaerke = bester.st;
    }
    bisherEl.textContent = `Bisher: ${f.letzterSatz}`;
    bisherEl.style.display = f.letzterSatz ? "" : "none";
    fadenZeile.textContent = letzteFadenstaerke ? fadenBeschreibung(letzteFadenstaerke) : "";
    fadenZeile.style.display = letzteFadenstaerke ? "" : "none";
    fadenStand(); renderTitel(); nachTextwechsel();
  });
  fadenStand();

  const keepBtn = el("button", {}, icon("star"), " ", keepLbl);
  keepBtn.addEventListener("click", () => {
    // Gefragt: Muss ich die Fortsetzungen merken? Die vorigen Folgen legt
    // "Fortsetzung" von selbst ab — die LETZTE nicht. "Behalten" traegt sie
    // jetzt mit Serie, Nummer und Fadenstaerke ein, wenn ein Faden aktiv ist.
    const f = ladeFaden();
    // f.folge ist die Nummer der Folge, die JETZT im Fenster steht (die
    // Fortsetzung hat sie gerade erzeugt) — gemeldet: "Behalten" legte Folge 4
    // als Folge 3 ab.
    const serienSet = f && fadenKopf ? { serie: f.serie, folge: String(f.folge), ...(letzteFadenstaerke ? { faden: fadenBeschreibung(letzteFadenstaerke) } : {}) } : {};
    const n = addToTreasury(out.textContent || "", { who: who.value, where: where.value, when: when.value, what: what.value, form: form.value, set: { ...einstellungen(), ...serienSet } });
    // Erst HIER weiss man, dass der Text behalten wird. Der Index traegt es
    // nach; ohne diesen Schritt saehe jeder Eintrag gleich aus und die
    // Auswertung koennte nichts unterscheiden.
    try {
      const idx = ladeIndex();
      if (markiereBehalten(idx, indexSchluessel(out.textContent || ""))) sichereIndex(idx);
    } catch { /* egal */ }
    try { trageUrteilEin(out.textContent || "", { ...einstellungen(), ...serienSet }, 1); zeigeNeigung(); } catch { /* egal */ }
    keepLbl.textContent = n < 0 ? "— schon drin" : `Gemerkt (${n})`;
    setTimeout(() => (keepLbl.textContent = "Merken"), 1400);
  });
  // Verwerfen (4.370.0): der zweite Pol. Bisher war Merken das einzige Urteil,
  // und jeder erzeugte Text fuetterte die Pools ohnehin mit Gewicht 1 — auch
  // der weggeworfene. Hier wird das zurueckgenommen UND als Nein gezaehlt:
  // fuer die Wendungen des Textes und fuer die Reglerstellung, unter der er
  // entstand. Danach laeuft gleich ein neuer Durchgang, denn wer verwirft,
  // will den naechsten Text sehen und nicht erst wieder auf „Generieren" zielen.
  const verwerfLbl = el("span", {}, "Verwerfen");
  const verwerfBtn = el("button", { title: "Zaehlt als Nein — schwaecht die Wendungen dieses Textes und diese Reglerstellung, dann neu erzeugen" }, icon("x"), " ", verwerfLbl);
  verwerfBtn.addEventListener("click", () => {
    const t = out.textContent || "";
    if (!t.trim()) return;
    try { trageUrteilEin(t, einstellungen(), -1); } catch { /* egal */ }
    try { schwaecheLivePools(t, LIVE_W.gen); } catch { /* egal */ }
    zeigeNeigung();
    verwerfLbl.textContent = "Verworfen";
    setTimeout(() => (verwerfLbl.textContent = "Verwerfen"), 1400);
    genBtn.click();
  });

  // Was die Maschine aus den Urteilen gelernt hat — sichtbar, nicht heimlich.
  const neigungText = el("span", {});
  const neigungBtn = el("button", { class: "mini", title: "Setzt Ton, Struktur, Modus, Perspektive und Rhythmus auf die bestbewertete Stellung" }, "übernehmen");
  const neigungZeile = el("p", { class: "muted mini", style: "display:none" }, neigungText, " ", neigungBtn);
  const NEIG_SELECTS: Record<string, HTMLSelectElement> = {
    tone, structure, mode, perspective: persp, rhythm,
  };
  const zeigeNeigung = (): void => {
    let n: ReturnType<typeof neigung> = [], ab: ReturnType<typeof abneigung> = [], stand = { gefallen: 0, verworfen: 0 };
    try { const g = ladeGeschmack(); stand = g; n = neigung(g); ab = abneigung(g); } catch { /* egal */ }
    if (!n.length && !ab.length) { neigungZeile.style.display = "none"; return; }
    const nenne = (x: { regler: string; wert: string; punkte: number }): string => `${REGLER_NAME[x.regler] || x.regler}: ${x.wert} (${x.punkte > 0 ? "+" : ""}${x.punkte.toFixed(2)})`;
    const teile = [`Neigung aus ${stand.gefallen}× Merken und ${stand.verworfen}× Verwerfen — ` + (n.slice(0, 4).map(nenne).join(" · ") || "noch nichts Belegtes")];
    if (ab.length) teile.push("gegen: " + ab.slice(0, 3).map(nenne).join(" · "));
    neigungText.textContent = teile.join(" | ");
    neigungZeile.style.display = "";
    neigungBtn.style.display = n.some((x) => NEIG_SELECTS[x.regler]) ? "" : "none";
  };
  neigungBtn.addEventListener("click", () => {
    let gesetzt = 0;
    for (const x of neigung()) {
      const sel = NEIG_SELECTS[x.regler];
      if (!sel) continue;
      // Nur Werte, die es in dieser Liste wirklich gibt — Presets und alte
      // Staende koennen Stellungen enthalten, die es nicht mehr gibt.
      if (!Array.from(sel.options).some((o) => o.value === x.wert)) continue;
      sel.value = x.wert; gesetzt++;
    }
    neigungBtn.textContent = gesetzt ? `${gesetzt} übernommen` : "nichts Passendes";
    setTimeout(() => (neigungBtn.textContent = "übernehmen"), 1400);
  });

  const vaultLbl = el("span", {}, "Tresor");
  const vaultBtn = el("button", {}, icon("lock"), " ", vaultLbl);
  vaultBtn.addEventListener("click", () => {
    const n = addToTreasurySecret(out.textContent || "", { who: who.value, where: where.value, when: when.value, what: what.value, form: form.value, set: einstellungen() });
    vaultLbl.textContent = n < 0 ? "— schon drin" : `Im Tresor (${n})`;
    setTimeout(() => (vaultLbl.textContent = "Tresor"), 1400);
  });
  const readBtn = el("button", {}, icon("book"), " Lesen");
  const speakLbl = el("span", {}, "Vorlesen");
  const speakBtn = el("button", {}, icon("volume"), " ", speakLbl);
  const bestChk = el("input", { type: "checkbox", id: "f-best" }) as HTMLInputElement;
  bestChk.checked = true;
  const bestLbl = el("label", { class: "chk", title: "Erzeugt bei jedem Klick 12 Kandidaten und zeigt den bestbewerteten (Längentreue, Wortvielfalt, Rhythmus, wenig Wiederholung, Grammatik, Abstand zur Schatzkammer)." }, bestChk, " Bestenauslese");
  wrap.append(el("div", { class: "btnrow" }, genBtn, varBtn, diceBtn, copyBtn, saveBtn, verwerfBtn, keepBtn, fadenBtn, fadenLoesen, sdLbl, vaultBtn, readBtn, speakBtn, lenRow, bestLbl, titelLbl), titelEl, bisherEl, fadenZeile, serienTafel, outWrap, neigungZeile, vorratHint, feedsRow, planBox, struktBox, kling);
  zeigeNeigung();   // beim Aufbau: was aus frueheren Sitzungen schon bekannt ist

  // ── Test & Ranking ──
  let lastRanking: Ranking | null = null;
  const rankStatus = el("span", { class: "muted", id: "f-rankstatus" }, "");
  const applyPlace = (place: number): void => {
    if (!lastRanking || !lastRanking.all.length) { rankStatus.textContent = "Erst Ranking ausführen."; return; }
    const item = lastRanking.all[Math.max(0, Math.min(lastRanking.all.length - 1, place - 1))];
    if (!item) return;
    out.textContent = item.txt;
    nachTextwechsel();
    merkeText(item.txt, false);
    renderKling(readInput().form, item.txt);
    refreshFeeds();
    const nov = item.novelty !== undefined ? ` · Neuheit ${Math.round(item.novelty * 100)}%` : "";
    const surp = item.surprise !== undefined ? ` · Überraschung ${Math.round(item.surprise * 100)}%` : "";
    const con = item.constraintsOk === false ? " · ⚠ Einbauwörter unvollständig" : "";
    const gr = item.grammar ? ` · ⚠ ${item.grammar} Grammatik` : "";
    const extra = item.aiScore !== undefined ? `KI ${item.aiScore}/100${item.grund ? " – " + item.grund : ""}` : `Score ${item.score.toFixed(1)}${nov}${surp}${gr}${con}`;
    rankStatus.textContent = `Platz ${place}: ${extra}`;
  };
  const novSlider = el("input", { id: "f-novelty", type: "range", min: "0", max: "100", step: "5", value: "30", class: "rankviz" }) as HTMLInputElement;
  const novVal = el("span", { class: "muted" }, "30 %");
  const updNovVal = (): void => { novVal.textContent = novSlider.value + " %"; };
  novSlider.addEventListener("input", updNovVal);
  const noveltyW = (): number => (parseInt(novSlider.value, 10) || 0) / 100;

  const surpSlider = el("input", { id: "f-surprise", type: "range", min: "0", max: "100", step: "5", value: "0", class: "rankviz" }) as HTMLInputElement;
  const surpVal = el("span", { class: "muted" }, "aus");
  const updSurpVal = (): void => { const v = parseInt(surpSlider.value, 10) || 0; surpVal.textContent = v === 0 ? "aus" : "Ziel " + v + " %"; };
  surpSlider.addEventListener("input", updSurpVal);
  const mustIn = el("input", { placeholder: "Einbauwörter, mit Komma getrennt" }) as HTMLInputElement;
  const avoidChk = el("input", { type: "checkbox" }) as HTMLInputElement;
  const gramChk = el("input", { type: "checkbox" }) as HTMLInputElement;
  const rankOpts = (): import("../generation/scoring").RankOptions => {
    const sv = (parseInt(surpSlider.value, 10) || 0) / 100;
    return {
      noveltyWeight: noveltyW(),
      surpriseWeight: sv > 0 ? 0.6 : 0,
      surpriseTarget: sv > 0 ? sv : 0.5,
      mustWords: mustIn.value.split(/[,;]/).map((w) => w.trim()).filter(Boolean),
      avoidFrequent: avoidChk.checked,
      grammarFilter: gramChk.checked,
      castDiscipline: parseFloat(cast.value) || 0,
      perspective: persp.value,
      expectedCast: who.value.split(/[,;]/).map((x) => x.trim()).filter(Boolean),
    };
  };

  const probeBtn = button("Probe (50)");
  probeBtn.addEventListener("click", () => {
    rankStatus.textContent = "Probe läuft…";
    setTimeout(() => { const r = runProbe(loadBank(), readInput(), buildModelFromCorpus(), 50);
      rankStatus.textContent = `Probe: ${r.total} Texte · ${r.flaggedCount} auffällig · ${r.grammarCount} Grammatik · ${r.duplicates} doppelt`; }, 10);
  });
  const rankBtn = button("Ranking (50)");
  const rangeSlider = el("input", { id: "f-rang", type: "range", min: "1", max: "50", value: "1", class: "rankviz" }) as HTMLInputElement;
  const rangeVal = el("span", { class: "muted" }, "1");
  rangeSlider.addEventListener("input", () => { rangeVal.textContent = "#" + rangeSlider.value; applyPlace(parseInt(rangeSlider.value, 10)); });
  rankBtn.addEventListener("click", () => {
    rankStatus.textContent = "Ranking läuft…";
    setTimeout(() => { lastRanking = runRanking(loadBank(), readInput(), buildModelFromCorpus(), 50, 10, rankOpts());
      rangeSlider.max = String(lastRanking.all.length); rangeSlider.value = "1"; rangeVal.textContent = "#1"; applyPlace(1); }, 10);
  });
  const goldBtn = button("🥇 #1"); goldBtn.addEventListener("click", () => applyPlace(1));
  const silverBtn = button("🥈 #2"); silverBtn.addEventListener("click", () => applyPlace(2));
  const bronzeBtn = button("🥉 #3"); bronzeBtn.addEventListener("click", () => applyPlace(3));
  // Regler mit Schloss (hält den Wert beim Würfeln und über den Neustart)
  const sliderField = (label: string, sl: HTMLInputElement, val: HTMLElement, hint: string): HTMLElement =>
    el("div", { class: "field rankrow" },
      el("span", { class: "field-label lockrow" }, el("span", {}, label), lockBtn(sl, label)),
      el("div", { class: "rankslide" }, sl, val),
      el("span", { class: "muted mini" }, hint));

  /** Ein ✕ oben rechts, das die Klappe zumacht.
   *
   *  Die Kopfzeile eines `details` klappt zu, wenn man sie anklickt — aber sie
   *  ist breit, und wer im offenen Feld arbeitet, sucht den Weg heraus dort,
   *  wo er in jedem Fenster steht: rechts oben. */
  const schliesser = (d: HTMLElement): HTMLElement => {
    const x = el("button", { class: "fine-x", type: "button", title: "Zuklappen", "aria-label": "Zuklappen" }, "✕");
    x.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      (d as HTMLDetailsElement).open = false;
    });
    return x;
  };

  const rankDetails = el("details", { class: "fine" });
  rankDetails.append(schliesser(rankDetails), el("summary", {}, icon("flask"), " Test & Ranking"),
    // 1 Erzeugen & bewerten
    el("div", { class: "ranksec" },
      el("div", { class: "ranksec-h" }, "1 · Erzeugen und bewerten"),
      el("div", { class: "btnrow" }, probeBtn, rankBtn),
      rankStatus),
    // 2 Bewertungsmaßstab
    el("div", { class: "ranksec" },
      el("div", { class: "ranksec-h" }, "2 · Bewertungsmaßstab"),
      el("div", { class: "rankgrid" },
        sliderField("Neuheit", novSlider, novVal, "Abstand zur Schatzkammer belohnen"),
        sliderField("Überraschung", surpSlider, surpVal, "Zielwert der Unwahrscheinlichkeit im eigenen Korpus — braucht einen Korpus; 0 % = aus")),
      el("label", { class: "field" }, el("span", { class: "field-label" }, "Einbauwörter"), mustIn),
      el("div", { class: "chkrow" },
        el("label", { class: "chk" }, avoidChk, " Häufigste Korpus-Wörter meiden"),
        el("label", { class: "chk" }, gramChk, " Grammatik-Filter (auffällige Varianten abwerten)"))),
    // 3 Ergebnis wählen
    el("div", { class: "ranksec" },
      el("div", { class: "ranksec-h" }, "3 · Ergebnis wählen"),
      el("div", { class: "btnrow" }, goldBtn, silverBtn, bronzeBtn),
      el("div", { class: "field rankrow" },
        el("span", { class: "field-label" }, "Rang durchblättern"),
        el("div", { class: "rankslide" }, rangeSlider, rangeVal))));
  wrap.append(rankDetails);

  const fine = el("details", { class: "fine" });
  fine.append(schliesser(fine), el("summary", {}, icon("tool"), " Werkzeugkasten"));

  // ── Stellschrauben der Rekombination (A.2) ─────────────────────────────
  // Drei Zahlen standen fest im Code und wirkten wie Regler, ohne welche zu sein.
  // Die Spannen sind bewusst eng: Ein Fuegeteil-Deckel von 60 % ergibt Leerlauf.
  const knobs: Knobs = loadKnobs();
  const knobSel: Partial<Record<keyof Knobs, HTMLSelectElement>> = {};
  const knobRow = (feld: keyof Knobs, label: string, hinweis: string, einheit: string): HTMLElement => {
    const sp = KNOB_SPANNE[feld];
    // Auswahlfeld statt Schieberegler: Die Spannen sind klein und die Werte
    // benannt - auf dem Handy trifft man einen Eintrag leichter als eine Position,
    // und es sieht aus wie die uebrigen Werkzeuge daneben.
    const sel = el("select", { id: "k-" + feld }) as HTMLSelectElement;
    knobSel[feld] = sel;
    for (let v = sp.min; v <= sp.max; v += sp.step) {
      const txt = v + einheit + (v === KNOB_VORGABE[feld] ? "  (Vorgabe)" : "") + (v === 0 ? "  — aus" : "");
      sel.append(el("option", { value: String(v) }, txt));
    }
    sel.value = String(knobs[feld]);
    const merke = (): void => {
      knobs[feld] = parseInt(sel.value, 10);
      sel.classList.toggle("abweichend", knobs[feld] !== KNOB_VORGABE[feld]);
    };
    sel.addEventListener("input", merke);
    // `rolling` beachten: Ohne diese Bedingung erzeugte ein Würfelwurf acht
    // zusätzliche Texte — einen je Stellschraube —, bevor der eigentliche kam.
    sel.addEventListener("change", () => { merke(); saveKnobs(knobs); if (!rolling) generate(); });
    merke();
    // Erklaerung als Mouseover statt als Fliesstext: Sechs Beschreibungen
    // untereinander kosteten mehr Hoehe als die Regler selbst.
    sel.title = hinweis;
    // Auch die Stellschrauben bekommen ein Schloss. Ohne es verstellte die
    // Zielregelung sie nach jeder Erzeugung, und nichts konnte das aufhalten.
    return el("div", { class: "field", id: "knob-" + feld, title: hinweis },
      el("span", { class: "field-label hilfe lockrow" }, el("span", {}, label), lockBtn(sel, label)), sel);
  };
  const knobBox = el("div", { class: "grid3", id: "knobs" },
    knobRow("fuegeteil", "Fügeteil-Deckel", "Höchstanteil der Verbindungsstücke — steuert den Balken „Vorlagen“", " %"),
    knobRow("w4max", "4W-Deckel", "wie oft Ort und Zeit im Text vorkommen dürfen", "×"),
    knobRow("abstand", "Nachlege-Abstand", "wie weit ein Baustein zurückliegen muss, bevor er wiederkehrt", ""),
    knobRow("bogen", "Erzählbogen", "Gewicht der Bogen-Atome; 0 schaltet die Quelle ab", " %"),
    knobRow("ton", "Ton-Einschübe", "wie viele Ton-Sätze die Nachbearbeitung einstreut", " %"),
    knobRow("korpus", "Korpus-Bausteine", "aus dem eigenen Korpus, gefiltert auf Präsens und eigene Figuren; 0 = aus", ""),
    knobRow("phrase", "Phrasensperre", "ab wie vielen gleichen Wörtern in Folge ein Baustein abgelehnt wird; 0 = aus. Streng heißt weniger Wiederholung, aber auch kürzere Texte", " Wörter"),
    knobRow("satzlaenge", "Satzlänge", "Obergrenze, kein Mittelwert: Nachbarsätze werden zusammengezogen, solange das Ergebnis darunter bleibt. 0 = aus. Bei 9 verschwinden vor allem die Stummelsätze, lange entstehen erst ab 12; bei 15 liegt der Schnitt bei rund 9 Wörtern", " Wörter"),
    knobRow("atomgroesse", "Atomgröße", "Längere Bausteine werden vor dem Zusammenbau zerlegt — an Gedankenstrich, Semikolon, zwischen zwei Hauptsätzen, oder der nachgestellte Nebensatz fällt. Was sich nicht zerlegen lässt, bleibt ganz und wird seltener gezogen. Die eingebauten Presets liegen bei 7 Wörtern im Schnitt; Presets aus Text, Sammler und Erzählerbank bringen bis 22. 0 = aus", " Wörter"));
  const knobReset = button("Vorgaben wiederherstellen");
  knobReset.addEventListener("click", () => {
    Object.assign(knobs, KNOB_VORGABE); saveKnobs(knobs);
    for (const f of ["fuegeteil", "w4max", "abstand"] as (keyof Knobs)[]) {
      const r = document.getElementById("k-" + f) as HTMLSelectElement | null;
      if (r) { r.value = String(KNOB_VORGABE[f]); r.dispatchEvent(new Event("input")); }
    }
    generate();
  });
  fine.append(el("p", { class: "muted mini" },
    "Stellschrauben der Rekombination. Sie wirken auf die Balken der Textstruktur — ein Klick auf einen Balken führt hierher."),
    knobBox, el("div", { class: "btnrow" }, knobReset));
  // Rekombination baut aus typisierten Atomen und kann nur Fliesstext erzeugen.
  // Bei Vers- und Dialogformen greift sie nicht - das muss die Oberflaeche sagen,
  // statt stillschweigend den Schablonenweg zu nehmen.
  const rekHint = el("p", { class: "muted mini", style: "display:none" });
  const updRekHint = (): void => {
    const passt = form.value === "prose" || form.value === "poem";
    if (structure.value === "rekombination" && !passt) {
      rekHint.style.display = "";
      rekHint.textContent = `Hinweis: „Rekombination“ wirkt nur bei Prosa und Prosagedicht. `
        + `Bei „${form.options[form.selectedIndex]?.text || form.value}“ baut die Maschine über die Schablonen — die Struktur bleibt hier ohne Wirkung.`;
      return;
    }
    // Dieselbe stumme Wirkungslosigkeit: „Dramaturgie“ verlangt einen
    // Dramaturgie-Block. Der Satz „den KEINES der eingebauten Presets mitbringt“
    // stand hier bis 4.287 und war überholt — seit die Bögen in
    // `presets.drama.data.ts` liegen, tragen alle 51 eingebauten einen, und die
    // Preset-Auswahl legt ihn beim Umschalten ab. Die Prüfung bleibt trotzdem
    // richtig: Eigene Presets ohne 2.0-Block haben weiterhin keinen, und bei
    // jeder Form außer Prosa fällt der Bauweg ebenfalls zurück.
    // Seit der Erzählerbank zählt auch deren Wahl: Ein fester Platz oder
    // „würfeln" bringt einen Bogen mit, selbst wenn das Preset keinen hat.
    const erzaehlerBogenDa = ladeQuelle() !== "preset" && archivEintraege().some(platzBrauchbar);
    // „Rekombination mit Bogen" (4.337.0) braucht dieselbe Quelle wie die
    // Dramaturgie; ohne Bogen fällt sie still auf die lineare Phasenfolge.
    const brauchtBogen = structure.value === "dramaturgie" || structure.value === "bogen";
    const name = structure.value === "bogen" ? "Rekombination mit Bogen" : "Dramaturgie";
    if (brauchtBogen && !(form.value === "prose" && (hasDramaData() || erzaehlerBogenDa))) {
      rekHint.style.display = "";
      rekHint.textContent = form.value !== "prose"
        ? `Hinweis: „${name}“ wirkt nur bei Prosa — bei „${form.options[form.selectedIndex]?.text || form.value}“ bleibt die Struktur ohne Wirkung.`
        : `Hinweis: „${name}“ braucht einen Erzählbogen. Das aktive Preset hat keinen — `
          + (structure.value === "bogen"
            ? "die Rekombination baut dann in der linearen Phasenfolge. Unter „Bogen“ im Werkzeugkasten eine Geschichte aus dem Archiv der Erzählerbank wählen."
            : "die Maschine baut über die Schablonen, die Struktur bleibt ohne Wirkung. In der Wortbank lässt sich ein Preset auf 2.0 heben.");
      return;
    }
    rekHint.style.display = "none";
  };
  form.addEventListener("change", updRekHint);
  structure.addEventListener("change", updRekHint);
  structure.addEventListener("change", () => { if (structure.value !== "dramaturgie") strukturVorher = null; bogenStatusMalen(); });
  form.addEventListener("change", bogenStatusMalen);
  document.addEventListener("visibilitychange", bogenStatusMalen);
  bogenStatusMalen();
  preset.addEventListener("change", updRekHint);
  updRekHint();
  fine.append(el("div", { class: "grid3" },
    lockField("Struktur", structure),
    // Der Bogen hat kein Schloss: Der Würfel fasst ihn nicht an, die Wahl ist
    // ohnehin fest — ein Schloss schützte nichts und der Schaltplan verlangte
    // einen Knoten dafür.
    el("div", { class: "field" }, el("span", { class: "field-label" }, el("span", {}, "Bogen")), bogenSel, bogenStatus),
    lockField("Modus", mode), lockField("Perspektive", persp),
    lockField("Rhythmus", rhythm), lockField("Instabilität", instab), lockField("Markov", markov),
    lockField("Disruptor", disruptor), lockField("Varianz", varianz), lockField("Zeitungsseite", ressort),
    lockField("Spannung", tension), lockField("Figurendisziplin", cast),
    lockField("Archetyp A", archA), lockField("Archetyp B", archB),
    field("Video: Shots", shots), field("Video: Sekunden", secs)));
  fine.append(rekHint);
  wrap.append(fine);

  // ⚙️ Einstellungen (Farb-Themes)
  const themeSel = select("f-theme", THEMES.map((t) => [t.id, t.label] as [string, string]), loadTheme());
  themeSel.addEventListener("change", () => applyTheme(themeSel.value));
  const schriftPanel = el("div", {}, fontRow);
  const accentIn = el("input", { id: "f-accent", type: "color", value: loadAccent() || "#8b5cf6", style: "width:52px;height:34px;padding:2px" }) as HTMLInputElement;
  accentIn.addEventListener("input", () => { applyAccent(accentIn.value); saveAccent(accentIn.value); });
  const accentReset = button("Standard");
  accentReset.addEventListener("click", () => { saveAccent(""); applyAccent(""); });
  const themePanel = el("div", { style: "display:none" },
    field("Farb-Theme", themeSel),
    field("Eigene Akzentfarbe", el("div", { class: "btnrow" }, accentIn, accentReset)));
  // KI-Zugang: Anthropic (Schlüssel bleibt lokal, Aufrufe nur an api.anthropic.com)
  // oder ein lokales Modell (LM Studio u. a., OpenAI-kompatibel, ohne Schlüssel).
  const anbieterSel = select("f-ki-anbieter", [
    ["anthropic", "Anthropic (Claude, über das Internet)"],
    ["lokal", "Lokal (LM Studio / Ollama auf diesem Rechner)"],
  ], loadAnbieter());
  const keyIn = el("input", { type: "password", placeholder: "sk-ant-…", value: loadAiKey() }) as HTMLInputElement;
  const modelIn = el("input", { placeholder: "Modell", value: loadAiModel() }) as HTMLInputElement;
  const lokalUrlIn = el("input", { placeholder: LOKAL_URL_VORGABE, value: loadLokalUrl() }) as HTMLInputElement;
  const lokalListe = el("datalist", { id: "f-ki-lokal-modelle" });
  const lokalModellIn = el("input", { placeholder: "leer = das in LM Studio geladene Modell", value: loadLokalModell(), list: "f-ki-lokal-modelle" }) as HTMLInputElement;
  const kiStatus = el("p", { class: "muted" }, "");
  const setKiStatus = (): void => {
    if (loadAnbieter() === "lokal") {
      kiStatus.textContent = `Lokales Modell · ${loadLokalUrl()} · ${loadLokalModell() || "das geladene Modell"} — kein Schlüssel nötig, keine Kosten.`;
    } else {
      kiStatus.textContent = loadAiKey() ? `Schlüssel hinterlegt · Modell: ${loadAiModel()}` : "Kein Schlüssel hinterlegt — KI-Funktionen sind inaktiv.";
    }
  };
  const anthropicTeil = el("div", {}, field("API-Schlüssel", keyIn), field("Modell", modelIn),
    el("p", { class: "muted" }, "Wird nur lokal gespeichert und ausschließlich an api.anthropic.com gesendet. Jede Anfrage verbraucht Guthaben deines Kontos."));
  const kiTestBtn = button("Verbindung testen");
  const kiProbeBtn = button("Probesatz");
  const lokalTeil = el("div", {}, field("Server-Adresse", lokalUrlIn), field("Modell", lokalModellIn), lokalListe,
    el("div", { class: "btnrow" }, kiTestBtn, kiProbeBtn),
    el("p", { class: "muted" },
      "LM Studio: Reiter „Developer“ ▸ Server starten, „Enable CORS“ einschalten, Modell mit Kontextlänge "
      + "16384 oder mehr laden und beim Modell das Nachdenken (Thinking) abschalten. Der Text verlässt den Rechner nicht. "
      + "Fragt der Browser nach Zugriff auf Geräte im lokalen Netzwerk: zulassen. Ollama: http://localhost:11434/v1."));
  const zeigeAnbieter = (): void => {
    const lokal = anbieterSel.value === "lokal";
    anthropicTeil.style.display = lokal ? "none" : "";
    lokalTeil.style.display = lokal ? "" : "none";
    keyClear.style.display = lokal ? "none" : "";
  };
  anbieterSel.addEventListener("change", () => { saveAnbieter(anbieterSel.value as KiAnbieter); zeigeAnbieter(); setKiStatus(); });
  kiTestBtn.addEventListener("click", () => {
    saveLokalUrl(lokalUrlIn.value); lokalUrlIn.value = loadLokalUrl();
    kiStatus.textContent = "Frage den Server…";
    void lokalModelle().then((ids) => {
      lokalListe.innerHTML = "";
      for (const id of ids) lokalListe.append(el("option", { value: id }));
      if (!lokalModellIn.value.trim() && ids.length === 1) { lokalModellIn.value = ids[0]!; saveLokalModell(ids[0]!); }
      kiStatus.textContent = ids.length
        ? `Verbunden. ${ids.length} Modell${ids.length === 1 ? "" : "e"}: ${ids.join(", ")}`
        : "Verbunden, aber kein Modell geladen — in LM Studio ein Modell laden.";
      const m = lokalModellIn.value.trim();
      if (!ids.length) return undefined;
      if (!m) { kiStatus.textContent += " — Modellnamen eintragen, sonst lässt sich das Nachdenken nicht abschalten."; return undefined; }
      return lmsDenkenAbschaltbar(loadLokalUrl(), m).then((aus) => {
        kiStatus.textContent += aus
          ? " — Nachdenken wird bei jeder Anfrage abgeschaltet (LM-Studio-Schnittstelle)."
          : " — Nachdenken lässt sich hier nicht per Anfrage abschalten; ggf. in LM Studio ausschalten.";
      });
    }).catch((e: unknown) => { kiStatus.textContent = "Keine Verbindung: " + (e instanceof Error ? e.message : String(e)); });
  });
  kiProbeBtn.addEventListener("click", () => {
    saveLokalUrl(lokalUrlIn.value); saveLokalModell(lokalModellIn.value);
    const vorher = loadAnbieter(); saveAnbieter("lokal");
    kiStatus.textContent = "Das Modell schreibt…";
    const t0 = performance.now();
    void callClaudeEx("Schreibe genau einen deutschen Satz über einen Leuchtturm im Nebel. Nur den Satz.", 200)
      .then((r) => { kiStatus.textContent = `Antwort nach ${((performance.now() - t0) / 1000).toFixed(1)} s: ${r.text}`; })
      .catch((e: unknown) => { kiStatus.textContent = "Fehlgeschlagen: " + (e instanceof Error ? e.message : String(e)); })
      .finally(() => saveAnbieter(vorher));
  });
  const keySave = button("Speichern");
  keySave.addEventListener("click", () => {
    saveAnbieter(anbieterSel.value as KiAnbieter);
    saveAiKey(keyIn.value.trim()); saveAiModel(modelIn.value.trim());
    saveLokalUrl(lokalUrlIn.value); lokalUrlIn.value = loadLokalUrl(); saveLokalModell(lokalModellIn.value);
    setKiStatus();
  });
  const keyClear = button("Schlüssel löschen", "danger");
  keyClear.addEventListener("click", () => { saveAiKey(""); keyIn.value = ""; setKiStatus(); });
  zeigeAnbieter();
  setKiStatus();
  const kiPanel = el("div", { style: "display:none" },
    field("Anbieter", anbieterSel), anthropicTeil, lokalTeil,
    el("div", { class: "btnrow" }, keySave, keyClear), kiStatus);

  // Speicher-Reiter
  const memLine = el("p", { class: "muted" }, "…");
  const memRefresh = button("Aktualisieren");
  // Die Aufschluesselung. Eine Summe sagt nur, OB es eng wird, nicht WO — und
  // genau daran haengt, ob ein Umzug in eine Datenbank faellig ist oder ein
  // einzelner Posten aufgeraeumt gehoert.
  const memPosten = el("div", { class: "mem-posten" });
  const zeichnePosten = (): void => {
    memPosten.innerHTML = "";
    const posten = lesePosten();
    if (!posten.length) return;
    // Nur die groessten: Eine Liste aus vierzig Zeilen liest niemand, und die
    // Entscheidung haengt ohnehin an der Spitze.
    const oben = posten.slice(0, 12);
    const rest = posten.slice(12).reduce((a, p) => a + p.bytes, 0);
    for (const p of oben) {
      memPosten.append(el("div", { class: "mem-zeile" },
        el("span", { class: "mem-name" }, p.name),
        el("span", { class: "mem-balken" },
          el("span", { style: `width:${Math.max(1, Math.min(100, p.anteil))}%` })),
        el("span", { class: "mem-wert" }, `${formatBytes(p.bytes)} · ${p.anteil} %`),
        ...(p.wandert ? [] : [el("span", { class: "bsam-zweifel" }, " wandert nicht mit")])));
    }
    if (rest > 0) {
      memPosten.append(el("p", { class: "muted mini", style: "margin:6px 0 0" },
        `${posten.length - oben.length} weitere Eintraege zusammen ${formatBytes(rest)}.`));
    }
    memPosten.append(el("p", { class: "muted mini", style: "margin:6px 0 0" },
      "„Wandert nicht mit\u201c heisst: steht beim Export NICHT in der Projektdatei. "
      + "Alles mit den Praefixen dm_ und divergenz_ wandert."));
  };
  const refreshMem = (): void => {
    void storageReport().then((r) => { memLine.textContent = r.text; });
    zeichnePosten();
  };
  memRefresh.addEventListener("click", refreshMem);
  const memReset = button("Korpus + Schatzkammer leeren", "danger");
  // memPosten wird unten in die Tafel gehaengt.
  const memResetInfo = el("span", { class: "muted" });
  memReset.addEventListener("click", () => {
    if (!confirm("Korpus UND Schatzkammer vollständig leeren? Das lässt sich nicht rückgängig machen. Wortbank, Presets und Einstellungen bleiben erhalten.")) return;
    savePersistentCorpus("");
    clearTreasury();
    refreshMem();
    memResetInfo.textContent = "Korpus und Schatzkammer geleert.";
    setTimeout(() => (memResetInfo.textContent = ""), 2500);
  });
  const memPanel = el("div", { style: "display:none" },
    field("Belegung", memLine),
    el("div", { class: "btnrow" }, memRefresh),
    memPosten,
    el("hr", {}),
    el("div", { class: "btnrow" }, memReset, memResetInfo),
    el("p", { class: "muted" }, "Setzt den Markov-Korpus und die Schatzkammer zurück (leert beide). Wortbank, Presets, Einstellungen und lebendige Pools bleiben erhalten. Für ein vollständiges Backup vorher oben rechts „Exportieren“."),
    el("p", { class: "muted" }, "Der Browser speichert alles lokal. Wird es eng, erscheint bei jedem Sichern oben ein Warnband; dann Korpus kürzen, Schatzkammer aufräumen oder ein Projekt exportieren und Daten löschen."));

  // ── Reiter ein-, ausblenden und sortieren ─────────────────────────────────
  // Dreizehn Reiter sind fuer ein Handy zu viele, und niemand benutzt alle.
  // Die Rechnung dazu steht in features/reiter.ts — hier nur die Bedienung.
  const tabReiter = el("button", { class: "subtab" }, "Reiter");
  const reiterListe = el("div", {});
  const reiterHinweis = el("p", { class: "muted mini" },
    "Das Studio l\u00e4sst sich nicht ausblenden — diese Einstellung liegt darin. "
    + "\u201eDrucken\u201c und \u201eZeitungsseite\u201c \u00f6ffnen ein Fenster und wechseln den Reiter nicht.");
  const zeichneReiterListe = (): void => {
    reiterListe.innerHTML = "";
    const stand = ladeReiter();
    const namen = ordneReiter(derKanon(), stand.ordnung);
    const weg = new Set(stand.versteckt);
    namen.forEach((name, i) => {
      const an = el("input", { type: "checkbox", id: "rt-" + i }) as HTMLInputElement;
      an.checked = !weg.has(name);
      an.disabled = REITER_PFLICHT.includes(name);
      an.addEventListener("change", () => {
        sichereReiter(schalteReiter(ladeReiter(), name, an.checked));
        reiterGeaendert();
      });
      const hoch = el("button", { title: "nach vorn" }, "\u2191") as HTMLButtonElement;
      const runter = el("button", { title: "nach hinten" }, "\u2193") as HTMLButtonElement;
      hoch.disabled = i === 0;
      runter.disabled = i === namen.length - 1;
      const schieb = (d: number): void => {
        const st = ladeReiter();
        sichereReiter({ ...st, ordnung: verschiebeReiter(ordneReiter(derKanon(), st.ordnung), name, d) });
        reiterGeaendert();
      };
      hoch.addEventListener("click", () => schieb(-1));
      runter.addEventListener("click", () => schieb(1));
      reiterListe.append(el("div", { class: "reiterzeile" },
        el("label", {}, an, " ", name), el("span", { class: "btnrow" }, hoch, runter)));
    });
  };
  /** Nach jeder Aenderung neu zeichnen — die Liste hier UND die Leiste oben.
   *  Die Leiste erfaehrt es ueber ein Ereignis am Fenster; eine direkte
   *  Funktion waere ein Ringschluss der Einbindungen. */
  const reiterGeaendert = (): void => {
    zeichneReiterListe();
    window.dispatchEvent(new CustomEvent("dm-reiter"));
  };
  const reiterZurueck = button("Reihenfolge zur\u00fccksetzen");
  reiterZurueck.addEventListener("click", () => {
    sichereReiter({ ordnung: [], versteckt: [] });
    reiterGeaendert();
  });
  const reiterPanel = el("div", { style: "display:none" },
    reiterHinweis, reiterListe, el("div", { class: "btnrow" }, reiterZurueck));

  const tabSchrift = el("button", { class: "subtab active" }, "Schrift");
  const tabFarbe = el("button", { class: "subtab" }, "Farbe");
  const tabKi = el("button", { class: "subtab" }, "KI-Zugang");
  const tabMem = el("button", { class: "subtab" }, "Speicher");
  const showSettingsPanel = (which: "schrift" | "farbe" | "ki" | "mem" | "reiter"): void => {
    reiterPanel.style.display = which === "reiter" ? "" : "none";
    tabReiter.classList.toggle("active", which === "reiter");
    if (which === "reiter") zeichneReiterListe();
    schriftPanel.style.display = which === "schrift" ? "" : "none";
    themePanel.style.display = which === "farbe" ? "" : "none";
    kiPanel.style.display = which === "ki" ? "" : "none";
    memPanel.style.display = which === "mem" ? "" : "none";
    tabSchrift.classList.toggle("active", which === "schrift");
    tabFarbe.classList.toggle("active", which === "farbe");
    tabKi.classList.toggle("active", which === "ki");
    tabMem.classList.toggle("active", which === "mem");
    if (which === "mem") refreshMem();
  };
  tabSchrift.addEventListener("click", () => showSettingsPanel("schrift"));
  tabFarbe.addEventListener("click", () => showSettingsPanel("farbe"));
  tabKi.addEventListener("click", () => showSettingsPanel("ki"));
  tabMem.addEventListener("click", () => showSettingsPanel("mem"));
  tabReiter.addEventListener("click", () => showSettingsPanel("reiter"));
  const settings = el("details", { class: "fine" });
  settings.append(schliesser(settings), el("summary", {}, icon("settings"), " Einstellungen"),
    el("div", { class: "subtabs" }, tabSchrift, tabFarbe, tabReiter, tabKi, tabMem), schriftPanel, themePanel, reiterPanel, kiPanel, memPanel);
  wrap.append(settings);

  root.append(wrap);

  const readInput = (): GenInput => ({
    where: where.value, when: when.value, who: who.value, what: what.value,
    tone: tone.value, varLevel: varianz.value, form: form.value as FormKind,
    structure: structure.value, mode: mode.value, perspective: persp.value,
    rhythm: rhythm.value, markovMode: markov.value, disruptor: disruptor.value,
    archetypeA: archA.value, archetypeB: archB.value,
    instability: parseInt(instab.value, 10) as 0 | 1 | 2,
    ressort: ressort.value,
    welt: welt.value,
    shots: parseInt(shots.value, 10), totalSec: parseInt(secs.value, 10),
    lenTarget: parseInt(lenSlider.value, 10),
    tension: tension.value,
    emphasis: { wo: parseInt(wWo.value, 10), wann: parseInt(wWann.value, 10), wer: parseInt(wWer.value, 10), was: parseInt(wWas.value, 10) },
  });
  const KLING_URL = "https://klingai.com";
  const renderKling = (form: string, text: string): void => {
    kling.innerHTML = "";
    if (form !== "video") return;
    const shots = (text || "").split("\n").filter((l) => l.startsWith("DE:")).map((l) => l.replace(/^DE:\s*/, "").trim());
    if (!shots.length) return;
    const head = el("div", { class: "kling-head" },
      el("span", {}, `🎬 ${shots.length} Shots für Kling`),
      el("a", { class: "kling-link", href: KLING_URL, target: "_blank", rel: "noopener" }, "In Kling generieren ↗"));
    const allBtn = button("Alle Shots kopieren");
    allBtn.addEventListener("click", () => { void navigator.clipboard?.writeText(shots.join("\n\n")); });
    head.append(allBtn);
    kling.append(head);
    shots.forEach((s, i) => {
      const copy = button("Kopieren");
      copy.addEventListener("click", () => { void navigator.clipboard?.writeText(s); });
      kling.append(el("div", { class: "kling-shot" }, el("b", {}, `Shot ${i + 1}`), el("span", {}, s), copy));
    });
  };

  // Während der Rückkehr in den Reiter stumm (4.394.1): Das Wiederherstellen
  // der Regler wirft change-/input-Ereignisse, und viele davon erzeugen neu.
  // Die Rückkehr soll aber den letzten Text zeigen — siehe Ende von mountStudio.
  let generateStumm = false;
  const generate = (): void => {
    if (generateStumm) return;
    // Erzählerbank: Der Bogen für DIESE Erzeugung — fest gewählt oder (nur
    // auf Wunsch) gewürfelt; bei „aus Preset" wird die Weiche abgeräumt und
    // der gespeicherte Preset-Bogen gilt. Vor der Erzeugung gesetzt, ist er
    // für den ganzen Text stabil, auch beim Würfeln.
    setBogenOverride(bogenFuerErzeugung());
    // Der Faden (4.363.2): Die Bauform der Folge liegt über allem, solange
    // "Fortsetzung" sie gesetzt hat — der Serien-Bogen führt.
    if (folgeBauform) { const basisF = loadDramaData(); if (basisF) setBogenOverride({ ...basisF, folge: folgeBauform, name: (basisF.name || "Bogen") + " · Folge-Bauform" }); }
    // Spannungskurve (4.345.0): Ist sie an, wird die Schlagfolge des Bogens
    // aus der Kurve gelegt — der Höhepunkt ans Maximum, die Wende an die
    // zweite Spitze. Ohne Bogen aus der Erzählerbank nimmt sie den
    // gespeicherten Preset-Bogen als Kopie, damit der gespeicherte unangetastet
    // bleibt; der Regler „Spannung" wird auf die Lage des Maximums gestellt.
    {
      const kurve = ladeKurve();
      if (kurve.an) {
        const basis = loadDramaData();
        if (basis) setBogenOverride({ ...basis, folge: schlagfolgeAusKurve(kurve.werte) });
        const soll = reglerAusKurve(kurve.werte);
        if (tension.value !== soll) tension.value = soll;
      }
    }
    const model = markov.value !== "off" ? buildModelFromCorpus(2) : undefined;
    const input = readInput();
    // Die Preset-Zählung über den Feldern folgt jeder Änderung der Auswahl.
    if (istGattung()) weltBeschriften();
    try {
      if (bestChk.checked) {
        const w = bestOf(loadBank(), input, model, 12, { noveltyWeight: 0.5, grammarFilter: true, castDiscipline: parseFloat(cast.value) || 0, expectedCast: who.value.split(/[,;]/).map((x) => x.trim()).filter(Boolean), perspective: persp.value });
        out.textContent = w.txt;
        zeigeUmweltEffekt(w.umwelt);
      } else {
        out.textContent = buildStory(loadBank(), input, model);
        zeigeUmweltEffekt(undefined);
      }
      baseText = out.textContent || "";
      renderTitel();
      ctxSichern();
      updVorrat();
      merkeText(out.textContent || "", true);
      renderKling(input.form, out.textContent || "");
      try { feedLivePools(out.textContent || "", LIVE_W.gen); } catch { /* egal */ }
      worldLogGeneration(input);
      // Einstellungen mitschreiben, damit die Diagnose den Text zuordnen kann
      saveSchnappschuss({
        preset: presetStatus.textContent?.replace(/^Aktiv:\s*/, "") || "—",
        ton: tone.options[tone.selectedIndex]?.text || tone.value,
        tonId: tone.value,
        form: form.options[form.selectedIndex]?.text || form.value,
        struktur: structure.options[structure.selectedIndex]?.text || structure.value,
        perspektive: persp.options[persp.selectedIndex]?.text || persp.value,
        rhythmus: rhythm.options[rhythm.selectedIndex]?.text || rhythm.value,
        markov: markov.options[markov.selectedIndex]?.text || markov.value,
        varianz: varianz.options[varianz.selectedIndex]?.text || varianz.value,
        spannung: tension.options[tension.selectedIndex]?.text || tension.value,
        where: where.value, when: when.value, who: who.value, what: what.value,
        laenge: parseInt(lenSlider.value, 10) || 0, bestenauslese: bestChk.checked,
        zeit: new Date().toLocaleTimeString("de-DE"),
        // Infoblasen der Erzählerbank: welcher Bogen geladen war (auch beim
        // Würfeln der konkret gezogene Platz), seine Bauform, und bei
        // „Rekombination mit Bogen" die Phasenfolge — gewünscht für die
        // Struktur-Ansicht.
        ...((): Record<string, string> => {
          const relevant = structure.value === "dramaturgie" || structure.value === "bogen";
          if (!relevant || form.value !== "prose") return {};
          const b = bogenBeschriftung();
          const out: Record<string, string> = { bogen: b.bogen };
          if (b.bauform) out.bauform = b.bauform;
          if (structure.value === "bogen") {
            const kurz: Record<string, string> = { exposition: "E", verdichtung: "V", umschlag: "U", schluss: "S" };
            out.phasenfolge = phasenAusSchlagfolge(loadDramaData()?.folge).map((ph) => kurz[ph] || "?").join(" ");
          }
          return out;
        })(),
      });
      // JEDEN Text in den Index, nicht nur den behaltenen. Ein Index nur ueber
      // Behaltenes zeigt, was gute Texte gemeinsam haben — aber nicht, ob die
      // schlechten es auch hatten. Erst der Vergleich beider Klassen sagt
      // etwas. „Behalten" wird spaeter nachgetragen.
      try {
        const txt = out.textContent || "";
        const h = analysiereHerkunft(txt, (tone.value || "neutral").toLowerCase(),
          { where: where.value, when: when.value, who: who.value, what: what.value });
        // Die IDs, nicht die Anzeigenamen. Ein erster Versuch rechnete vom
        // Namen auf die ID zurueck („Griechische Tragoedie" →
        // „griechischetragödie") — und traf nicht, weil die ID
        // „griechischetragoedie" heisst. Ausgerechnet fuer die gemeldete
        // Mischung stand damit eine Spreizung von 0 im Index, obwohl sie hoch
        // ist. Namen sind fuer Menschen, IDs fuer die Rechnung.
        const aktivIds = aktivePresetIds();
        const aktiv = aktivIds.map((id) => stripIcon(getAllPresets()[id]?.label || id));
        sichereIndex(mischeIndex(ladeIndex(), {
          schluessel: indexSchluessel(txt),
          zeit: new Date().toISOString().slice(0, 16),
          form: form.value,
          woerter: woerterVon(txt),
          presets: aktiv,
          spreizung: mischAbstand(aktivIds),
          regler: {
            ton: tone.value, struktur: structure.value, perspektive: persp.value,
            rhythmus: rhythm.value, markov: markov.value, varianz: varianz.value,
            spannung: tension.value, modus: mode.value,
            laenge: String(parseInt(lenSlider.value, 10) || 0),
            bestenauslese: bestChk.checked ? "an" : "aus",
          },
          ctx: { who: who.value, where: where.value, when: when.value, what: what.value },
          // Die Herkunft rechnet ihre Anteile schon aus — als Bruch von 0 bis 1
          // und ueber ZEICHEN, nicht ueber Segmente. Sie hier neu zu zaehlen
          // haette eine zweite Rechnung fuer dieselbe Sache ergeben, die
          // irgendwann anders ausfaellt.
          herkunft: Object.fromEntries(Object.entries(h.anteile || {})
            .map(([k, v]) => [k, Math.round((v as number) * 100)])
            .filter(([, v]) => (v as number) > 0)),
          behalten: false,
        }));
      } catch { /* der Index darf das Erzeugen nie aufhalten */ }
      refreshFeeds();
      clearUndo();
      requestAnimationFrame(positionArrows);
      renderPlan();
      renderStruktur();
    } catch (e) { out.textContent = "Fehler: " + (e instanceof Error ? e.message : String(e)); }
  };
  genBtn.addEventListener("click", generate);

  // ── Der einfache Kopf ─────────────────────────────────────────────────────
  // Vier Entscheidungen statt siebenunddreissig Reglern. Welche vier, steht in
  // features/einfach.ts begruendet — kurz: die einzigen beiden Regler, die
  // messbar ausschlagen (Form, und ueber die Wortbank die Reibung), dazu Laenge
  // und ein Satz, aus dem die vier W kommen.
  //
  // ER SCHREIBT IN DIE ECHTEN REGLER und loest aus wie eine Bedienung von Hand.
  // Kein zweiter Satz Einstellungen: Sonst zeigte der Schaltplan etwas anderes
  // als das Studio — genau der Fehler, der uns zuletzt drei Anlaeufe gekostet
  // hat.
  const kopfWahl = ladeKopfWahl();
  // ── Reibung <-> Preset-Auswahl: EINE Wahrheit ─────────────────────────────
  // Gemeldet: Der Kopf war "in Bezug auf die Presets nicht synchron mit den
  // Einstellungen im Studio". Drei Luecken steckten dahinter: Der Regler stand
  // still, wenn man im Studio ankreuzte; er griff selbst erst beim Erzeugen —
  // und warf dann eine von Hand getroffene Auswahl kommentarlos weg; und die
  // Probe nannte Register aus der Gesamtliste statt der aktiven. Jetzt gilt
  // dasselbe wie beim Form-Chip seit 4.322: Der Regler ZEIGT die echte
  // Auswahl und SCHREIBT sofort in sie hinein.
  /** Die tatsaechlich aktiven Presets — DIESELBE Rechnung wie Schaltplan und
   *  Textindex (aktivePresetIds), nur dass Auto-Mix hier leer zurueckkommt:
   *  Dessen Quellen sind keine Auswahl, die der Regler ehrlich abbilden
   *  koennte. */
  const aktiveIds = (): string[] =>
    preset.value === AUTOMIX_ID ? [] : aktivePresetIds().filter((id) => !!getAllPresets()[id]);
  /** Ergaenzt eine Auswahl um die Kandidaten mit dem groessten Mischabstand —
   *  dieselbe Groesse, mit der waehleGespreizt spreizt, nur ohne Wuerfel:
   *  Regler und Blaettern sollen vorhersagbar sein. */
  const ergaenzeGespreizt = (start: string[], n: number, vorrat: string[]): string[] => {
    const ids = start.slice();
    while (ids.length < n) {
      let bester = "", bestAbstand = -1;
      for (const k of vorrat) {
        if (ids.includes(k)) continue;
        const a = mischAbstand([...ids, k]);
        if (a > bestAbstand) { bestAbstand = a; bester = k; }
      }
      if (!bester) break;
      ids.push(bester);
    }
    return ids;
  };
  const probeText = el("p", { id: "ek-probe" });
  const probeFuss = el("div", { class: "ek-fuss" });
  const probeKante = el("span", { class: "ek-kante" });

  // Wie oft schon geblaettert wurde. Nicht gespeichert: Das Blaettern ist ein
  // Blick, keine Einstellung — beim naechsten Oeffnen faengt es wieder vorn an.
  let probeVersatz = 0;
  const zeichneProbe = (): void => {
    // Erst das eigene Material, dann das Muster. Solange die lebendigen Pools
    // nichts hergeben, zeigt die Probe die Bauart; sobald sie etwas hergeben,
    // zeigt sie, wie eine Kollision in DIESEM Korpus klingt.
    const p = probeAus(liveTexts(), kopfWahl.reibung, probeVersatz)
      ?? PROBEN[Math.max(0, Math.min(PROBEN.length - 1, kopfWahl.reibung))]!;
    probeText.innerHTML = "";
    for (const [t, r] of p.teile) probeText.append(el("span", { class: "ek-r" + r }, t));
    probeFuss.innerHTML = "";
    // Die ECHTEN Namen, wenn es welche gibt: „dein Material" sagt nichts
    // darueber, woraus die Maschine gerade schoepft. Beim Blaettern rueckt auch
    // die Auswahl weiter — man sieht dann Paare, die wirklich gemischt werden
    // koennen.
    // Die Namen der WIRKLICH aktiven Presets — nicht irgendwelche aus der
    // Gesamtliste nach Blaetter-Index. Bei Auto-Mix stehen die Quellen des
    // letzten Wurfs da; das Blaettern rueckt nur noch innerhalb der Auswahl.
    const aktivName = aktivePresetIds()
      .map((id) => stripIcon(getAllPresets()[id]?.label || id));
    const namen = aktivName.length
      ? p.register.map(([, r], i) => [aktivName[(probeVersatz + i) % aktivName.length]!, r] as [string, 1 | 2])
      : p.register;
    namen.forEach(([n, r], i) => {
      if (i) probeFuss.append(el("span", { class: "ek-plus" }, "+"));
      probeFuss.append(el("span", { class: "ek-perle ek-p" + r }), el("span", {}, n));
    });
    probeFuss.append(el("span", { class: "ek-fussnote" }, "· " + p.fuss));
    probeKante.className = "ek-kante ek-k" + kopfWahl.reibung;
  };

  const stufenZeile = (namen: string[], id: string): HTMLElement =>
    el("div", { class: "ek-stufen", id }, ...namen.map((n) => el("span", {}, n)));
  const markiere = (id: string, i: number): void => {
    const box = wrap.querySelector("#" + id);
    if (!box) return;
    Array.from(box.children).forEach((k, j) => k.classList.toggle("an", j === i));
  };

  const formReihe = el("div", { class: "ek-wahl" });
  KOPF_FORMEN.forEach(([, label], i) => {
    const b = el("button", { type: "button" }, label) as HTMLButtonElement;
    b.setAttribute("aria-pressed", String(i === kopfWahl.form));
    b.addEventListener("click", () => {
      if (locked.has(form.id)) return;
      kopfWahl.form = i;
      sichereKopfWahl(kopfWahl);
      // Eine Gattung wirkt nur in Prosa (4.383.0). Wer Reim oder Bericht
      // wählt, verlässt sie — sonst stünde „Märchen" gedrückt über einem
      // Reim, der kein Märchen wird.
      if (KOPF_FORMEN[i]![0] !== "prose" && istGattung()) gattungUmschalten("keine");
      // Den echten Regler SOFORT mitziehen, nicht erst beim Erzeugen. Dann
      // stimmen Kopf und Reglerkasten in beide Richtungen ueberein, und der
      // Chip ist nicht mehr eine Notiz ueber eine spaetere Absicht, sondern die
      // Form selbst.
      form.value = KOPF_FORMEN[i]![0];
      form.dispatchEvent(new Event("change"));
    });
    formReihe.append(b);
  });

  // ── Gattung im Kopf (4.383.0) ─────────────────────────────────────────────
  // Der einfache Kopf ersetzt den Reglerkasten — und damit auch das Feld
  // Gattung, das dort steht. Ohne diese Reihe kam man im einfachen Modus an
  // keine Utopie und kein Märchen heran. Die Chips schreiben ins ECHTE Feld
  // (gattungUmschalten), wie die Form-Chips in die echte Form; eine Gattung
  // stellt die Form auf Prosa, weil sie nur dort wirkt.
  const gattungReihe = el("div", { class: "ek-wahl ek-gattung" });
  WELT_OPTS.forEach(([v, label]) => {
    const b = el("button", { type: "button" }, label) as HTMLButtonElement;
    b.dataset["gattung"] = v;
    b.addEventListener("click", () => {
      if (v !== "keine" && form.value !== "prose") {
        if (locked.has(form.id)) return;
        form.value = "prose"; form.dispatchEvent(new Event("change"));
      }
      if (v !== welt.value) gattungUmschalten(v);
    });
    gattungReihe.append(b);
  });

  // ── Was der Kopf NICHT anfassen darf ──────────────────────────────────────
  // Er laesst festgehaltene Regler in Ruhe — das war Absicht. Aber er sagte es
  // NICHT: Man klickte Reim, der Chip sprang an, der Knopf erzeugte, und nichts
  // geschah. Drei Meldungen und drei falsche Diagnosen von mir spaeter stand im
  // Schaltplan ein Schloss an der Form.
  //
  // Ein Knopf, den man druecken kann und der nichts tut, ist schlechter als
  // einer, den man nicht druecken kann. Die Chips werden deshalb wirklich
  // gesperrt, nicht nur ignoriert — und fuer Laenge und Reibung, wo es keine
  // Chips gibt, steht es als Satz darunter.
  const gesperrtHinweis = el("p", { class: "ek-gesperrt" }, "");
  const zeigeSchloesser = (): void => {
    const fest: string[] = [];
    const fSperr = locked.has(form.id);
    // Die Chips zeigen, was WIRKLICH eingestellt ist — nicht, was der Kopf sich
    // gemerkt hat.
    //
    // Gemeldet: Wer im Reglerkasten die Form aendert und festhaelt, sah im Kopf
    // weiter die alte Wahl. Der Chip war eine Notiz ueber eine frühere Absicht
    // und behauptete einen Zustand, den es nicht gab.
    //
    // Ist die eingestellte Form keine der vier, ist KEIN Chip gedrueckt. Einen
    // davon zu markieren waere gelogen: „Haiku" ist nicht „Prosa".
    const iJetzt = KOPF_FORMEN.findIndex(([f]) => f === form.value);
    if (iJetzt >= 0) { kopfWahl.form = iJetzt; sichereKopfWahl(kopfWahl); }
    Array.from(formReihe.children).forEach((x, j) => {
      (x as HTMLButtonElement).disabled = fSperr;
      x.setAttribute("aria-pressed", String(j === iJetzt));
      x.setAttribute("title", fSperr ? "Die Form ist festgehalten — Schloss im Reglerkasten öffnen" : "");
    });
    formReihe.classList.toggle("gesperrt", fSperr);
    // Ist die Form auf etwas anderes als Prosa festgehalten, kann keine
    // Gattung wirken — dann sind ihre Chips gesperrt, „keine" ausgenommen.
    const gSperr = fSperr && form.value !== "prose";
    Array.from(gattungReihe.children).forEach((x) => {
      const v = (x as HTMLElement).dataset["gattung"];
      (x as HTMLButtonElement).disabled = gSperr && v !== "keine";
      x.setAttribute("aria-pressed", String(v === welt.value));
      x.setAttribute("title", gSperr && v !== "keine" ? "Eine Gattung wirkt nur in Prosa — die Form ist festgehalten" : "");
    });
    if (fSperr) fest.push("Form");
    if (locked.has(lenSlider.id)) { laengeIn.disabled = true; fest.push("Länge"); } else laengeIn.disabled = false;
    if (locked.has(preset.id)) { reibungIn.disabled = true; fest.push("Reibung"); } else reibungIn.disabled = false;
    // Eine Form ausserhalb der vier braucht ihren eigenen Satz — sonst steht
    // der Kopf ohne gedrueckten Chip da und sieht kaputt aus.
    const fremd = iJetzt < 0
      ? `Eingestellt ist „${form.options[form.selectedIndex]?.text || form.value}“ — diese Form bietet der Kopf nicht an. `
        + "Unter „alle Regler zeigen“ lässt sie sich ändern."
      : "";
    gesperrtHinweis.textContent = (fest.length
      ? `🔒 ${fest.join(", ")} ${fest.length === 1 ? "ist" : "sind"} festgehalten und bleibt${fest.length === 1 ? "" : "en"} unverändert. `
        + "Das Schloss steht unter „alle Regler zeigen“ neben dem Regler. "
      : "") + fremd;
  };

  const saatIn = el("input", {
    type: "text", value: kopfWahl.saat, "aria-label": "Wovon soll der Text handeln",
  }) as HTMLInputElement;
  // Der Wovon-Satz gehört zur Gattung (4.383.0): ohne Gattung ein Ereignis
  // („Ein Wachmann am Hafen, 1953"), bei der Utopie ein Grundsatz, beim
  // Märchen ein Mangel … Jede Gattung behält ihren eigenen Satz — beim
  // Umschalten käme sonst der Wachmann als Grundsatz in die Utopie.
  const SAAT_GATTUNG_KEY = "divergenz_kopf_saat_gattung_v1";
  const saatJeGattung: Record<string, string> = (() => { try { return JSON.parse(localStorage.getItem(SAAT_GATTUNG_KEY) || "{}") as Record<string, string>; } catch { return {}; } })();
  const setzeSaat = (t: string): void => {
    saatIn.value = t;
    if (istGattung()) {
      saatJeGattung[welt.value] = t;
      try { localStorage.setItem(SAAT_GATTUNG_KEY, JSON.stringify(saatJeGattung)); } catch { /* voll */ }
    } else { kopfWahl.saat = t; sichereKopfWahl(kopfWahl); }
  };
  saatIn.addEventListener("input", () => setzeSaat(saatIn.value));
  // Ein Loeschknopf im Feld. Ohne ihn markiert man den Satz und tippt
  // darueber — auf dem Handy drei Griffe fuer etwas, das einer sein sollte.
  const saatWeg = el("button", { type: "button", title: "Feld leeren", class: "ek-weg" }, "×");
  saatWeg.addEventListener("click", () => {
    setzeSaat(""); saatIn.focus();
  });
  // Ein Einfügeknopf neben dem Leeren — gewünscht als Weg neben Strg+V, weil
  // das Handy kein Strg hat und das Kontextmenü zwei Griffe kostet. Er liest
  // die Zwischenablage (nach Erlaubnis des Browsers) und ersetzt den Inhalt.
  // Versagt das Lesen (Berechtigung, kein HTTPS), setzt er nur den Fokus, damit
  // das Systemmenü einfügen kann — es gibt keinen stummen Fehlschlag.
  const saatEin = el("button", { type: "button", title: "Aus der Zwischenablage einfügen", class: "ek-einfuegen", "aria-label": "Einfügen" }, icon("paste"));
  saatEin.addEventListener("click", () => {
    const lesen = navigator.clipboard?.readText?.();
    if (!lesen) { saatIn.focus(); return; }
    lesen.then((txt) => {
      const t = (txt || "").replace(/\s+/g, " ").trim();
      if (!t) { saatIn.focus(); return; }
      setzeSaat(t);
      saatIn.focus();
    }).catch(() => { saatIn.focus(); });
  });
  const saatWuerfel = el("button", { type: "button", title: "Anderen Satz vorschlagen" }, "⚄");
  // Die letzten Züge — damit der Würfel nicht auf der Stelle tritt. Nicht
  // gespeichert: Ein neuer Sitzungsbeginn darf wieder von vorn anfangen.
  const saatGezogen: string[] = [];
  saatWuerfel.addEventListener("click", () => {
    // Bei einer Gattung aus ihrem eigenen Vorrat — Sätze, die sie lesen kann.
    if (istGattung()) {
      let n = gattungSaat(welt.value);
      for (let k = 0; k < 6 && n === saatIn.value; k++) n = gattungSaat(welt.value);
      setzeSaat(n); return;
    }
    // Nach QUELLE gewichtet (Welt 50 %, Pool 40 %, Beispiele 10 %) statt
    // gleichverteilt über den Topf — gemeldet: die fünf Beispiele und
    // dieselben Pool-Fragmente häuften sich (gemessen 49 % + 39 %).
    const zieher = (): ReturnType<typeof worldFillContext> | null => {
      try { return worldFillContext(); } catch { return null; }
    };
    const n = ziehSaat(liveTexts(), zieher, [saatIn.value, ...saatGezogen]);
    saatGezogen.push(n);
    if (saatGezogen.length > 8) saatGezogen.shift();
    setzeSaat(n);
  });

  const laengeIn = el("input", {
    type: "range", min: "0", max: "2", step: "1", value: String(kopfWahl.laenge), "aria-label": "Länge",
  }) as HTMLInputElement;
  laengeIn.addEventListener("input", () => {
    kopfWahl.laenge = parseInt(laengeIn.value, 10) || 0;
    markiere("ek-laenge-stufen", kopfWahl.laenge); sichereKopfWahl(kopfWahl);
  });

  const reibungIn = el("input", {
    type: "range", min: "0", max: "2", step: "1", value: String(kopfWahl.reibung),
    "aria-label": "Reibung zwischen den Registern", "aria-describedby": "ek-probe",
  }) as HTMLInputElement;
  reibungIn.addEventListener("input", () => {
    // Das Schloss haelt auch hier. Der Regler ist bei festgehaltenem Preset
    // zwar abgeschaltet, aber eine Wache, die nur an der Oberflaeche haengt,
    // ist keine.
    if (locked.has(preset.id)) return;
    kopfWahl.reibung = parseInt(reibungIn.value, 10) || 0;
    markiere("ek-reibung-stufen", kopfWahl.reibung); sichereKopfWahl(kopfWahl);
    // SOFORT in die echte Auswahl schreiben, wie beim Form-Chip. Dabei bleibt
    // stehen, was von Hand angekreuzt war: Beim Hochdrehen wird ergaenzt (das
    // am weitesten entfernte Register zuerst), beim Runterdrehen gekuerzt.
    // Ein Regler, der die Auswahl ERSETZTE, wuerfe die Handarbeit im Studio
    // weg — genau die Unsynchronitaet, die gemeldet wurde.
    const ziel = REIBUNG_STUFEN[kopfWahl.reibung] ?? 1;
    let ids = aktiveIds();
    const vorrat = Object.keys(getAllPresets());
    if (!ids.length) ids = waehleGespreizt(vorrat, ziel);
    else if (ids.length > ziel) ids = ids.slice(0, ziel);
    else ids = ergaenzeGespreizt(ids, ziel, vorrat);
    if (ids.length) applySelection(ids);
    zeichneProbe();
  });

  // Studio -> Kopf: Der Regler folgt der echten Auswahl. Ohne diesen Rueckweg
  // stand er still, wenn man im Studio ankreuzte — die gemeldete Haelfte der
  // Unsynchronitaet.
  kopfPresetSync = (): void => {
    const n = aktiveIds().length;
    if (!n) {
      // Auto-Mix: keine der drei Stufen waere ehrlich — keine markieren.
      const box = wrap.querySelector("#ek-reibung-stufen");
      if (box) Array.from(box.children).forEach((k) => k.classList.remove("an"));
      reibungIn.title = preset.value === KI_PRESET_ID
        ? "Aktiv ist ein KI-Preset — die erste Bewegung des Reglers ersetzt es durch eine feste Auswahl."
        : "Aktiv ist Auto-Mix — die erste Bewegung des Reglers ersetzt ihn durch eine feste Auswahl.";
      zeichneProbe();
      return;
    }
    reibungIn.title = "";
    const stufe = n >= 3 ? 2 : n === 2 ? 1 : 0;
    if (kopfWahl.reibung !== stufe) { kopfWahl.reibung = stufe; sichereKopfWahl(kopfWahl); }
    reibungIn.value = String(stufe);
    markiere("ek-reibung-stufen", stufe);
    zeichneProbe();
  };

  // Die Probe ist ein Knopf. Ein graues Feld, das etwas zeigt und auf nichts
  // reagiert, laedt nicht zum Ausprobieren ein — und genau das soll es.
  const probeBox = el("button", { class: "ek-probe", type: "button",
    title: "Weiterblättern — stellt das nächste Register wirklich ein" },
    probeKante, probeText, probeFuss,
    el("span", { class: "ek-blaettern" }, "weiterblättern ›"));
  probeBox.addEventListener("click", () => {
    // Blaettern heisst seit 4.323.2: das NAECHSTE Register wirklich
    // einstellen. Vorher rueckte nur ein Anzeige-Index weiter — seit die
    // Probe die ECHTE Auswahl zeigt (4.323.1), gab es fuer diesen Index bei
    // den Namen nichts mehr zu drehen, und der Knopf wirkte tot (gemeldet:
    // „kann ich durch keine Presets blaettern"). Ein Blick, der nichts
    // einstellt, und eine Anzeige, die nur Eingestelltes zeigt, vertragen
    // sich nicht; das Einstellen gewinnt. Der Versatz blaettert weiterhin
    // zusaetzlich durchs Material.
    probeVersatz++;
    if (locked.has(preset.id)) { zeichneProbe(); return; }
    const vorrat = Object.keys(getAllPresets());
    const ids = aktiveIds();
    if (vorrat.length < 2) { zeichneProbe(); return; }
    // Das ERSTE Register rueckt eine Stelle im Vorrat weiter, der Rest wird
    // gespreizt dazugestellt — so laeuft das Blaettern einmal durch alle
    // Baenke, und bei Reibung sieht man Paare, die wirklich gemischt werden.
    const n = ids.length || (REIBUNG_STUFEN[kopfWahl.reibung] ?? 1);
    const basis = (vorrat.indexOf(ids[0] ?? "") + 1 + vorrat.length) % vorrat.length;
    applySelection(ergaenzeGespreizt([vorrat[basis]!], n, vorrat));
    zeichneProbe();
  });

  const kopfLos = el("button", { class: "primary" }, icon("play"), " Text erzeugen");
  kopfLos.addEventListener("click", () => {
    const st = kopfStellung(kopfWahl);
    // ALLES ÜBRIGE würfelt die Maschine — das Versprechen aus einfach.ts, das
    // bisher nur der Zufallsstart der Sitzung einlöste. Gemeldet: Der Vorspann
    // nahm die stehengebliebenen Studio-Werte; der Ton (der keine
    // Auto-Stellung hat) änderte sich nie wieder. Gewürfelt wird in die
    // ECHTEN Regler und mit change-Ereignis: Daran hängen Merkzettel und
    // Anlagenstand, und der Schaltplan zeigt den Wurf.
    //
    // NICHT gewürfelt: die vier Vorspann-Entscheidungen (Form, Länge,
    // Reibung, Saat), die Presets (die regelt die Reibung — ein Wurf hier
    // wäre wieder die gemeldete Unsynchronität), Festgehaltenes — und das
    // Ressort, das auf Auto geht, damit die Saat entscheidet („Wind und
    // Sturm und Regen" soll Wetter treffen, keinen gewürfelten Sport).
    for (const s of ROLL_SELECTS) {
      if (s === form || s === preset || s === ressort || locked.has(s.id) || !s.options.length) continue;
      s.selectedIndex = Math.floor(Math.random() * s.options.length);
      s.dispatchEvent(new Event("change"));
    }
    if (!locked.has(ressort.id)) { ressort.value = "auto"; ressort.dispatchEvent(new Event("change")); }
    // In die ECHTEN Felder schreiben und ausloesen. `dispatchEvent` ist hier
    // kein Beiwerk: An den change-Ereignissen haengen die Wortbank, der
    // Anlagenstand fuer den Schaltplan und die Merkzettel fuer den
    // Reiterwechsel. Eine blosse Zuweisung ginge nur den halben Weg.
    // Presets NICHT mehr wuerfeln: Der Reibungsregler schreibt seit 4.323.1
    // sofort in die echte Auswahl — was Kopf und Studio zeigen, laeuft auch.
    // Das alte Wuerfeln an dieser Stelle ersetzte beim Erzeugen kommentarlos,
    // was im Studio angekreuzt war. (Die Form wird weiterhin NACH einem etwa
    // laufenden Preset-Wechsel gesetzt — Presets bringen eigene Formen mit.)
    if (!locked.has(form.id) && !istGattung()) { form.value = st.form; form.dispatchEvent(new Event("change")); }
    if (!locked.has(lenSlider.id)) { lenSlider.value = String(st.lenTarget); lenSlider.dispatchEvent(new Event("input")); }
    // Wer, Wo und Wann werden MITGEWÜRFELT — aus der Welt, wie bei „Alles
    // würfeln"; nur das Was ist fix und kommt aus dem Wovon. Die Regel dazu
    // steht in kopfKontext(): Was die Saat selbst nennt, gewinnt vor dem
    // Wurf, und ein Schloss hält wie überall.
    // Bei einer Gattung (4.383.0) geht der Satz ganz ins Was, die anderen
    // drei W kommen aus ihrem Vorrat — auch leer, wo die Gattung es so will
    // (kein Wann in der Fabel). Die Form steht dann auf Prosa.
    const gattungKopf = istGattung();
    if (gattungKopf && !locked.has(form.id) && form.value !== "prose") { form.value = "prose"; form.dispatchEvent(new Event("change")); }
    const wurf = gattungKopf ? {} : ((): Partial<VierW> => {
      try { return worldFillContext(); } catch { return randomContext(); }
    })();
    const ctx = gattungKopf ? gattungKopfKontext(welt.value, saatIn.value) : kopfKontext(st.ctx, wurf,
      { who: who.value, where: where.value, when: when.value, what: what.value });
    for (const [feld, wert] of [[where, ctx.where], [when, ctx.when], [who, ctx.who], [what, ctx.what]] as [HTMLInputElement, string][]) {
      if (locked.has(feld.id) || (!wert && !gattungKopf) || feld.value === wert) continue;
      feld.value = wert; feld.dispatchEvent(new Event("input"));
    }
    generate();
    // Im einfachen Modus fuehrt der Knopf ins LESEN. Wer den Kopf benutzt, will
    // einen Text — nicht eine Textbox unter einem Formular. Der Reglerkasten
    // bleibt dahinter stehen und wartet.
    // Die vier W mitgeben: Der Leser zeigt sie als Kopfzeile, und ohne sie
    // stuende der Text ohne jede Angabe da, wo er herkommt.
    if (kopfWahl.einfach) {
      openReader(out.textContent || "",
        { who: who.value, where: where.value, when: when.value, what: what.value, titel: aktuellerTitel(),
          form: form.selectedOptions[0]?.textContent?.trim() || form.value, einstellungen: einstellungen() });
    }
  });

  const reihe = (marke: string, ...inhalt: (HTMLElement | string)[]): HTMLElement =>
    el("div", { class: "ek-reihe" }, el("span", { class: "ek-marke" }, marke), el("div", {}, ...inhalt));

  // Ein UMSCHALTER, kein Aufklapper. Der Unterschied ist nicht kosmetisch: Der
  // einfache Kopf ERSETZT den Reglerkasten, er steht nicht darueber. Ein
  // details/summary haette „hier ist noch mehr" gesagt; gemeint ist „das hier
  // ist die Seite, und dort drueben ist die andere".
  const umschalter = el("button", { class: "ek-neben", type: "button" }, "");
  const setzeModus = (einfach: boolean): void => {
    kopfWahl.einfach = einfach;
    sichereKopfWahl(kopfWahl);
    wrap.classList.toggle("studio-einfach", einfach);
    koerper.style.display = einfach ? "" : "none";
    umschalter.textContent = einfach ? "alle Regler zeigen" : "einfach";
    frage.textContent = einfach ? "Was soll entstehen?" : "Einfacher Kopf";
  };
  umschalter.addEventListener("click", () => setzeModus(!kopfWahl.einfach));
  const frage = el("span", { class: "ek-frage" }, "");
  const wovonReihe = reihe("Wovon", el("div", { class: "ek-satz" }, saatIn, saatWeg, saatEin, saatWuerfel));
  const wovonMarke = wovonReihe.querySelector(".ek-marke") as HTMLElement;
  // Die Reihe Wovon nennt, was sie bei der Gattung trägt, und holt deren Satz.
  const kopfGattung = (): void => {
    const w = KOPF_WOVON[welt.value];
    wovonMarke.textContent = w ? w.marke : "Wovon";
    saatIn.placeholder = w ? w.beispiel : "";
    saatIn.title = w ? w.frage : "";
    saatIn.setAttribute("aria-label", w ? w.frage : "Wovon soll der Text handeln");
    if (istGattung()) {
      if (saatJeGattung[welt.value] === undefined) { saatJeGattung[welt.value] = gattungSaat(welt.value); try { localStorage.setItem(SAAT_GATTUNG_KEY, JSON.stringify(saatJeGattung)); } catch { /* voll */ } }
      saatIn.value = saatJeGattung[welt.value]!;
    } else saatIn.value = kopfWahl.saat;
    zeigeSchloesser();
  };
  welt.addEventListener("gattung", kopfGattung);
  const koerper = el("div", { class: "ek-koerper" },
      reihe("Form", formReihe),
      reihe("Gattung", gattungReihe),
      wovonReihe,
      reihe("Länge", laengeIn, stufenZeile(LAENGE_NAMEN, "ek-laenge-stufen")),
      reihe("Reibung", reibungIn, stufenZeile(REIBUNG_NAMEN, "ek-reibung-stufen")),
      probeBox,
      gesperrtHinweis,
      el("div", { class: "ek-fussreihe" }, kopfLos,
        el("span", { class: "ek-hinweis" },
          "Alles Übrige würfelt die Maschine. Was sie gewürfelt hat, steht im Schaltplan unter Diagnose.")));
  const kopf = el("div", { class: "ek-kopf" },
    el("div", { class: "ek-leiste" }, frage, umschalter), koerper);
  wrap.prepend(kopf);
  // An die vorhandene Schloss-Anzeige haengen: Wer im Reglerkasten ein Schloss
  // oeffnet, soll den Kopf sofort frei sehen und nicht erst nach einem
  // Reiterwechsel.
  for (const c of [form, lenSlider, preset]) {
    // `b` dient der Lebendpruefung — die Liste wirft Maler weg, deren Element
    // nicht mehr im Baum haengt. Deshalb der Erzeugen-Knopf und nicht der
    // Hinweis: Er ist ein Knopf, wie der Typ es verlangt, und er lebt genauso
    // lange wie der Kopf.
    (lockPainters[c.id] ||= []).push({ b: kopfLos as HTMLButtonElement, paint: zeigeSchloesser });
  }
  // Auch wenn die Form im Reglerkasten wechselt, ohne dass ein Schloss faellt.
  form.addEventListener("change", zeigeSchloesser);
  // Zu Beginn: Reihe Wovon und Gattungs-Chips nach dem gespeicherten Stand.
  kopfGattung();
  zeigeSchloesser();
  // Ohne gespeicherte Wahl: alle Regler (4.384.0, gewünscht).
  setzeModus(kopfWahl.einfach === true);
  zeichneProbe();
  markiere("ek-laenge-stufen", kopfWahl.laenge);
  kopfPresetSync();
  varBtn.addEventListener("click", generate);
  // Echtzeit: Preset/Ton/Form sofort anwenden (außer während "Würfeln")
  const liveRegen = (): void => { if (!rolling) generate(); };
  // Alle Regler erzeugen neu, nicht nur fuenf. Vorher taten es Preset, Ton,
  // Form, Spannung und Figurendisziplin - Struktur, Modus, Perspektive,
  // Rhythmus, Instabilitaet, Markov, Disruptor und Varianz nicht. Dieselbe
  // Einstellung wirkte also sofort, wenn man sie am Chip unter dem Text
  // umstellte, und schien tot, wenn man sie im Werkzeugkasten umstellte.
  ROLL_SELECTS.forEach((sl) => sl.addEventListener("change", liveRegen));
  // 4W-Gewichtung: live + nur bei Prosa sichtbar
  let emphTimer: ReturnType<typeof setTimeout> | undefined;
  [wWo, wWann, wWer, wWas].forEach((s) => {
    s.addEventListener("input", () => { clearTimeout(emphTimer); emphTimer = setTimeout(() => { if (!rolling) generate(); }, 180); });
  });
  const updEmphVis = (): void => { const show = form.value === "prose"; [wWo, wWann, wWer, wWas].forEach((s) => { s.style.display = show ? "" : "none"; }); };
  form.addEventListener("change", updEmphVis);
  form.addEventListener("change", updHints);
  copyBtn.addEventListener("click", () => { void navigator.clipboard?.writeText(out.textContent || ""); });
  // Der Kopf der Datei: Titel wie ueber dem Text, Form als ANZEIGENAME (nicht
  // der Listenschluessel), die vier W und die Reglerstellung.
  const dateiKopf = () => {
    const t0 = aktuellerTitel();
    return {
      titel: fadenKopf ? (t0 ? `${fadenKopf} — ${t0}` : fadenKopf) : t0,
      form: form.selectedOptions[0]?.textContent?.trim() || form.value,
      who: who.value, where: where.value, when: when.value, what: what.value,
      version: DM_VERSION, einstellungen: einstellungen(),
    };
  };
  saveBtn.addEventListener("click", (ev) => {
    speichereText(out.textContent || "", dateiKopf(), (ev as MouseEvent).shiftKey ? "md" : "txt");
  });

  // Lesemodus (Vollbild-Overlay)
  readBtn.addEventListener("click", () => {
    const k = dateiKopf();
    openReader(out.textContent || "", { who: who.value, where: where.value, when: when.value, what: what.value, titel: k.titel, form: k.form, einstellungen: k.einstellungen });
  });

  // Vorlesen
  let speaking = false;
  speakBtn.addEventListener("click", () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speaking) { synth.cancel(); speaking = false; speakLbl.textContent = "Vorlesen"; return; }
    const u = new SpeechSynthesisUtterance(out.textContent || "");
    u.lang = "de-DE";
    u.onend = () => { speaking = false; speakLbl.textContent = "Vorlesen"; };
    speaking = true; speakLbl.textContent = "Stopp"; synth.speak(u);
  });

  // Gemerkten Kontext laden (falls aktiv)
  try {
    const saved = localStorage.getItem(CTX_KEY);
    if (saved) { const c = JSON.parse(saved) as Record<string,string>; if(c.where!==undefined)where.value=c.where; if(c.when!==undefined)when.value=c.when; if(c.who!==undefined)who.value=c.who; if(c.what!==undefined)what.value=c.what; ctxKeep.classList.add("on"); ctxKeep.setAttribute("aria-pressed","true"); }
  } catch { /* ignore */ }
  // Übergaben aus anderen Tabs: gewünschte Werte merken, um blockierte Schlösser zu melden
  const handedOver: { el: HTMLInputElement | HTMLSelectElement; label: string; want: string }[] = [];
  // Was von einem anderen Reiter übergeben wurde, darf der Merkzettel unten
  // NICHT überschreiben. Genau das ist in 4.294.0 passiert: Seit die vier W im
  // Merkzettel stehen, kam „→ Studio" aus dem Reiter Ideen nicht mehr an — die
  // Wiederherstellung lief nach der Übergabe und setzte den alten Kontext
  // zurück. Der Weg sah aus, als täte er nichts.
  const uebergeben = new Set<string>();
  const hand = (el: HTMLInputElement | HTMLSelectElement, label: string, v: unknown): void => {
    if (typeof v !== "string" || !v) return;
    if (el instanceof HTMLSelectElement && !Array.from(el.options).some((o) => o.value === v)) return;
    handedOver.push({ el, label, want: v }); el.value = v; uebergeben.add(el.id);
  };
  // Übergabe aus Ideen/Schatzkammer/Assoziation überschreibt den Kontext
  try {
    const pend = localStorage.getItem("dm_pending_ctx");
    if (pend) {
      const c = JSON.parse(pend) as Record<string, string>;
      hand(who, "Wer", c.who); hand(where, "Wo", c.where); hand(when, "Wann", c.when); hand(what, "Was passiert", c.what);
      localStorage.removeItem("dm_pending_ctx");
    }
  } catch { /* ignore */ }
  // Vor dem Zufallsstart festhalten, ob das Studio in dieser Sitzung schon
  // stand — dann ist dies eine Rückkehr in den Reiter (siehe Ende).
  const rueckkehr = studioSchonGewuerfelt;
  let letzterStudioText = "";
  try { letzterStudioText = localStorage.getItem("dm_last_text") || ""; } catch { /* gesperrt */ }
  let textBleibt = false;
  try {
    textBleibt = rueckkehr && !!letzterStudioText.trim()
      && !localStorage.getItem("dm_pending_studio") && !(localStorage.getItem("dm_pending_text") || "").trim();
  } catch { /* gesperrt */ }
  if (textBleibt) generateStumm = true;
  // Übergabe aus Welt/Omnikognition (setzt Regler, Stärke, Wortbank)
  let pendingStudio: Record<string, unknown> | null = null;
  try { const s = localStorage.getItem("dm_pending_studio"); if (s) { pendingStudio = JSON.parse(s) as Record<string, unknown>; localStorage.removeItem("dm_pending_studio"); } } catch { /* ignore */ }
  if (pendingStudio) {
    const P = pendingStudio;
    hand(where, "Wo", P["where"]); hand(when, "Wann", P["when"]); hand(who, "Wer", P["who"]); hand(what, "Was passiert", P["what"]);
    hand(form, "Form", P["form"]); hand(structure, "Struktur", P["structure"]); hand(persp, "Perspektive", P["perspective"]);
    hand(rhythm, "Rhythmus", P["rhythm"]); hand(varianz, "Varianz", P["varLevel"]); hand(mode, "Modus", P["mode"]);
    hand(tone, "Ton", P["tone"]); hand(markov, "Markov", P["markovMode"]); hand(archA, "Archetyp A", P["archetypeA"]);
    hand(archB, "Archetyp B", P["archetypeB"]); hand(disruptor, "Disruptor", P["disruptor"]); hand(instab, "Instabilität", P["instability"]);
    const emp = P["emphasis"] as Record<string, number> | undefined;
    if (emp) {
      wWo.value = String(emp.wo ?? 0); wWann.value = String(emp.wann ?? 0);
      wWer.value = String(emp.wer ?? 0); wWas.value = String(emp.was ?? 0);
      for (const w of [wWo, wWann, wWer, wWas]) uebergeben.add(w.id);
    }
    if (P["bank"]) {
      saveBank(P["bank"] as never); saveActiveBankLabel("Wahrnehmung (Omnikognition)");
      if (!preset.querySelector('option[value="__omni__"]')) {
        const o = document.createElement("option"); o.value = "__omni__"; o.textContent = "Wahrnehmung (Omnikognition)"; preset.insertBefore(o, preset.firstChild);
      }
      preset.value = "__omni__";
    }
  } else if (!studioSchonGewuerfelt) {
    // Zufallsstart: alle Regler würfeln (gesperrte bleiben; kein dispatch, generate() folgt am Ende).
    // NUR beim ersten Aufbau je Sitzung — mountStudio läuft bei jedem Tab-Wechsel erneut,
    // und ein Neuwürfeln dort zerstört jeden Vergleichslauf (Ton sprang von Nüchtern
    // auf Hoffnungsvoll, Rhythmus von Fraktur auf Klar).
    ROLL_SELECTS.forEach((s) => { if (!locked.has(s.id) && s.options.length) s.selectedIndex = Math.floor(Math.random() * s.options.length); });
    studioSchonGewuerfelt = true;
  } else {
    // Rückkehr in den Tab: zuletzt gewählte Reglerstellung wiederherstellen.
    //
    // ERST DAS PRESET, DANN DIE REGLER — dieselbe Reihenfolge wie im einfachen
    // Kopf, und aus demselben Grund. Ein Preset bringt eigene Einstellungen mit
    // und setzt sie beim Wechsel, darunter die FORM.
    //
    // Gemeldet: „Wenn ich in einfach Reim wähle, soll auch im Studio Reim
    // eingestellt sein." Es war umgekehrt richtig gesetzt und wurde hier wieder
    // überschrieben: Der Block darunter kam NACH der Schleife und warf ein
    // change-Ereignis, worauf das Preset seine eigene Form durchsetzte. Der
    // Fehler steckte in der Reparatur von 4.316.0 — sie hat den Rückkanal
    // geschlossen und dabei die Reihenfolge verdreht.
    // Das PRESET braucht mehr als eine Zuweisung.
    //
    // Gemeldet: Würfelt man im Schaltplan „Alles würfeln", passiert im Studio
    // nichts. Der Wurf kam durchaus an — aber `preset.value = x` laedt keine
    // Wortbank; das geschieht erst im change-Handler. Das Auswahlfeld zeigte
    // also den Wurf, die Bank blieb die alte, und eine vorher getroffene
    // Mehrfachauswahl stand weiter in `multiIds`. Studio und Plan sagten
    // Verschiedenes, weil nur die Haelfte des Weges gegangen wurde.
    const pv = studioReglerStand[preset.id];
    if (pv !== undefined && pv !== MULTI_ID && pv !== AUTOMIX_ID
      && Array.from(preset.options).some((o) => o.value === pv)) {
      // Eine alte Mehrfachauswahl muss weichen: Sonst zeigte die Kopfzeile
      // weiter die Mischung, waehrend das Feld ein einzelnes Preset fuehrt.
      if (multiIds.length) { multiIds = []; saveMulti(); }
      preset.value = pv;
      preset.dispatchEvent(new Event("change"));
    }
    // Und JETZT die Regler — sie haben das letzte Wort.
    for (const s of ROLL_SELECTS) { const v = studioReglerStand[s.id]; if (v !== undefined && Array.from(s.options).some((o) => o.value === v)) s.value = v; }
  }
  restoreLocked();
  // Der Zufallsstart würfelt die Form ohne change-Ereignis. Bei gewählter
  // Gattung muss sie auf Prosa bleiben, und der einfache Kopf muss zeigen,
  // was wirklich steht — beim Öffnen war „Prosa" gedrückt, eingestellt war
  // „Multi-Shot" (gefunden beim Prüfen von 4.383.0).
  if (istGattung() && !locked.has(form.id) && !gattungsForm(form.value)) form.value = "prose";
  zeigeSchloesser();
  lenGrenzeMalen();
  // Reglerstand festhalten, damit die Rückkehr in den Tab ihn wiederherstellen kann
  // Die Schieber gehören in denselben Merkzettel: Sonst käme ein Wurf, der im
  // Reiter Diagnose gefallen ist, beim Zurückwechseln nur zur Hälfte an.
  const ROLL_RANGES: HTMLInputElement[] = [lenSlider, novSlider, surpSlider, wWo, wWann, wWer, wWas];
  // Die vier W gehören seit 4.294.0 dazu. Gemeldet: „Material, Vier W werden
  // nicht gewürfelt bei Alles würfeln." Sie werden jetzt auch im Reiter
  // Diagnose gewürfelt — und damit dieser Wurf beim Zurückwechseln ankommt,
  // muss der Merkzettel sie kennen. Nebeneffekt, der lange fällig war: Der
  // Kontext überlebt jetzt einen Reiterwechsel auch ohne „Kontext merken".
  const ROLL_TEXTE: HTMLInputElement[] = [where, when, who, what];
  const merkeRegler = (): void => {
    for (const s of ROLL_SELECTS) studioReglerStand[s.id] = s.value;
    for (const r of [...ROLL_RANGES, ...ROLL_TEXTE]) studioReglerStand[r.id] = r.value;
  };
  ROLL_SELECTS.forEach((s) => s.addEventListener("change", () => { studioReglerStand[s.id] = s.value; }));
  [...ROLL_RANGES, ...ROLL_TEXTE].forEach((r) => r.addEventListener("input", () => { studioReglerStand[r.id] = r.value; }));
  for (const r of ROLL_RANGES) { const v = studioReglerStand[r.id]; if (v !== undefined && !uebergeben.has(r.id)) { r.value = v; r.dispatchEvent(new Event("input")); } }
  for (const r of ROLL_TEXTE) { const v = studioReglerStand[r.id]; if (v !== undefined && v !== "" && !uebergeben.has(r.id)) r.value = v; }
  updHints(); ctxSichern();
  merkeRegler();
  // Der Schaltplan im Reiter Diagnose liest diesen Stand. Geschrieben wird bei
  // JEDER Änderung, nicht erst beim Erzeugen: Sonst zeigte der Plan, was beim
  // vorletzten Text galt, und wäre damit genau die Rateei, die er abstellen soll.
  // Vier Werte stehen nicht in `einstellungen()`, gehören aber in den Plan:
  // Sie steuern nicht den Satzbau, sondern die AUSWAHL unter den Fassungen
  // (Neuheit, Überraschung) und die Umwelt. Gemeldet wurde ein verwandter Fall:
  // „Bei Länge ist das Schloss gesetzt, wird aber nicht angezeigt."
  const anlageSichern = (): void => saveAnlage({
    regler: {
      ...einstellungen(),
      umwelt: umweltIn.value, umweltWirkung: umweltSel.value,
      gewicht: [wWo.value, wWann.value, wWer.value, wWas.value].join("/"),
      novelty: novSlider.value, surprise: surpSlider.value,
    },
    w4: { where: where.value, when: when.value, who: who.value, what: what.value },
    zeit: new Date().toISOString(),
    quelle: letzteQuelle,
  });
  ROLL_SELECTS.forEach((s) => s.addEventListener("change", anlageSichern));
  [where, when, who, what, umweltIn, novSlider, surpSlider, lenSlider, wWo, wWann, wWer, wWas].forEach((i) => i.addEventListener("input", anlageSichern));
  umweltSel.addEventListener("change", anlageSichern);
  welt.addEventListener("change", anlageSichern);
  anlageSichern();
  // Schlösser haben Übergabewerte überschrieben? Hinweis mit Sofortlösung zeigen.
  const blocked = handedOver.filter((h) => locked.has(h.el.id) && h.el.value !== h.want);
  if (blocked.length) {
    const names = blocked.map((b) => b.label).join(", ");
    const applyBtn = button("Schlösser öffnen und übernehmen");
    applyBtn.addEventListener("click", () => {
      for (const b of blocked) { locked.delete(b.el.id); delete lockVals[b.el.id]; b.el.value = b.want; }
      saveLocks(); saveLockVals();
      Object.keys(lockPainters).forEach((id) => (lockPainters[id] || []).forEach((m) => m.paint())); updOeffnen();
      lockBar.remove(); updHints(); renderPresetChecks(); generate();
    });
    const closeBtn = el("button", { class: "x", type: "button", "aria-label": "Hinweis schließen" }, "✕");
    closeBtn.addEventListener("click", () => lockBar.remove());
    lockBar.append(
      el("span", {}, `🔒 Übernahme unvollständig: ${blocked.length === 1 ? "Ein Feld wurde" : blocked.length + " Felder wurden"} nicht übernommen, weil das Schloss geschlossen ist — ${names}.`),
      applyBtn, closeBtn);
    wrap.insertBefore(lockBar, wrap.firstChild);
  }
  lenVal.textContent = lenSlider.value;
  updNovVal(); updSurpVal(); rangeVal.textContent = "#" + rangeSlider.value;   // Anzeigen nach restoreLocked nachziehen
  updEmphVis();
  applyStoryFont(out, fontSel.value, parseFloat(sizeSlider.value));
  if (!pendingStudio) { if (preset.value === KI_PRESET_ID) kiAnwenden(); else if (preset.value === AUTOMIX_ID) { saveBank(buildAutoMixBank()); saveActiveBankLabel("Auto-Mix"); } else { const first = getAllPresets()[preset.value]; if (first) { saveBank(first.bank); saveActiveBankLabel(first.label || preset.value); } } }
  // Mehrfach-Preset-Auswahl nach Neustart wiederherstellen (Merge-Bank + Dropdown-Zustand)
  if (multiIds.length >= 2) { ensureMultiOption(); preset.value = MULTI_ID; applyMulti(); }
  kiStatusMalen();
  renderPresetChecks();
  updHints();
  requestAnimationFrame(positionArrows);
  let pendingText = "";
  try { pendingText = localStorage.getItem("dm_pending_text") || ""; localStorage.removeItem("dm_pending_text"); } catch { /* ignore */ }
  if (pendingText.trim()) {
    out.textContent = pendingText;
    nachTextwechsel();
    merkeText(pendingText, false);
    renderKling(readInput().form, pendingText);
    refreshFeeds();
  } else if (textBleibt) {
    // 4.394.1, gemeldet: Wer aus der Werkstatt (oder einem anderen Reiter)
    // ins Studio zurückging, bekam sofort eine NEUE Geschichte — dabei wollte
    // er die Einstellungen prüfen oder den Urtext lesen, an dem die Werkstatt
    // gearbeitet hat. Bei der Rückkehr steht deshalb der letzte Studiotext
    // wieder da, mitsamt Bearbeitungen; neu erzeugt wird erst auf Knopfdruck.
    // Beim ersten Aufbau der Sitzung und nach einer Übergabe mit neuen
    // Einstellungen wird weiter erzeugt — dort ist ein neuer Text gewollt.
    // Das Wiederherstellen hat verzögerte Läufe angestoßen — die Textlänge
    // und die vier Gewichte warten je 180 ms und erzeugen dann neu (die Länge
    // fand die Prüfbank). Beide fallen weg.
    clearTimeout(emphTimer); clearTimeout(lenTimer);
    generateStumm = false;
    out.textContent = letzterStudioText;
    baseText = letzterStudioText;
    nachTextwechsel();
    renderKling(readInput().form, letzterStudioText);
    refreshFeeds();
  } else {
    generate();
  }
}
