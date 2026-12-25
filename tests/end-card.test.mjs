import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CONFIDENCE, END_CARD_MODES, EVENT_TYPES, MODULE_ID, SETTINGS, SIDES, SOURCE_KINDS, VISIBILITY } from "../scripts/constants.js";

const english = JSON.parse(readFileSync(new URL("../lang/en.json", import.meta.url), "utf8"));
const german = JSON.parse(readFileSync(new URL("../lang/de.json", import.meta.url), "utf8"));
const settings = new Map();
let lang = "en";
const posted = [];

globalThis.game = {
  user: { id: "gm", isGM: true },
  i18n: { lang: "en", localize: (key) => (lang === "de" ? german : english)[key] ?? key },
  modules: { get: () => ({ title: "Combat Log & Stats" }) },
  settings: { get: (moduleId, key) => settings.get(`${moduleId}.${key}`), register: () => {} }
};
globalThis.Hooks = { on: () => {}, off: () => {} };
globalThis.foundry = { applications: { api: { ApplicationV2: class { async close() {} } } } };
globalThis.ChatMessage = {
  getWhisperRecipients: () => [{ id: "gm" }, { id: "gm2" }],
  create: async (data) => {
    posted.push(data);
    return data;
  }
};

const { applyShareChoice, buildEndCard, endCardData, endCardHighlights, endCardLines, needsShareChoice, postEndCard, renderEndCardHtml, shareChoiceHtml, shareEndCard, worthACard } = await import("../scripts/services/end-card-service.js");
const { playerShareSettings } = await import("../scripts/services/player-view-service.js");
const { PlayerReportService } = await import("../scripts/services/player-report-service.js");
const { CombatStatsService } = await import("../scripts/services/stats-service.js");

const START = "2026-11-14T19:00:00.000Z";
const at = (ms) => new Date(new Date(START).getTime() + ms).toISOString();

// Aria and Bram against a goblin boss: Aria hits for 30, Bram for 9, a crit and a fumble, Bram goes down, one heal.
function fightLog({ hidden = false, share = {} } = {}) {
  const base = (id, type, ms, extra = {}) => ({ id, type, createdAt: at(ms), round: 1, confidence: CONFIDENCE.SAFE, visibility: VISIBILITY.PUBLIC, source: { kind: SOURCE_KINDS.CHAT_MESSAGE, id }, data: {}, ...extra });
  const log = {
    id: "fight-1",
    title: "Goblin ambush",
    status: "ended",
    systemId: "dnd5e",
    startedAt: START,
    endedAt: at(600000),
    participants: [
      { combatantId: "aria", actorUuid: "Actor.aria", name: "Aria", side: SIDES.FRIENDLY },
      { combatantId: "bram", actorUuid: "Actor.bram", name: "Bram", side: SIDES.FRIENDLY },
      { combatantId: "boss", actorUuid: "Actor.boss", name: "Goblin Boss", side: SIDES.HOSTILE, hidden }
    ],
    events: [
      base("e0", EVENT_TYPES.COMBAT_STARTED, 0),
      base("e1", EVENT_TYPES.ROUND_CHANGED, 1000),
      base("d1", EVENT_TYPES.DAMAGE_APPLIED, 60000, { combatantId: "aria", data: { amount: 30, targetCombatantId: "boss", targetDowned: true } }),
      base("d2", EVENT_TYPES.DAMAGE_APPLIED, 120000, { combatantId: "bram", data: { amount: 9, targetCombatantId: "boss" } }),
      base("d3", EVENT_TYPES.DAMAGE_APPLIED, 180000, { combatantId: "boss", data: { amount: 50, targetCombatantId: "bram", targetDowned: true } }),
      base("h1", EVENT_TYPES.HEALING_APPLIED, 240000, { combatantId: "aria", data: { amount: 7, targetCombatantId: "bram" } }),
      base("r1", EVENT_TYPES.ROLL_ATTACK, 61000, { combatantId: "aria", type: EVENT_TYPES.ROLL_ATTACK, data: { isCritical: true } }),
      base("r2", EVENT_TYPES.ROLL_ATTACK, 121000, { combatantId: "bram", type: EVENT_TYPES.ROLL_ATTACK, data: { isFumble: true } }),
      base("e9", EVENT_TYPES.ROUND_CHANGED, 300000, { round: 3 }),
      base("end", EVENT_TYPES.COMBAT_ENDED, 600000, { round: 3 })
    ],
    shareSettings: share
  };
  log.computed = CombatStatsService.compute(log);
  return log;
}

