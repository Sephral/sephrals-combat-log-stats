import assert from "node:assert/strict";
import { test } from "node:test";
import { CONFIDENCE, EVENT_TYPES } from "../scripts/constants.js";
import { Dsa41SystemAdapter, __test__ } from "../scripts/adapters/dsa41-adapter.js";
import { termKey } from "../scripts/services/system-terms.js";

const adapter = new Dsa41SystemAdapter();

// The system's die and roll class, by name as the adapter reads them
class DSADie {
  constructor(results, extra = {}) {
    this.faces = 20;
    this.denomination = "z";
    this.results = results.map((result, index) => ({ result, active: index === 0 }));
    if (results.length > 1) this.secondRoll = results[1];
    Object.assign(this, extra);
  }
}
class NicerDsaRoll {
  constructor({ dice, total, data = {}, formula = "1dzcc + 0" }) {
    Object.assign(this, { dice, total, data, formula });
  }
}
const attack = (die, total, data = {}) => new NicerDsaRoll({ dice: [new DSADie(die)], total, data: { damage: "1d6+3 + 2", targetActorId: "Scene.s.Token.t.Actor.a", modifiers: [], ...data } });
const message = (flavor, extra = {}) => ({ flavor, content: "", flags: {}, speaker: { scene: "s", token: "k", actor: "h" }, rolls: [], ...extra });

test("an attack is read from the die, the value in the flavor and the target of the roll", () => {
  const roll = attack([9], 9);
  const msg = message("Ziel: Wolf (1)<br>Attacke (28) Erfolg", { rolls: [roll] });
  assert.deepEqual(adapter.classifyRoll(roll, msg), { type: EVENT_TYPES.ROLL_ATTACK, confidence: CONFIDENCE.SAFE });
  const data = adapter.extractRollData(roll, msg);
  assert.equal(data.outcome, "success");
  assert.equal(data.isCritical, false);
  assert.deepEqual(data.targetTokenUuids, ["Scene.s.Token.t"]);
  assert.equal(data.actionName, "Attacke");
  assert.equal(data.lowIsGood, true);
  // 28 is the value the die has to stay under, so 29 with a modifier misses; the words of the flavor are not needed
  const miss = attack([29], 29);
  assert.equal(adapter.extractRollData(miss, message("Attacke (28) irgendwas", { rolls: [miss] })).outcome, "failed");
});

test("a 1 and a 20 are decided by the die, a confirmed one is critical", () => {
  const lucky = attack([1, 5], 1);
  assert.deepEqual([adapter.extractRollData(lucky, message("Attacke (10) Erfolg", { rolls: [lucky] })).isCritical, adapter.extractRollData(lucky, message("Attacke (10) Erfolg", { rolls: [lucky] })).outcome], [true, "success"]);
  const notConfirmed = attack([1, 15], 1);
  assert.equal(adapter.extractRollData(notConfirmed, message("Attacke (10) Erfolg", { rolls: [notConfirmed] })).isCritical, false);
  const botch = attack([20, 18], 20);
  const data = adapter.extractRollData(botch, message("Attacke (10) Misserfolg", { rolls: [botch] }));
  assert.deepEqual([data.isFumble, data.isCritical, data.outcome], [true, false, "failed"]);
  const mild = attack([20, 3], 20);
  assert.equal(adapter.extractRollData(mild, message("Attacke (10) Misserfolg", { rolls: [mild] })).isFumble, false);
});

test("the dice of a confirmation count once", () => {
  const roll = attack([1, 5], 1);
  const data = adapter.extractRollData(roll, message("Attacke (10) Erfolg", { rolls: [roll] }));
  assert.deepEqual(data.dice, [{ faces: 20, results: [1] }]);
});

test("a parry or a dodge is a roll without a damage formula", () => {
  const roll = new NicerDsaRoll({ dice: [new DSADie([10])], total: 10, data: { is3d20Roll: false, mod: 0, skillValue: 7, modifiers: [] }, formula: "1dz + 0" });
  const msg = message("Biss (Parade) (7) Misserfolg", { rolls: [roll] });
  assert.deepEqual(adapter.classifyRoll(roll, msg), { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.SAFE });
  const data = adapter.extractRollData(roll, msg);
  assert.deepEqual([data.defense, data.outcome, data.actionName], ["parry", "failed", "Biss (Parade)"]);
  assert.deepEqual(adapter.extractMessageTargets(msg), { actorUuids: [], tokenUuids: [], names: [] });
  const dodge = message("Ausweichen (9) Erfolg", { rolls: [roll] });
  assert.equal(adapter.extractRollData(roll, dodge).defense, "dodge");
});

