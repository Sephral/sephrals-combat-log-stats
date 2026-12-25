import { CONFIDENCE, EVENT_TYPES } from "../constants.js";
import { ACTION_KINDS } from "../services/event-insights.js";
import { getProperty, numberOrNull } from "../utils.js";
import { GenericSystemAdapter } from "./generic-adapter.js";

// The game system with the id "dsa-41" (the public release for Foundry 13 and the port for Foundry 14).
//
// Hit points are the Lebensenergie (LeP): system.base.resources.vitality. Attack (AT) and parry (PA) are one twenty
// sided die of the system (term "dz", a 1 or a 20 is confirmed by a second die), checks are three of them. A damage
// roll (TP) is a plain roll in its own chat message with the button "apply to target"; applying it writes the card
// "<name> takes <SP> and <wounds>" and the system lowers the LeP itself. The rolls do not say whether they succeeded:
// newer versions of the system write what happened to roll.data.event (and to flags["dsa-41"].event on the damage
// card), older ones only into the flavor text. This adapter reads the event where there is one and otherwise works it
// out from the roll (the first number in brackets of the flavor is the value the die had to stay under, the target
// sits in roll.data.targetActorId), so it does not depend on the language of the flavor.
//
// The combat tracker has a planning phase combatant (flags["dsa-41"].isPlanningPhase) and second actions
// (isSecondActionFor): they are no participants.

const VITALITY = "system.base.resources.vitality";
const DOWN_STATUSES = ["kampfunfaehig", "tot", "dead"];
const CHECK_KINDS = new Set(["attribute", "talent", "spell", "liturgy", "source", "formula"]);
const WORDS = Object.freeze({
  parry: ["parade", "parry"],
  dodge: ["ausweichen", "dodge"],
  success: ["erfolg", "success"],
  failed: ["misserfolg", "failure", "failed", "fehlschlag"]
});

export class Dsa41SystemAdapter extends GenericSystemAdapter {
  id = "dsa-41";

  getResourcePaths() {
    return [`${VITALITY}.value`, `${VITALITY}.max`];
  }

  // Nobody left LeP: a creature is dead, a hero unconscious. Both are out of the fight.
  isHitPointPath(path) {
    return path === `${VITALITY}.value`;
  }

  // The LeP of an actor for the danger bar. Down is: no LeP left, or a status of the system that takes the actor out.
  readVitals(actor) {
    const hp = numberOrNull(getProperty(actor, `${VITALITY}.value`));
    const max = numberOrNull(getProperty(actor, `${VITALITY}.max`));
    if (hp === null || max === null || !(max > 0)) return null;
    const statuses = actor?.statuses instanceof Set ? actor.statuses : new Set();
    return { hp: Math.max(0, hp), max, down: hp <= 0 || DOWN_STATUSES.some((status) => statuses.has(status)) };
  }

  // The planning phase and the second actions of a combatant are bookkeeping of the system, not fighters.
  isBookkeepingCombatant(combatant) {
    return isBookkeeping(combatant?.flags?.["dsa-41"] ?? {});
  }

  // "Does not defend" is a card without a roll: it counts as one, so the defender shows in the log
  messageRolls(message) {
    const rolls = Array.from(message?.rolls ?? []);
    const event = message?.flags?.["dsa-41"]?.event;
    if (!rolls.length && event?.kind === "noDefense") return [{ formula: "", total: 0, dice: [], data: { event }, options: {} }];
    return rolls;
  }

  classifyRoll(roll, message) {
    const event = eventOf(roll, message);
    switch (event.kind) {
      case "attack":
      case "rangedAttack": return { type: EVENT_TYPES.ROLL_ATTACK, confidence: CONFIDENCE.SAFE };
      case "parry":
      case "dodge": return { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.SAFE };
      case "damage": return { type: EVENT_TYPES.ROLL_DAMAGE, confidence: event.safe ? CONFIDENCE.SAFE : CONFIDENCE.PROBABLE };
      case "noDefense":
      case "fumble":
      case "initiative": return { type: EVENT_TYPES.ROLL_OTHER, confidence: CONFIDENCE.SAFE };
      default: break;
    }
    if (CHECK_KINDS.has(event.kind)) return { type: EVENT_TYPES.ROLL_CHECK, confidence: CONFIDENCE.SAFE };
    return super.classifyRoll(roll, message);
  }