test("the card tells rounds, top damage, crits and fumbles, who went down and healing", () => {
  const data = endCardData(fightLog().computed, { durationMs: 600000 });
  assert.equal(data.rounds, 3);
  assert.deepEqual(data.top, { name: "Aria", amount: 30 });
  assert.equal(data.crits, 1);
  assert.equal(data.fumbles, 1);
  assert.deepEqual(data.downed, ["Bram"]);
  assert.equal(data.defeated, 1);
  assert.equal(data.healing, 7);
  assert.equal(data.quiet, false);

  const lines = endCardLines(data, "dnd5e");
  assert.equal(lines[0], "Lasted 3 rounds, 10m 0s.");
  assert.ok(lines.includes("Top damage: Aria with 30"));
  assert.ok(lines.includes("1 critical hit, 1 fumble"));
  assert.ok(lines.includes("Dropped to 0 HP: Bram"));
  assert.ok(lines.includes("1 enemy defeated"));
  assert.ok(lines.includes("Healing: 7 HP"));
});

test("a long list of names is cut, Crucible and German use their own words", () => {
  const data = { rounds: 2, durationMs: 0, top: null, crits: 0, fumbles: 0, downed: ["A", "B", "C", "D", "E", "F"], downedCount: 6, defeated: 0, healing: 12, quiet: false };
  const lines = endCardLines(data, "crucible");
  assert.ok(lines.includes("Went down: A, B, C, D and 2 more"));
  assert.ok(lines.includes("Health restored: 12"));
  lang = "de";
  try {
    assert.equal(endCardLines(data, "dnd5e")[0], "Dauer: 2 Runden.");
    assert.ok(endCardLines(data, "dnd5e").includes("Auf 0 TP gefallen: A, B, C, D und 2 weitere"));
  } finally {
    lang = "en";
  }
});

test("a fight nobody played gets no card, a quiet one longer than a round does", () => {
  const empty = endCardData({ summary: { rounds: 1 }, byCombatant: [] });
  assert.equal(empty.quiet, true);
  assert.equal(worthACard(empty), false);
  assert.equal(worthACard(endCardData({ summary: { rounds: 4 }, byCombatant: [] })), true);
  assert.equal(endCardLines(endCardData({ summary: { rounds: 4 }, byCombatant: [] }))[1], "Not much happened.");
});

test("the html escapes names and carries the button to the full report", () => {
  const html = renderEndCardHtml(endCardData({ summary: { rounds: 2 }, byCombatant: [{ name: "<b>Evil</b>", side: SIDES.FRIENDLY, damageAppliedNet: 5 }] }), { title: "A & B", logId: "log-7" });
  assert.ok(html.includes("Fight over: A &amp; B"));
  assert.ok(html.includes("&lt;b&gt;Evil&lt;/b&gt;"));
  assert.ok(!html.includes("<b>Evil"));
  assert.ok(html.includes('data-scls-log-id="log-7"'));
});

test("the GM card is a whisper to the GMs with the log in its flags", async () => {
  posted.length = 0;
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
  const message = await postEndCard(fightLog(), { mode: END_CARD_MODES.GM });
  assert.ok(message);
  assert.deepEqual(posted[0].whisper, ["gm", "gm2"]);
  assert.equal(posted[0].flags[MODULE_ID].endCard.logId, "fight-1");
  assert.ok(posted[0].content.includes("Top damage: Aria with 30"));
  assert.ok(posted[0].content.includes("1 enemy defeated"));
});