test("a check with three dice is a check", () => {
  const roll = new NicerDsaRoll({ dice: [new DSADie([4]), new DSADie([7]), new DSADie([12])], total: 0, data: { is3d20Roll: true }, formula: "1dz + 1dz + 1dz" });
  const msg = message("Sinnenschärfe +0 (7) Erfolg", { rolls: [roll] });
  assert.equal(adapter.classifyRoll(roll, msg).type, EVENT_TYPES.ROLL_CHECK);
});

test("the damage roll and the damage card", () => {
  class Plain { constructor() { Object.assign(this, { formula: "1d6 + 3 + 2", total: 11, dice: [{ faces: 6, results: [{ result: 6 }] }], data: {} }); } }
  Object.defineProperty(Plain, "name", { value: "NicerDsaRoll" });
  const roll = new Plain();
  const msg = message("", { speaker: {}, content: `<div class="damage-roll"><button class="apply-damage-btn" data-damage-total="11" data-target-id="Scene.s.Token.t.Actor.a">Anwenden</button></div>`, rolls: [roll] });
  assert.deepEqual(adapter.classifyRoll(roll, msg), { type: EVENT_TYPES.ROLL_DAMAGE, confidence: CONFIDENCE.SAFE });
  assert.deepEqual(adapter.extractMessageTargets(msg).tokenUuids, ["Scene.s.Token.t"]);
  const applied = {
    speaker: { scene: "s", token: "t", actor: "a" },
    content: `<div class="dsa-damage-taken"><p><strong>Wolf (1)</strong> erleidet 9 SP und 1 Wunde(n).</p><p>Dazu kommen 4 AuP Schaden.</p></div>`
  };
  const [application] = adapter.extractChatApplications(applied);
  assert.deepEqual([application.type, application.amount, application.wounds, application.targetName, application.targetTokenUuid],
    [EVENT_TYPES.DAMAGE_APPLIED, 9, 1, "Wolf (1)", "Scene.s.Token.t"]);
  // English wording and the structured event of newer versions
  const english = { ...applied, content: `<div class="dsa-damage-taken"><p><strong>Wolf (1)</strong> takes 7 HP damage and 0 wound(s).</p></div>` };
  assert.equal(adapter.extractChatApplications(english)[0].amount, 7);
  const withEvent = { ...english, flags: { "dsa-41": { event: { kind: "damageTaken", damage: 5, wounds: 2 } } } };
  assert.deepEqual([adapter.extractChatApplications(withEvent)[0].amount, adapter.extractChatApplications(withEvent)[0].wounds], [5, 2]);
  assert.deepEqual(adapter.extractChatApplications({ content: "hello", flags: {} }), []);
});

test("the structured event of newer versions of the system wins", () => {
  const roll = attack([14], 14);
  roll.data.event = { kind: "rangedAttack", success: false, critical: false, targetActorUuid: "Actor.zz", weapon: { name: "Kurzbogen", type: "rangedWeapon", talent: "Bogen" } };
  const msg = message("anything", { rolls: [roll] });
  const data = adapter.extractRollData(roll, msg);
  assert.deepEqual([data.outcome, data.actionName, data.actionKind], ["failed", "Kurzbogen", "ranged"]);
  assert.deepEqual(adapter.extractMessageTargets(msg).actorUuids, ["Actor.zz"]);
});

test("the damage card takes the speaker of the newest attack at that target", () => {
  const roll = attack([9], 9);
  const attackMessage = { ...message("Attacke (28) Erfolg", { rolls: [roll] }), author: { id: "u" } };
  const damage = { speaker: {}, author: { id: "u" }, flavor: "", flags: {}, rolls: [{ formula: "1d6", total: 4, dice: [], data: {}, constructor: { name: "NicerDsaRoll" } }],
    content: `<button class="apply-damage-btn" data-target-id="Scene.s.Token.t.Actor.a">x</button>` };
  globalThis.game = { messages: { contents: [attackMessage, damage] } };
  try {
    assert.equal(adapter.messageSpeaker(damage).token, "k");
    assert.equal(adapter.messageSpeaker({ ...damage, speaker: { token: "own" } }).token, "own");
  } finally {
    delete globalThis.game;
  }
});

