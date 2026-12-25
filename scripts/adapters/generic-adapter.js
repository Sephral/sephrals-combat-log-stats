import { CONFIDENCE, EVENT_TYPES, RESOURCE_INTERPRETATIONS } from "../constants.js";
import { AUTOMATIC_STATUSES, CONTROL_STATUSES } from "../services/event-insights.js";
import { getProperty, numberOrNull } from "../utils.js";

export class GenericSystemAdapter {
  id = "generic";

  getResourcePaths() {
    return ["system.attributes.hp.value", "system.attributes.hp.temp", "system.attributes.hp.tempmax", "system.attributes.hp.max"];
  }

  // The value that takes a combatant down when it reaches 0.
  isHitPointPath(path) {
    return String(path).endsWith("hp.value");
  }

  // Current and maximum hit points of an actor for the danger bar: { hp, max, down }, null when the actor has none.
  readVitals(actor) {
    const hp = numberOrNull(getProperty(actor, "system.attributes.hp.value"));
    const max = numberOrNull(getProperty(actor, "system.attributes.hp.max"));
    if (hp === null || max === null || !(max > 0)) return null;
    return { hp: Math.max(0, hp), max, down: hp <= 0 };
  }

  snapshotResources(actor, resourcePaths = this.getResourcePaths()) {
    const resources = {};
    for (const path of resourcePaths) resources[path] = getProperty(actor, path);
    return resources;
  }

  detectResourceDeltas(before, after, resourcePaths = this.getResourcePaths()) {
    const deltas = [];
    for (const path of resourcePaths) {
      const oldValue = numberOrNull(getProperty(before, path));
      const newValue = numberOrNull(getProperty(after, path));
      if (oldValue === null || newValue === null || oldValue === newValue) continue;
      const delta = newValue - oldValue;
      deltas.push({
        resourcePath: path,
        oldValue,
        newValue,
        delta,
        interpretedAs: this.interpretResourceDelta(path, delta),
        confidence: this.confidenceForResourceDelta(path),
        manualCorrection: false,
        notes: ""
      });
    }
    return deltas;
  }

  interpretResourceDelta(path, delta) {
    if (path.includes("tempmax") || path.endsWith(".max")) return RESOURCE_INTERPRETATIONS.MAX_HP_CHANGE;
    if (path.includes(".temp")) return delta >= 0 ? RESOURCE_INTERPRETATIONS.TEMP_HP_GAIN : RESOURCE_INTERPRETATIONS.TEMP_HP_LOSS;
    if (delta < 0) return RESOURCE_INTERPRETATIONS.DAMAGE;
    if (delta > 0) return RESOURCE_INTERPRETATIONS.HEALING;
    return RESOURCE_INTERPRETATIONS.UNKNOWN;
  }

  confidenceForResourceDelta(path) {
    if (path.includes("hp.value") || path.endsWith(".value")) return CONFIDENCE.PROBABLE;
    if (path.includes("hp.temp") || path.includes("hp.max")) return CONFIDENCE.PROBABLE;
    return CONFIDENCE.UNCLEAR;
  }