test("the card for everyone is public and shows nothing hidden combatants did", async () => {
  posted.length = 0;
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
  // The boss is hidden: its damage to Bram and the defeat leave the player view.
  const log = fightLog({ hidden: true });
  await postEndCard(log, { mode: END_CARD_MODES.EVERYONE });
  assert.deepEqual(posted[0].whisper, []);
  const text = posted[0].content;
  assert.ok(!text.includes("Top damage"), "hits on a hidden combatant are not part of the player view either");
  assert.ok(!text.includes("Goblin Boss"));
  assert.ok(!/Dropped to 0 HP: Bram/.test(text), "damage by a hidden combatant is not part of the player view");
});

test("everyone falls back to the GM whisper while player reports are off, off posts nothing", async () => {
  posted.length = 0;
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, false);
  await postEndCard(fightLog(), { mode: END_CARD_MODES.EVERYONE });
  assert.deepEqual(posted[0].whisper, ["gm", "gm2"]);
  assert.equal(await postEndCard(fightLog(), { mode: END_CARD_MODES.OFF }), null);
  assert.equal(posted.length, 1);
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
});

test("the card counts the party only: enemy crits, damage and healing stay out", () => {
  const computed = {
    summary: { rounds: 2, enemiesDefeated: 0, netHealingApplied: 99 },
    bySide: [{ id: SIDES.FRIENDLY, healingNet: 4 }, { id: SIDES.HOSTILE, healingNet: 50 }],
    byCombatant: [
      { name: "Aria", side: SIDES.FRIENDLY, damageAppliedNet: 10, crits: 1, fumbles: 0, downed: 0, healingNet: 4 },
      { name: "Ogre", side: SIDES.HOSTILE, damageAppliedNet: 80, crits: 3, fumbles: 2, downed: 0, healingNet: 50 }
    ]
  };
  const players = endCardData(computed);
  assert.deepEqual(players.top, { name: "Aria", amount: 10 });
  assert.equal(players.crits, 1);
  assert.equal(players.fumbles, 0);
  assert.equal(players.healing, 4);
  assert.deepEqual(endCardData(computed, { durationMs: 5 }).durationMs, 5);
});

const hpEvent = (id, ms, combatantId, oldValue, newValue, extra = {}) => ({
  id, type: EVENT_TYPES.RESOURCE_DELTA, createdAt: at(ms), round: 1, confidence: CONFIDENCE.PROBABLE, visibility: VISIBILITY.PUBLIC, combatantId,
  data: { resourcePath: "system.attributes.hp.value", oldValue, newValue, delta: newValue - oldValue, interpretedAs: newValue < oldValue ? "damage" : "healing", targetCombatantId: combatantId, ...extra }
});

test("the biggest single hit names who, how much and with what, party only", () => {
  const log = fightLog();
  log.events.push({ ...log.events.find((event) => event.id === "d1"), id: "d4", combatantId: "bram", data: { amount: 31, targetCombatantId: "boss", actionName: "Fireball" } });
  log.events.push({ ...log.events.find((event) => event.id === "d3"), id: "d5", data: { amount: 90, targetCombatantId: "aria" } });
  const result = endCardHighlights(log.events, log.participants);
  assert.deepEqual(result.biggestHit, { name: "Bram", amount: 31, action: "Fireball" });
  assert.deepEqual(endCardHighlights([], []), { biggestHit: null, closeCall: null });
  const lines = endCardLines(endCardData(log.computed, { highlights: result }), "dnd5e");
  assert.ok(lines.includes("Biggest hit: Bram with 31 (Fireball)"));
  assert.ok(endCardLines(endCardData(log.computed, { highlights: { biggestHit: { name: "A", amount: 4, action: "" }, closeCall: null } })).includes("Biggest hit: A with 4"));
});