  extractRollData(roll, message = null, classification = null) {
    const data = super.extractRollData(roll, message, classification);
    const type = (classification ?? this.classifyRoll(roll, message))?.type;
    const event = eventOf(roll, message);
    // Only the dice of the result count, the second die of a confirmation is no result of its own
    data.dice = Array.from(roll?.dice ?? []).map((die) => ({
      faces: die.faces,
      results: (die.results ?? []).filter((result) => result?.active !== false).map((result) => result.result)
    }));
    const base = { ...data, isCritical: false, isFumble: false, lowIsGood: event.d20 === true };
    if (event.kind === "noDefense") return { ...base, outcome: "failed", defense: "none" };
    if (type === EVENT_TYPES.ROLL_ATTACK || event.kind === "parry" || event.kind === "dodge") {
      const hit = event.success;
      return {
        ...base,
        // A confirmed 1 is a lucky hit, a confirmed 20 a fumble
        isCritical: type === EVENT_TYPES.ROLL_ATTACK && event.critical === true && hit === true,
        isFumble: type === EVENT_TYPES.ROLL_ATTACK && event.critical === true && hit === false,
        outcome: hit === undefined ? "" : hit ? "success" : "failed",
        defense: type === EVENT_TYPES.ROLL_ATTACK ? "" : event.kind
      };
    }
    if (CHECK_KINDS.has(event.kind)) return { ...base, outcome: event.success === undefined ? "" : event.success ? "success" : "failed" };
    return base;
  }

  // The weapon behind an attack or parry, else the first words of the flavor ("Biss (Parade)", "Attacke").
  describeAction(message) {
    const roll = Array.from(message?.rolls ?? [])[0] ?? null;
    const event = eventOf(roll, message);
    // The damage roll belongs to the attack before it: same weapon, melee or ranged
    if (event.kind === "damage") {
      const attack = this.attackBefore(message);
      if (attack) return this.describeAction(attack);
    }
    const flavor = plainText(message?.flavor);
    const name = String(event.weapon?.name ?? event.parryingWeapon ?? event.shield ?? event.skill?.name ?? firstWords(message?.flavor) ?? "").trim();
    const kind = event.kind === "rangedAttack" ? ACTION_KINDS.RANGED
      : event.kind === "attack" ? ACTION_KINDS.MELEE
        : ["spell", "liturgy", "source", "formula"].includes(event.kind) ? ACTION_KINDS.SPELL : ACTION_KINDS.OTHER;
    return { actionName: name || flavor.slice(0, 60), actionKind: kind, itemUuid: "", itemType: String(event.weapon?.type ?? "") };
  }

  // The target of an attack or a damage card is an actor UUID (a token actor "Scene.x.Token.y.Actor.z" for an
  // unlinked token). A defense or a check names none: the roller is the one it is about.
  extractMessageTargets(message) {
    const roll = firstRoll(message);
    const event = eventOf(roll, message);
    if (event.kind === "parry" || event.kind === "dodge" || CHECK_KINDS.has(event.kind) || event.kind === "initiative") return { actorUuids: [], tokenUuids: [], names: [] };
    let uuid = String(event.targetActorUuid ?? "");
    // The damage roll names its target only where the card has the apply button: else it is the target of the attack before
    if (!uuid && event.kind === "damage") uuid = String(eventOf(firstRoll(this.attackBefore(message)), this.attackBefore(message)).targetActorUuid ?? "");
    return uuid ? uuidTargets(uuid) : { actorUuids: [], tokenUuids: [], names: [] };
  }