test("the damage taken card is credited to the one who rolled the damage", () => {
  const damage = { speaker: { scene: "s", token: "k", actor: "h" }, flavor: "", flags: {}, rolls: [], content: `<button class="apply-damage-btn" data-target-id="Scene.s.Token.t.Actor.a">x</button>` };
  const other = { ...damage, speaker: { scene: "s", token: "z", actor: "q" }, content: `<button class="apply-damage-btn" data-target-id="Scene.s.Token.other.Actor.b">x</button>` };
  globalThis.game = { messages: { contents: [damage, other] } };
  try {
    assert.equal(adapter.damageSpeaker({ scene: "s", token: "t", actor: "a" }).token, "k");
    assert.equal(adapter.damageSpeaker({ scene: "s", token: "nobody", actor: "x" }), null);
    const card = { speaker: { scene: "s", token: "t", actor: "a" }, content: `<div class="dsa-damage-taken"><p><strong>Wolf</strong> erleidet 4 SP und 0 Wunde(n).</p></div>` };
    assert.equal(adapter.extractChatApplications(card)[0].sourceSpeaker.token, "k");
  } finally {
    delete globalThis.game;
  }
});

test("the original system: a bare actor id and a damage roll without an apply button", () => {
  const roll = attack([9], 9, { targetActorId: "IzKZWwmvQLJKSVSN" });
  const attackMessage = { ...message("Target: Dunchaban<br />Attack (28) Success", { rolls: [roll] }), author: { id: "u" } };
  assert.deepEqual(adapter.extractMessageTargets(attackMessage).actorUuids, ["Actor.IzKZWwmvQLJKSVSN"]);
  class Plain { constructor() { Object.assign(this, { formula: "1d6 + 3 + 2", total: 9, dice: [{ faces: 6, results: [{ result: 4 }] }], data: {} }); } }
  Object.defineProperty(Plain, "name", { value: "NicerDsaRoll" });
  const damage = { speaker: {}, author: { id: "u" }, flavor: "", flags: { "dsa-41": { damageApplied: true } }, content: `<div class="dice-flavor">Target: Dunchaban ibn Yerdawan</div>`, rolls: [new Plain()] };
  globalThis.game = { messages: { contents: [attackMessage, damage] } };
  try {
    assert.deepEqual(adapter.extractMessageTargets(damage).actorUuids, ["Actor.IzKZWwmvQLJKSVSN"]);
    assert.equal(adapter.messageSpeaker(damage).token, "k");
    // the damage counts as melee like its attack, a ranged attack makes ranged damage
    assert.equal(adapter.describeAction(damage).actionKind, "melee");
    attackMessage.rolls[0].data.event = { kind: "rangedAttack", targetActorUuid: "IzKZWwmvQLJKSVSN", weapon: { name: "Kurzbogen", type: "rangedWeapon", talent: "x" } };
    assert.deepEqual([adapter.describeAction(damage).actionKind, adapter.describeAction(damage).actionName], ["ranged", "Kurzbogen"]);
  } finally {
    delete globalThis.game;
  }
});