test("the closest call is a hero who went down and came back, or one who stayed up with few hit points left", () => {
  const log = fightLog();
  assert.deepEqual(endCardHighlights(log.events, log.participants).closeCall, { name: "Bram", kind: "back" }, "Bram dropped and was healed");
  const events = [hpEvent("a", 1000, "aria", 20, 6), hpEvent("b", 2000, "bram", 20, 9)];
  const none = endCardHighlights(events, log.participants);
  assert.equal(none.closeCall, null, "without the maximum hit points nothing counts as close");
  const low = endCardHighlights(events, log.participants, { maxHp: (id) => (id === "aria" ? 20 : 40) });
  assert.deepEqual(low.closeCall, { name: "Aria", kind: "low", hp: 6 });
  const text = endCardLines(endCardData(log.computed, { highlights: low }), "dnd5e");
  assert.ok(text.includes("Closest call: Aria was down to 6 HP"));
  assert.ok(endCardLines(endCardData(log.computed, { highlights: low }), "crucible").includes("Closest call: Aria was down to 6 health"));
  // Enemies never count as the closest call.
  assert.equal(endCardHighlights([hpEvent("c", 1, "boss", 30, 1)], log.participants, { maxHp: () => 30 }).closeCall, null);
});

test("hits from ignored, undone, unclear or morale events do not count, German texts exist", () => {
  const log = fightLog();
  const hit = (id, extra) => ({ ...log.events.find((event) => event.id === "d1"), id, data: { amount: 99, targetCombatantId: "boss" }, ...extra });
  const events = [hit("x1", { ignored: true }), hit("x2", { confidence: CONFIDENCE.UNCLEAR }), hit("x3", { data: { amount: 99, targetCombatantId: "boss", reversed: true } }), hit("x4", { data: { amount: 99, targetCombatantId: "boss", pool: "morale" } })];
  assert.equal(endCardHighlights(events, log.participants).biggestHit, null);
  for (const key of ["BiggestHit", "BiggestHitWith", "CloseBack", "CloseLow", "Share", "Shared"]) {
    assert.ok(german[`SCLS.EndCard.${key}`], key);
    assert.ok(!/[;]| - | – /.test(german[`SCLS.EndCard.${key}`] + english[`SCLS.EndCard.${key}`]), key);
  }
});

test("the GM card carries a share button, the public card does not and says nothing the player view hides", async () => {
  posted.length = 0;
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
  await postEndCard(fightLog(), { mode: END_CARD_MODES.GM });
  assert.ok(posted[0].content.includes("scls-endcard__share"));
  assert.ok(posted[0].content.includes("Biggest hit: Aria with 30"));
  assert.ok(posted[0].content.includes("went down and got back up"));
  posted.length = 0;
  await postEndCard(fightLog(), { mode: END_CARD_MODES.EVERYONE });
  assert.ok(!posted[0].content.includes("scls-endcard__share"));
  const shared = renderEndCardHtml(endCardData({ summary: { rounds: 2 }, byCombatant: [] }), { logId: "l", shareable: true, shared: true });
  assert.ok(/scls-endcard__share"[^>]* disabled/.test(shared));
  assert.ok(shared.includes("Shared with players"));
});

test("sharing posts a public card from the player view: hidden combatants, enemy numbers and detail follow the share mode", async () => {
  posted.length = 0;
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
  const message = await shareEndCard(fightLog({ hidden: true }));
  assert.deepEqual(posted[0].whisper, []);
  assert.equal(posted[0].flags[MODULE_ID].endCard.sharedByGm, true);
  const text = message.content;
  assert.ok(!text.includes("Goblin Boss"));
  assert.ok(!text.includes("Biggest hit: Aria"), "the hit on the hidden boss is not part of the player view");
  assert.ok(!text.includes("scls-endcard__share"));
  // Summary only tells no single hits.
  posted.length = 0;
  const summary = await shareEndCard(fightLog({ share: { shareMode: "summaryOnly" } }));
  assert.ok(!summary.content.includes("Biggest hit"));
  assert.ok(!summary.content.includes("Closest call"));
  assert.ok(summary.content.includes("Top damage: Aria with 30"));
  const full = await shareEndCard(fightLog({ share: { shareMode: "fullVisibleRecap" } }));
  assert.ok(full.content.includes("Biggest hit: Aria with 30"));
  // Player reports off: nothing is shared.
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, false);
  posted.length = 0;
  assert.equal(await shareEndCard(fightLog()), null);
  assert.equal(posted.length, 0);
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
});