  // The newest attack of the same author before a message (the damage roll that follows an attack), at the target of the
  // apply button where the card has one.
  attackBefore(message) {
    // Newer versions name the attack card a damage roll answers
    const answered = globalThis.game?.messages?.get?.(String(eventOf(firstRoll(message), message).defenseFor ?? ""));
    if (answered) return answered;
    const messages = Array.from(globalThis.game?.messages?.contents ?? []);
    const own = messages.indexOf(message);
    const target = String(/data-target-id="([^"]+)"/.exec(String(message?.content ?? ""))?.[1] ?? "");
    const author = message?.author?.id ?? message?.user?.id;
    for (let index = (own >= 0 ? own : messages.length) - 1; index >= 0; index -= 1) {
      const other = messages[index];
      if (other === message || (other.author?.id ?? other.user?.id) !== author || !other.speaker?.actor) continue;
      const event = eventOf(firstRoll(other), other);
      if ((event.kind === "attack" || event.kind === "rangedAttack") && (!target || event.targetActorUuid === target)) return other;
    }
    return null;
  }

  // The damage card does not always carry the speaker of the attack (the original system leaves it out). Then the
  // newest attack of the same author at the same target speaks for it.
  messageSpeaker(message) {
    const speaker = message?.speaker ?? {};
    if (speaker.token || speaker.actor) return speaker;
    if (eventOf(firstRoll(message), message).kind !== "damage") return speaker;
    return this.attackBefore(message)?.speaker ?? speaker;
  }

  // The automatic damage of newer versions can be taken back: the card then gets the flag damageUndone.
  readUndo(message, changed = {}) {
    return changed?.flags?.["dsa-41"]?.damageUndone === true;
  }

  // Who rolled the damage that was just applied to a speaker: the newest damage roll that was aimed at that actor.
  damageSpeaker(target) {
    if (!target?.actor) return null;
    const wanted = new Set([`Actor.${target.actor}`]);
    if (target.scene && target.token) wanted.add(`Scene.${target.scene}.Token.${target.token}.Actor.${target.actor}`);
    const messages = Array.from(globalThis.game?.messages?.contents ?? []);
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const other = messages[index];
      // The apply button names the target; automatic damage has no button, its card names the target in its event
      const id = /data-target-id="([^"]+)"/.exec(String(other?.content ?? ""))?.[1] ?? other?.flags?.["dsa-41"]?.event?.targetActorUuid;
      if (!id || !wanted.has(id)) continue;
      const speaker = this.messageSpeaker(other);
      if (speaker?.actor || speaker?.token) return speaker;
    }
    return null;
  }

  // "<name> takes <SP> and <wounds> wound(s)": the structured event of the card where there is one, else the two
  // numbers of its first line. The card is spoken by the actor that took the damage.
  extractChatApplications(message) {
    const content = String(message?.content ?? "");
    if (!content.includes("dsa-damage-taken") && message?.flags?.["dsa-41"]?.event?.kind !== "damageTaken") return super.extractChatApplications(message);
    const event = message?.flags?.["dsa-41"]?.event;
    const line = /<p>([^]*?)<\/p>/.exec(content)?.[1] ?? "";
    const numbers = plainText(line.replace(/^[^]*?<\/strong>/, "")).match(/\d+/g)?.map(Number) ?? [];
    const amount = Number.isFinite(event?.damage) ? event.damage : numbers[0] ?? 0;
    const wounds = Number.isFinite(event?.wounds) ? event.wounds : numbers[1] ?? 0;
    const speaker = message?.speaker ?? {};
    const name = plainText(/<strong>([^<]{1,80})<\/strong>/.exec(line)?.[1] ?? "");
    return [{
      type: EVENT_TYPES.DAMAGE_APPLIED,
      amount: Math.abs(Number(amount) || 0),
      confidence: CONFIDENCE.SAFE,
      targetActorUuid: String(event?.actorUuid ?? "").startsWith("Actor.") ? event.actorUuid : speaker.actor && !speaker.token ? `Actor.${speaker.actor}` : "",
      targetTokenUuid: uuidTargets(String(event?.actorUuid ?? "")).tokenUuids[0] ?? (speaker.scene && speaker.token ? `Scene.${speaker.scene}.Token.${speaker.token}` : ""),
      targetName: name,
      wounds,
      // damage over time, spells and poisons name who is behind them; an attack is found by its damage roll
      sourceSpeaker: speakerOfUuid(event?.sourceActorUuid) ?? this.damageSpeaker(speaker),
      reason: "dsaDamageTaken"
    }];
  }
}

// ---------------------------------------------------------------------------------------------
// Pure helpers

export function isBookkeeping(flags = {}) {
  return flags?.isPlanningPhase === true || Boolean(flags?.isSecondActionFor);
}

// "Actor.x" or "Scene.s.Token.t.Actor.x" as the speaker of a chat message
export function speakerOfUuid(uuid) {
  const text = String(uuid ?? "");
  const actor = /(?:^|\.)Actor\.([^.]+)$/.exec(text)?.[1];
  if (!actor) return null;
  const token = /^Scene\.([^.]+)\.Token\.([^.]+)\./.exec(text);
  return token ? { actor, scene: token[1], token: token[2] } : { actor };
}

function firstRoll(message) {
  return Array.from(message?.rolls ?? [])[0] ?? null;
}