  classifyRoll(roll, message) {
    const flavor = String(message?.flavor ?? message?.content ?? "").toLowerCase();
    const formula = String(roll?.formula ?? "").toLowerCase();
    // Many systems name their roll classes (DamageRoll, CheckRoll, Crucible's StandardCheck and AttackRoll).
    const rollClass = rollClassNames(roll);
    if (/damage/.test(rollClass)) return { type: EVENT_TYPES.ROLL_DAMAGE, confidence: CONFIDENCE.PROBABLE };
    if (/initiative/.test(rollClass) || /initiative/.test(flavor)) return { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.PROBABLE };
    if (/attack/.test(rollClass)) return { type: EVENT_TYPES.ROLL_ATTACK, confidence: CONFIDENCE.UNCLEAR };
    // Tests without a d20, such as Crucible's 3d8 checks, must not count as damage.
    if (/check|test|trait|save|skill|d20/.test(rollClass) || hasDifficulty(roll)) return { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.UNCLEAR };
    if (/heal|healing|cure/.test(flavor)) return { type: EVENT_TYPES.ROLL_HEALING, confidence: CONFIDENCE.PROBABLE };
    if (/damage|dmg/.test(flavor)) return { type: EVENT_TYPES.ROLL_DAMAGE, confidence: CONFIDENCE.PROBABLE };
    if (/attack|hit/.test(flavor)) return { type: EVENT_TYPES.ROLL_ATTACK, confidence: CONFIDENCE.UNCLEAR };
    if (/save|saving throw/.test(flavor)) return { type: EVENT_TYPES.ROLL_SAVE, confidence: CONFIDENCE.UNCLEAR };
    if (/check|skill|ability/.test(flavor)) return { type: EVENT_TYPES.ROLL_CHECK, confidence: CONFIDENCE.UNCLEAR };
    // d20 rolls are tests, not damage, also with advantage or disadvantage (2d20kh, 2d20kl). Other dice formulas
    // without a hint may still be damage.
    if (/\d*d20(?!\d)/.test(formula)) return { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.UNCLEAR };
    if (/\d+d\d+/.test(formula)) return { type: EVENT_TYPES.ROLL_DAMAGE, confidence: CONFIDENCE.UNCLEAR };
    return { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.UNCLEAR };
  }