test("the events of the newer system: damage roll card, damage taken card, undo", () => {
  class Plain { constructor() { Object.assign(this, { formula: "1d6 + 3 + 2", total: 10, dice: [{ faces: 6, results: [{ result: 5 }] }], data: {} }); } }
  Object.defineProperty(Plain, "name", { value: "NicerDsaRoll" });
  const attackMessage = { id: "atk", ...message("Ziel: Wolf (1)<br>Attacke (28) Erfolg", { rolls: [attack([13], 13, { event: { kind: "attack", success: true, critical: false, targetActorUuid: "Scene.s.Token.t.Actor.a", targetValue: 28, weapon: { name: "Kusliker Säbel", type: "melee", talent: "x" } } })] }) };
  const damage = { id: "dmg", speaker: { scene: "s", token: "k", actor: "h" }, flavor: "", content: "x", flags: { "dsa-41": { event: { kind: "damageRoll", targetActorUuid: "Scene.s.Token.t.Actor.a", damage: 10, defenseFor: "atk" } } }, rolls: [new Plain()] };
  globalThis.game = { messages: { contents: [attackMessage, damage], get: (id) => [attackMessage, damage].find((m) => m.id === id) } };
  try {
    assert.deepEqual(adapter.classifyRoll(damage.rolls[0], damage), { type: EVENT_TYPES.ROLL_DAMAGE, confidence: CONFIDENCE.SAFE });
    assert.deepEqual(adapter.extractMessageTargets(damage).tokenUuids, ["Scene.s.Token.t"]);
    const data = adapter.extractRollData(damage.rolls[0], damage);
    assert.deepEqual([data.actionName, data.actionKind], ["Kusliker Säbel", "melee"]);
    // a defense card names the attack it answers, a fumble and a missing defense are no checks
    const parry = new NicerDsaRoll({ dice: [new DSADie([10])], total: 10, data: { event: { kind: "parry", success: false, defenseFor: "atk", weapon: { name: "Biss", type: "creature", talent: "creature" } } }, formula: "1dz" });
    assert.deepEqual(adapter.classifyRoll(parry, message("x", { rolls: [parry] })), { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.SAFE });
    assert.equal(adapter.extractRollData(parry, message("x", { rolls: [parry] })).outcome, "failed");
    const noDefense = new NicerDsaRoll({ dice: [], total: 0, data: { event: { kind: "noDefense", defenseFor: "atk" } }, formula: "0" });
    assert.equal(adapter.classifyRoll(noDefense, message("x", { rolls: [noDefense] })).type, EVENT_TYPES.ROLL_OTHER);
  } finally {
    delete globalThis.game;
  }
  const taken = { speaker: { scene: "s", token: "t", actor: "a" }, content: `<div class="dsa-damage-taken"><p><strong>Wolf (1)</strong> erleidet 8 SP und 1 Wunde(n).</p></div>`,
    flags: { "dsa-41": { event: { kind: "damageTaken", actorUuid: "Scene.s.Token.t.Actor.a", damage: 8, wounds: 1 } } } };
  const [application] = adapter.extractChatApplications(taken);
  assert.deepEqual([application.amount, application.wounds, application.targetTokenUuid], [8, 1, "Scene.s.Token.t"]);
  assert.equal(adapter.readUndo({}, { flags: { "dsa-41": { damageUndone: true } } }), true);
  assert.equal(adapter.readUndo({}, { flags: { "dsa-41": { damageUndo: {} } } }), false);
  assert.equal(adapter.readUndo({}, {}), false);
});

test("vitality and the danger bar", () => {
  const actor = (value, extra = {}) => ({ system: { base: { resources: { vitality: { value, max: 40 } } } }, ...extra });
  assert.deepEqual(adapter.readVitals(actor(25)), { hp: 25, max: 40, down: false });
  assert.equal(adapter.readVitals(actor(0)).down, true);
  assert.equal(adapter.readVitals(actor(5, { statuses: new Set(["kampfunfaehig"]) })).down, true);
  assert.equal(adapter.readVitals({ system: {} }), null);
  assert.deepEqual(adapter.getResourcePaths(), ["system.base.resources.vitality.value", "system.base.resources.vitality.max"]);
  // No LeP left takes a combatant out of the fight, a lower maximum does not
  assert.equal(adapter.isHitPointPath("system.base.resources.vitality.value"), true);
  assert.equal(adapter.isHitPointPath("system.base.resources.vitality.max"), false);
});

test("the planning phase and second actions are no fighters", () => {
  assert.equal(adapter.isBookkeepingCombatant({ flags: { "dsa-41": { isPlanningPhase: true } } }), true);
  assert.equal(adapter.isBookkeepingCombatant({ flags: { "dsa-41": { isSecondActionFor: "abc" } } }), true);
  assert.equal(adapter.isBookkeepingCombatant({ flags: { "dsa-41": { attacks: 1 } } }), false);
  assert.equal(adapter.isBookkeepingCombatant({ flags: {} }), false);
  assert.equal(adapter.isBookkeepingCombatant(null), false);
});

test("hit point wording has its own keys", () => {
  assert.equal(termKey("dsa-41", "SCLS.Danger.Party"), "SCLS.Dsa.Danger.Party");
  assert.equal(termKey("dsa-41", "SCLS.Danger.Label"), "SCLS.Danger.Label");
  assert.equal(termKey("dnd5e", "SCLS.Danger.Party"), "SCLS.Danger.Party");
});

test("target values", () => {
  assert.equal(__test__.targetValueOf("Ziel: Wolf (1)<br>Attacke (28) Erfolg"), 28);
  assert.equal(__test__.targetValueOf("Liskoms Dolch (magisch) (14) + 2 Misserfolg"), 14);
  assert.equal(__test__.targetValueOf("Attacke Erfolg"), null);
  assert.equal(__test__.targetValueOf("x", { data: { skillValue: 7 } }), 7);
});