function plainText(html) {
  return String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

// "Ziel: Wolf (1)<br>Attacke (28) Erfolg" and "Biss (Parade) (7) Misserfolg": what stands before the value in brackets.
function firstWords(flavor) {
  const text = plainText(String(flavor ?? "").replace(/^[^]*<br\s*\/?>/i, ""));
  const match = /^(.*?)\s*\(\d+\)/.exec(text);
  return match ? match[1].trim() : "";
}

function uuidTargets(uuid) {
  // The original system writes the bare id of the actor
  if (/^[A-Za-z0-9]{16}$/.test(uuid)) uuid = `Actor.${uuid}`;
  const token = /^Scene\.[^.]+\.Token\.[^.]+/.exec(uuid)?.[0] ?? "";
  return { actorUuids: uuid.startsWith("Actor.") ? [uuid] : [], tokenUuids: token ? [token] : [], names: [] };
}

function includesWord(text, words) {
  const lower = String(text ?? "").toLowerCase();
  return words.some((word) => lower.includes(word));
}

// The value in brackets right before the result of the flavor, the number the die had to stay under.
export function targetValueOf(flavor, roll) {
  const own = numberOrNull(roll?.data?.skillValue);
  if (own !== null) return own;
  const text = plainText(String(flavor ?? "").replace(/^[^]*<br\s*\/?>/i, ""));
  const numbers = Array.from(text.matchAll(/\((\d+)\)/g));
  return numbers.length ? Number(numbers.at(-1)[1]) : null;
}

// What a roll was, as the system's own event (newer versions) or worked out from the roll and its message.
// kind: attack, rangedAttack, parry, dodge, attribute, talent, spell, ..., damage, initiative, "" for anything else.
// success / critical follow the rules of the system: a 1 is a success and a 20 a failure whatever the value is; a
// confirmed 1 or 20 (the second die decides) is critical.
export function eventOf(roll, message) {
  const own = roll?.data?.event ?? message?.flags?.["dsa-41"]?.event;
  if (own && typeof own === "object" && own.kind) {
    // The damage roll card of newer versions is the damage kind of the older reading
    if (own.kind === "damageRoll") return { ...own, kind: "damage", safe: true, d20: false };
    return { ...own, d20: hasDsaDie(roll) };
  }
  if (message?.flags?.core?.initiativeRoll) return { kind: "initiative" };
  if (!roll) return { kind: "" };
  const dsaDice = Array.from(roll.dice ?? []).filter(isDsaDie);
  const data = roll.data ?? {};
  if (!dsaDice.length) {
    const content = String(message?.content ?? "");
    const ours = /NicerDsaRoll/.test(String(roll.constructor?.name ?? "")) || Array.isArray(data.modifiers) || "damage" in data;
    if (!ours && !/apply-damage-btn|damage-roll/.test(content)) return { kind: "" };
    return { kind: "damage", safe: /apply-damage-btn/.test(content), targetActorUuid: String(/data-target-id="([^"]+)"/.exec(content)?.[1] ?? "") };
  }
  const flavor = String(message?.flavor ?? "");
  const base = { d20: true };
  if (dsaDice.length >= 3) return { ...base, kind: "talent", ...outcomeOf(roll, flavor, dsaDice) };
  const target = String(data.targetActorId ?? "");
  const text = plainText(flavor);
  let kind = "attribute";
  if ("damage" in data || target) kind = "attack";
  else if (includesWord(text, WORDS.dodge)) kind = "dodge";
  else if (includesWord(text, WORDS.parry) || ("skillValue" in data && data.is3d20Roll === false && !("attributeName" in data))) kind = "parry";
  return { ...base, kind, targetActorUuid: target || undefined, ...outcomeOf(roll, flavor, dsaDice) };
}

function isDsaDie(die) {
  return Number(die?.faces) === 20 && (String(die?.constructor?.name) === "DSADie" || String(die?.denomination ?? "") === "z");
}

function hasDsaDie(roll) {
  return Array.from(roll?.dice ?? []).some(isDsaDie);
}

// Success and critical result of a roll with the die of the system. Without the value the flavor's own words decide.
function outcomeOf(roll, flavor, dice) {
  const first = numberOrNull(dice[0]?.results?.[0]?.result);
  const second = numberOrNull(dice[0]?.secondRoll ?? dice[0]?.results?.[1]?.result);
  const total = numberOrNull(roll?.total);
  const value = targetValueOf(flavor, roll);
  if (dice.length >= 3) {
    const lower = plainText(flavor).toLowerCase();
    const success = includesWord(lower, WORDS.failed) ? false : includesWord(lower, WORDS.success) ? true : undefined;
    return success === undefined ? {} : { success };
  }
  if (first === null) return {};
  const mod = total !== null ? total - first : 0;
  let success;
  if (first === 1) success = true;
  else if (first === 20) success = false;
  else if (value !== null && total !== null) success = total <= value;
  else {
    const lower = plainText(flavor).toLowerCase();
    success = includesWord(lower, WORDS.failed) ? false : includesWord(lower, WORDS.success) ? true : undefined;
  }
  let critical;
  if (second !== null && value !== null && (first === 1 || first === 20)) critical = first === 1 ? second + mod <= value : second + mod > value;
  return { ...(success === undefined ? {} : { success }), ...(critical === undefined ? {} : { critical }) };
}

export const __test__ = { eventOf, outcomeOf, targetValueOf, firstWords, uuidTargets, isBookkeeping, CHECK_KINDS };