test("a fight on GM only asks what to share, any other detail shares directly", () => {
  settings.set(`${MODULE_ID}.${SETTINGS.DEFAULT_SHARE_MODE}`, "gmOnly");
  assert.equal(needsShareChoice(fightLog({ share: { shareMode: "gmOnly" } })), true);
  assert.equal(needsShareChoice(fightLog()), true, "no saved detail and no default");
  assert.equal(needsShareChoice(fightLog({ share: { shareMode: "summaryOnly" } })), false);
  settings.set(`${MODULE_ID}.${SETTINGS.DEFAULT_SHARE_MODE}`, "fullVisibleDpr");
  assert.equal(needsShareChoice(fightLog({ share: { shareMode: "gmOnly" } })), false, "the module default is a choice already");
  settings.set(`${MODULE_ID}.${SETTINGS.DEFAULT_SHARE_MODE}`, "gmOnly");
  const html = shareChoiceHtml();
  assert.ok(/value="summary" checked/.test(html), "the summary is preselected");
  assert.ok(html.includes("Share the full recap"));
  for (const key of ["Intro", "Summary", "SummaryHint", "Recap", "RecapHint", "Confirm", "Title"]) {
    assert.ok(german[`SCLS.EndCard.Choice${key}`] && english[`SCLS.EndCard.Choice${key}`], key);
    assert.ok(!/[;]| - | – /.test(german[`SCLS.EndCard.Choice${key}`] + english[`SCLS.EndCard.Choice${key}`]), key);
  }
});

test("the choice is saved with the fight: card, player view and reports agree, nothing more is opened", async () => {
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
  settings.set(`${MODULE_ID}.${SETTINGS.DEFAULT_SHARE_MODE}`, "gmOnly");
  const reports = new PlayerReportService();

  const summaryLog = fightLog({ share: { shareMode: "gmOnly" } });
  assert.equal(reports.canShare(summaryLog), false);
  posted.length = 0;
  const summary = await shareEndCard(summaryLog, { choice: "summary" });
  assert.equal(summaryLog.shareSettings.shareMode, "summaryOnly");
  assert.equal(summaryLog.shareSettings.isShared, true);
  assert.equal(summaryLog.shareSettings.includeEnemyStats, false, "enemy numbers stay as the fight had them");
  assert.equal(summaryLog.shareSettings.includeHiddenCombatants, false);
  assert.equal(summaryLog.shareSettings.includePrivateRolls, false);
  assert.equal(summaryLog.shareSettings.includeGMNotes, false);
  assert.ok(summary.content.includes("Top damage: Aria with 30"));
  assert.ok(!summary.content.includes("Biggest hit") && !summary.content.includes("Closest call"));
  assert.equal(summary.flags[MODULE_ID].endCard.choice, "summary");
  assert.equal(playerShareSettings(summaryLog).shareMode, "summaryOnly");
  assert.equal(playerShareSettings(summaryLog).roundLog, false, "players get no single actions afterwards either");
  assert.equal(reports.canShare(summaryLog), true);

  const recapLog = fightLog({ hidden: true, share: { shareMode: "gmOnly" } });
  const recap = await shareEndCard(recapLog, { choice: "recap" });
  assert.equal(recapLog.shareSettings.shareMode, "fullVisibleRecap");
  assert.ok(!recap.content.includes("Goblin Boss"), "hidden combatants stay out of the recap");
  assert.equal(playerShareSettings(recapLog).enemyStats, false);

  const visibleLog = fightLog({ share: { shareMode: "gmOnly" } });
  assert.ok((await shareEndCard(visibleLog, { choice: "recap" })).content.includes("Biggest hit: Aria with 30"));

  // An unknown choice shares nothing and changes nothing.
  const untouched = fightLog({ share: { shareMode: "gmOnly" } });
  posted.length = 0;
  assert.equal(await shareEndCard(untouched, { choice: "everything" }), null);
  assert.equal(posted.length, 0);
  assert.equal(untouched.shareSettings.shareMode, "gmOnly");
  assert.equal(applyShareChoice(null, "summary"), null);

  // Without a choice a fight that has a detail keeps it.
  const keeps = fightLog({ share: { shareMode: "partyDprOnly" } });
  await shareEndCard(keeps);
  assert.equal(keeps.shareSettings.shareMode, "partyDprOnly");
  assert.equal(keeps.shareSettings.isShared, undefined);

  // Player reports off: the choice is not written either.
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, false);
  const off = fightLog({ share: { shareMode: "gmOnly" } });
  assert.equal(await shareEndCard(off, { choice: "summary" }), null);
  assert.equal(off.shareSettings.shareMode, "gmOnly");
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
});