  // Systems without known flags only offer the flavor text as action name.
  describeAction(message) {
    const flavor = String(message?.flavor ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return { actionName: flavor.length <= 60 ? flavor : "", actionKind: "other" };
  }

  registerSystemHooks() {}

  // The rolls of a chat message. Modules that keep a card's rolls elsewhere (Ready Set Roll in dnd5e) are read by the
  // system adapter.
  messageRolls(message) {
    return Array.from(message?.rolls ?? []);
  }

  // Whether an update of a chat message brought other rolls.
  rollsChanged(changed) {
    return Array.isArray(changed?.rolls);
  }

  // Conditions one combatant puts on another and states the system sets on its own.
  controlStatuses() {
    return CONTROL_STATUSES;
  }

  automaticStatuses() {
    return AUTOMATIC_STATUSES;
  }

  extractRollData(roll, message = null, classification = null) {
    const targets = this.extractMessageTargets(message);
    const type = (classification ?? this.classifyRoll(roll, message))?.type;
    return {
      ...this.describeAction(message),
      formula: String(roll?.formula ?? ""),
      total: numberOrNull(roll?.total),
      dice: Array.from(roll?.dice ?? []).map((die) => ({ faces: die.faces, results: (die.results ?? []).map((result) => result.result) })),
      ...criticalFlags(roll, type),
      targetActorUuids: targets.actorUuids,
      targetTokenUuids: targets.tokenUuids,
      targetNames: targets.names
    };
  }

  extractMessageTargets(message) {
    const targets = { actorUuids: new Set(), tokenUuids: new Set(), names: new Set() };
    collectTargetsFromValue(message?.flags ?? {}, targets, "flags");
    collectTargetsFromValue(message?.speaker ?? {}, targets, "speaker");
    return {
      actorUuids: Array.from(targets.actorUuids),
      tokenUuids: Array.from(targets.tokenUuids),
      names: Array.from(targets.names)
    };
  }

  extractChatApplications(message) {
    const applications = [];
    const text = messageText(message);
    for (const match of text.matchAll(/\b(.{2,80}?)\s+(?:takes|took|suffers|suffered)\s+(\d+)\s+(?:points?\s+of\s+)?damage\b/gi)) {
      applications.push(chatApplication(EVENT_TYPES.DAMAGE_APPLIED, Number(match[2]), { targetName: cleanupName(match[1]), reason: "textTakesDamage" }));
    }
    for (const match of text.matchAll(/\b(\d+)\s+(?:points?\s+of\s+)?damage\s+(?:applied|dealt)\s+to\s+(.{2,80}?)(?:[.;,]|$)/gi)) {
      applications.push(chatApplication(EVENT_TYPES.DAMAGE_APPLIED, Number(match[1]), { targetName: cleanupName(match[2]), reason: "textAppliedDamage" }));
    }
    for (const match of text.matchAll(/\b(.{2,80}?)\s+(?:heals|healed|regains|regained)\s+(\d+)\s+(?:hit\s+points?|hp|healing)?\b/gi)) {
      applications.push(chatApplication(EVENT_TYPES.HEALING_APPLIED, Number(match[2]), { targetName: cleanupName(match[1]), reason: "textHealing" }));
    }
    for (const match of text.matchAll(/\b(\d+)\s+(?:points?\s+of\s+)?(?:healing|hit\s+points?|hp)\s+(?:applied|restored)\s+to\s+(.{2,80}?)(?:[.;,]|$)/gi)) {
      applications.push(chatApplication(EVENT_TYPES.HEALING_APPLIED, Number(match[1]), { targetName: cleanupName(match[2]), reason: "textAppliedHealing" }));
    }

    collectStructuredApplications(message?.flags ?? {}, applications);
    return dedupeApplications(applications);
  }
}

// The roll's class and its parent classes, lowercased. Plain Roll and the module's test doubles give "".
export function rollClassNames(roll) {
  const names = [];
  let proto = roll ? Object.getPrototypeOf(roll) : null;
  while (proto && proto !== Object.prototype) {
    const name = proto.constructor?.name ?? "";
    if (!name || name === "Roll") break;
    names.push(name);
    proto = Object.getPrototypeOf(proto);
  }
  return names.join(" ").toLowerCase();
}

// A property of a roll that the system computes. Its getter may throw: dnd5e reads isCritical from the d20 term, and a
// roll another module made without a d20 has none. Such a roll then counts as having no answer.
export function rollFlag(roll, key) {
  try {
    return roll?.[key];
  } catch {
    return undefined;
  }
}

// Attacks and other tests: a natural 20 is a critical hit, a natural 1 a fumble. Damage and healing rolls never are.
// A system that decides itself (roll.isCritical, roll.isFumble) keeps its own answer, for example for wider critical ranges.
function criticalFlags(roll, type) {
  if (type === EVENT_TYPES.ROLL_DAMAGE || type === EVENT_TYPES.ROLL_HEALING) return { isCritical: false, isFumble: false };
  const isCritical = rollFlag(roll, "isCritical");
  const isFumble = rollFlag(roll, "isFumble");
  if (typeof isCritical === "boolean" || typeof isFumble === "boolean") return { isCritical: isCritical === true, isFumble: isFumble === true };
  const natural = naturalD20(roll);
  return { isCritical: natural === 20, isFumble: natural === 1 };
}

// The d20 result of a roll with exactly one d20 term that keeps one die (1d20, or 2d20kh and 2d20kl for advantage and
// disadvantage). Rerolled and dropped dice are inactive. Anything else has no single natural result.
function naturalD20(roll) {
  const d20Terms = Array.from(roll?.dice ?? []).filter((die) => Number(die?.faces) === 20);
  if (d20Terms.length !== 1) return null;
  const kept = (d20Terms[0].results ?? []).filter((result) => result && result.active !== false && !result.discarded);
  return kept.length === 1 ? numberOrNull(kept[0].result) : null;
}

function hasDifficulty(roll) {
  return [roll?.options?.dc, roll?.options?.target, roll?.data?.dc].some((value) => {
    const number = value?.value ?? value;
    return number !== null && number !== undefined && number !== "" && numberOrNull(number) !== null;
  });
}

function chatApplication(type, amount, data = {}) {
  return {
    type,
    amount: Math.abs(Number(amount) || 0),
    confidence: CONFIDENCE.PROBABLE,
    ...data
  };
}

function messageText(message) {
  const html = String(message?.content ?? "");
  const flavor = String(message?.flavor ?? "");
  const primaryText = html.trim() ? html : flavor;
  return primaryText
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanupName(value) {
  return String(value ?? "")
    .replace(/^[\s:;,.\-–—]+|[\s:;,.\-–—]+$/g, "")
    .replace(/\b(?:target|targets|to|for|applied|damage|healing)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function dedupeApplications(applications) {
  const deduped = [];
  for (const application of applications) {
    if (!application.amount) continue;
    if (deduped.some((existing) => isSameApplication(existing, application))) continue;
    deduped.push(application);
  }
  return deduped;
}

function isSameApplication(left, right) {
  if (left.type !== right.type || Number(left.amount) !== Number(right.amount)) return false;
  const leftActor = left.targetActorUuid ?? "";
  const rightActor = right.targetActorUuid ?? "";
  if (leftActor && rightActor && leftActor === rightActor) return true;
  const leftToken = left.targetTokenUuid ?? "";
  const rightToken = right.targetTokenUuid ?? "";
  if (leftToken && rightToken && leftToken === rightToken) return true;
  const leftName = normalizeApplicationName(left.targetName);
  const rightName = normalizeApplicationName(right.targetName);
  return Boolean(leftName && rightName && leftName === rightName);
}

function normalizeApplicationName(value) {
  return cleanupName(value).toLowerCase();
}

function collectTargetsFromValue(value, targets, path = "") {
  if (!value || typeof value !== "object") {
    collectTargetPrimitive(value, targets, path);
    return;
  }
  if (Array.isArray(value)) {
    for (const entry of value) collectTargetsFromValue(entry, targets, path);
    return;
  }
  const maybeTarget = /target|hit|save/i.test(path);
  const actorUuid = value.actorUuid ?? value.actor?.uuid ?? value.document?.actor?.uuid;
  const tokenUuid = value.tokenUuid ?? value.token?.uuid ?? value.document?.uuid;
  const uuid = value.uuid ?? value.documentUuid;
  if (maybeTarget) {
    if (typeof actorUuid === "string" && actorUuid.startsWith("Actor.")) targets.actorUuids.add(actorUuid);
    if (tokenPart(tokenUuid)) targets.tokenUuids.add(tokenPart(tokenUuid));
    if (typeof uuid === "string" && uuid.startsWith("Actor.")) targets.actorUuids.add(uuid);
    // dnd5e names an unlinked target by its synthetic actor (Scene.x.Token.y.Actor.z): the token part identifies it.
    if (tokenPart(uuid)) targets.tokenUuids.add(tokenPart(uuid));
    if (typeof value.name === "string") targets.names.add(cleanupName(value.name));
  }
  for (const [key, entry] of Object.entries(value)) collectTargetsFromValue(entry, targets, `${path}.${key}`);
}

function tokenPart(uuid) {
  return typeof uuid === "string" ? /^Scene\.[^.]+\.Token\.[^.]+/.exec(uuid)?.[0] ?? "" : "";
}

function collectTargetPrimitive(value, targets, path) {
  if (typeof value !== "string" || !/target|hit|save/i.test(path)) return;
  // The actor part of a synthetic token actor (Scene.x.Token.y.Actor.z) is no world actor.
  for (const match of value.matchAll(/(?<![.\w])Actor\.[A-Za-z0-9]+/g)) targets.actorUuids.add(match[0]);
  for (const match of value.matchAll(/Scene\.[A-Za-z0-9]+\.Token\.[A-Za-z0-9]+/g)) targets.tokenUuids.add(match[0]);
}

function collectStructuredApplications(value, applications, path = "") {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const entry of value) collectStructuredApplications(entry, applications, path);
    return;
  }
  const amount = numberOrNull(value.amount ?? value.damage ?? value.healing ?? value.total ?? value.damageTotal ?? value.healingTotal);
  const pathHintsApplication = /applied|application|damageList|damageDetail/i.test(path);
  const hasTarget = value.targetActorUuid || value.targetTokenUuid || value.actorUuid || value.tokenUuid || value.targetName || value.name;
  if (amount !== null && amount !== 0 && pathHintsApplication && hasTarget) {
    const type = /heal/i.test(path) || value.healing || value.healingTotal ? EVENT_TYPES.HEALING_APPLIED : EVENT_TYPES.DAMAGE_APPLIED;
    applications.push(chatApplication(type, amount, {
      targetActorUuid: typeof value.targetActorUuid === "string" ? value.targetActorUuid : typeof value.actorUuid === "string" ? value.actorUuid : "",
      targetTokenUuid: typeof value.targetTokenUuid === "string" ? value.targetTokenUuid : typeof value.tokenUuid === "string" ? value.tokenUuid : "",
      targetName: cleanupName(value.targetName ?? value.name ?? ""),
      reason: "structuredChatApplication"
    }));
  }
  for (const [key, entry] of Object.entries(value)) collectStructuredApplications(entry, applications, `${path}.${key}`);
}
