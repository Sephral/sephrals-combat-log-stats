// Texts that speak of hit points get their own wording in systems without hit points.
// Crucible has health, wounds, morale and madness: "SCLS.Report.Heal.With" becomes "SCLS.Crucible.Report.Heal.With".
const CRUCIBLE_KEYS = new Set([
  "SCLS.Report.Recap.Healing",
  "SCLS.Report.Recap.PartyDownOne",
  "SCLS.Report.Recap.PartyDownOther",
  "SCLS.Report.Recap.UnclearOne",
  "SCLS.Report.Recap.UnclearOther",
  "SCLS.Report.Count.DownOne",
  "SCLS.Report.Count.DownOther",
  "SCLS.Report.Count.PartyHealing",
  "SCLS.Report.Heal.With",
  "SCLS.Report.Heal.Plain",
  "SCLS.Report.Heal.SelfWith",
  "SCLS.Report.Heal.Self",
  "SCLS.Report.Aftermath.Down",
  "SCLS.Session.Report.Healing",
  "SCLS.Danger.Party",
  "SCLS.EndCard.PartyDown",
  "SCLS.EndCard.Healing",
  "SCLS.EndCard.CloseBack",
  "SCLS.EndCard.CloseLow",
  "SCLS.Export.PartyDown",
  "SCLS.Export.Unclear",
  "SCLS.Warning.UnclearExcludedOne",
  "SCLS.Warning.UnclearExcludedOther",
  "SCLS.Warning.ManualIncludedOne",
  "SCLS.Warning.ManualIncludedOther",
  "SCLS.Label.NoCorrections",
  "SCLS.Label.AutomaticCorrections"
]);

// DSA 4.1 calls its hit points LeP (Lebensenergie). German texts of the other systems say "TP", which in DSA means the
// damage a weapon rolls (Trefferpunkte), so the lines that speak of hit points have their own wording there.
const DSA_KEYS = new Set([
  "SCLS.Report.Recap.Healing",
  "SCLS.Report.Recap.PartyDownOne",
  "SCLS.Report.Recap.PartyDownOther",
  "SCLS.Report.Recap.UnclearOne",
  "SCLS.Report.Recap.UnclearOther",
  "SCLS.Report.Count.DownOne",
  "SCLS.Report.Count.DownOther",
  "SCLS.Report.Count.PartyHealing",
  "SCLS.Report.Heal.With",
  "SCLS.Report.Heal.Plain",
  "SCLS.Report.Heal.SelfWith",
  "SCLS.Report.Heal.Self",
  "SCLS.Report.Down.BySourceWith",
  "SCLS.Report.Down.BySource",
  "SCLS.Report.Down.Plain",
  "SCLS.Report.Aftermath.Down",
  "SCLS.Session.Report.Healing",
  "SCLS.Danger.Party",
  "SCLS.EndCard.PartyDown",
  "SCLS.EndCard.Healing",
  "SCLS.EndCard.CloseLow",
  "SCLS.Export.PartyDown",
  "SCLS.Export.Unclear"
]);

export const DSA_SYSTEM_ID = "dsa-41";

export const CRUCIBLE_SYSTEM_ID = "crucible";

export function isCrucibleLog(logOrSystemId) {
  const systemId = typeof logOrSystemId === "string" ? logOrSystemId : logOrSystemId?.systemId;
  return systemId === CRUCIBLE_SYSTEM_ID;
}

export function termKey(systemId, key) {
  if (systemId === CRUCIBLE_SYSTEM_ID && CRUCIBLE_KEYS.has(key)) return key.replace(/^SCLS\./, "SCLS.Crucible.");
  if (systemId === DSA_SYSTEM_ID && DSA_KEYS.has(key)) return key.replace(/^SCLS\./, "SCLS.Dsa.");
  return key;
}

export const SYSTEM_TERM_KEYS = Object.freeze({
  crucible: Object.freeze(Array.from(CRUCIBLE_KEYS)),
  [DSA_SYSTEM_ID]: Object.freeze(Array.from(DSA_KEYS))
});