test("the GM card tells about the log outside of combat and opens it, the shared card does not", async () => {
  settings.set(`${MODULE_ID}.${SETTINGS.ENABLE_PLAYER_SHARING}`, true);
  posted.length = 0;
  await postEndCard(fightLog(), { mode: END_CARD_MODES.GM, outside: 3 });
  assert.ok(posted[0].content.replace(/<[^>]+>/g, "").includes("Also tonight outside of fights: 3 entries"));
  assert.ok(posted[0].content.includes("scls-endcard__outside-open"));
  await postEndCard(fightLog(), { mode: END_CARD_MODES.GM, outside: 1 });
  assert.match(posted[1].content.replace(/<[^>]+>/g, ""), /Also tonight outside of fights: 1 entry\.&nbsp;/, "a no-break space keeps the icon with the word");
  await postEndCard(fightLog(), { mode: END_CARD_MODES.GM, outside: 0 });
  assert.ok(!posted[2].content.includes("outside of fights"));
  await postEndCard(fightLog(), { mode: END_CARD_MODES.EVERYONE, outside: 4 });
  assert.ok(!posted[3].content.includes("outside of fights"), "players do not hear about the GM log");
  const shared = await shareEndCard(fightLog({ share: { shareMode: "summaryOnly" } }));
  assert.ok(!shared.content.includes("outside of fights"));
  for (const key of ["OutsideOne", "OutsideOther", "OutsideOpen"]) {
    assert.ok(german[`SCLS.EndCard.${key}`], key);
    assert.ok(!/[;]| - | – /.test(german[`SCLS.EndCard.${key}`] + english[`SCLS.EndCard.${key}`]), key);
  }
});

test("the closest call works with the life points of a system that stores them elsewhere, and every line of the card ends like a sentence", () => {
  const VITALITY = "system.base.resources.vitality";
  const log = {
    id: "log-dsa", systemId: "dsa-41", status: "ended", title: "Ambush", sessionSegments: [],
    participants: [
      { combatantId: "h", actorUuid: "Actor.h", name: "Hero", side: "friendly", finalResources: { [`${VITALITY}.value`]: 7, [`${VITALITY}.max`]: 46 } },
      { combatantId: "f", actorUuid: "Actor.f", name: "Foe", side: "hostile", finalResources: null }
    ],
    events: [
      { id: "e1", type: "resource.delta", round: 1, combatantId: "h", confidence: "safe", data: { delta: -39, oldValue: 46, newValue: 7, resourcePath: `${VITALITY}.value`, interpretedAs: "damage", targetCombatantId: "h", targetDowned: false } },
      { id: "e2", type: "combatant.updated", round: 1, combatantId: "f", confidence: "safe", data: { changed: { defeated: true } } }
    ],
    computed: {}
  };
  log.computed = CombatStatsService.compute(log);
  const data = buildEndCard(log);
  assert.deepEqual(data.closeCall, { name: "Hero", kind: "low", hp: 7 });
  assert.equal(data.defeated, 1);
  const items = renderEndCardHtml(data, { systemId: "dsa-41" }).match(/<li>[^<]+<\/li>/g);
  assert.ok(items.length >= 3 && items.every((item) => item.endsWith(".</li>")), JSON.stringify(items));
});
