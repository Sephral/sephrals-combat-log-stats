export const MODULE_ID = "sephrals-combat-log-stats";
export const MODULE_TITLE = "Sephral’s Combat Log & Stats";
// The package page on foundryvtt.com, linked by the credit line of the Discord reports.
export const PACKAGE_URL = "https://foundryvtt.com/packages/sephrals-combat-log-stats";
export const SCHEMA_VERSION = 1;
// The versions the module was verified against (see the self-test).
export const TESTED_VERSIONS = Object.freeze({ core: "14.371", dnd5e: "6.1.2", crucible: "0.12.0", pf2e: "8.7.2", "dsa-41": "14.0.0" });

export const HOOKS = Object.freeze({
  LOG_UPDATED: `${MODULE_ID}.logUpdated`,
  // The log outside fights got an entry (for an open window; not part of the public API).
  OFF_COMBAT_UPDATED: `${MODULE_ID}.offCombatUpdated`,
  LANGUAGE_CHANGED: `${MODULE_ID}.languageChanged`,
  PLAYER_ACCESS_CHANGED: `${MODULE_ID}.playerAccessChanged`
});

export const LANGUAGE_MODES = Object.freeze({
  FOLLOW_FOUNDRY: "followFoundry",
  DE: "de",
  EN: "en"
});

export const SETTINGS = Object.freeze({
  INDEX: "combatLogIndex",
  ENABLE_AUTO_TRACKING: "enableAutoTracking",
  SHOW_SUMMARY_ON_COMBAT_END: "showSummaryOnCombatEnd",
  AUTO_RESUME_ACTIVE_COMBATS: "autoResumeActiveCombats",
  TRACK_CHAT_MESSAGES: "trackChatMessages",
  TRACK_ROLLS: "trackRolls",
  TRACK_RESOURCE_DELTAS: "trackResourceDeltas",
  TRACK_ACTIVE_EFFECTS: "trackActiveEffects",
  RESOURCE_DELTA_WINDOW_MS: "resourceDeltaWindowMs",
  INCLUDE_UNCLEAR_DELTAS_IN_STATS: "includeUnclearDeltasInStats",
  DEFAULT_DPR_METHOD: "defaultDprMethod",
  ENABLE_PLAYER_SHARING: "enablePlayerSharing",
  PLAYER_STATS_ACCESS: "playerStatsAccess",
  DEFAULT_SHARE_MODE: "defaultShareMode",
  DEFAULT_ANONYMIZE_ENEMIES: "defaultAnonymizeEnemies",
  AUTO_POST_PLAYER_SUMMARY_ON_END: "autoPostPlayerSummaryOnEnd",
  AUTO_EXPORT_JOURNAL_ON_END: "autoExportJournalOnEnd",
  END_CARD_MODE: "endCardMode",
  // One sentence per round in the Round Log, and as a section of the end card.
  ROUND_STORY: "roundStory",
  ROUND_STORY_CARD: "roundStoryCard",
  // Client (GM): the danger bar on the combat tracker.
  DANGER_BAR: "dangerBar",
  OFF_COMBAT_LOG: "offCombatLog",
  OFF_COMBAT_SCOPE: "offCombatScope",
  OFF_COMBAT_DATA: "offCombatData",
  // Client: the time of the newest entry outside combat this GM has looked at (the badge on the Sessions tab).
  OFF_COMBAT_SEEN: "offCombatSeen",
  DISCORD_CREDIT: "discordCredit",
  // The footer line on the picture of a fight.
  SHARE_IMAGE_CREDIT: "shareImageCredit",
  RETENTION_DAYS: "retentionDays",
  RESOURCE_PATHS: "resourcePaths",
  LANGUAGE: "language",
  DEBUG_MODE: "debugMode",
  ACKNOWLEDGED_VERSIONS: "acknowledgedVersions"
});

// Who gets the short card when a fight ends.
export const END_CARD_MODES = Object.freeze({ OFF: "off", GM: "gm", EVERYONE: "everyone" });
// Whose changes outside a fight are logged: player characters, or every actor.
export const OFF_COMBAT_SCOPES = Object.freeze({ PARTY: "party", ALL: "all" });

export const LOG_STATUS = Object.freeze({
  ACTIVE: "active",
  ENDED: "ended",
  ORPHANED: "orphaned",
  ARCHIVED: "archived",
  DELETED: "deleted"
});

export const SEGMENT_REASONS = Object.freeze({
  COMBAT_STARTED: "combatStarted",
  RESUMED_AFTER_RELOAD: "resumedAfterReload",
  SERVER_SHUTDOWN: "serverShutdown",
  BROWSER_CLOSED: "browserClosed",
  MANUAL_PAUSE: "manualPause",
  UNKNOWN: "unknown",
  COMBAT_ENDED: "combatEnded"
});

export const SIDES = Object.freeze({
  FRIENDLY: "friendly",
  HOSTILE: "hostile",
  NEUTRAL: "neutral",
  UNKNOWN: "unknown"
});

export const VISIBILITY = Object.freeze({
  GM: "gm",
  PLAYERS: "players",
  PUBLIC: "public",
  UNKNOWN: "unknown"
});

export const CONFIDENCE = Object.freeze({
  SAFE: "safe",
  PROBABLE: "probable",
  UNCLEAR: "unclear",
  MANUAL: "manual",
  UNSUPPORTED: "unsupported"
});

export const SOURCE_KINDS = Object.freeze({
  HOOK: "hook",
  CHAT_MESSAGE: "chatMessage",
  ROLL: "roll",
  ACTOR_UPDATE: "actorUpdate",
  TOKEN_UPDATE: "tokenUpdate",
  COMBAT_UPDATE: "combatUpdate",
  ACTIVE_EFFECT_UPDATE: "activeEffectUpdate",
  TEMPLATE_UPDATE: "templateUpdate",
  MANUAL: "manual",
  SYSTEM_ADAPTER: "systemAdapter",
  IMPORT: "import",
  RESUME: "resume"
});

export const EVENT_TYPES = Object.freeze({
  COMBAT_STARTED: "combat.started",
  COMBAT_RESUMED: "combat.resumed",
  COMBAT_PAUSED: "combat.paused",
  COMBAT_ENDED: "combat.ended",
  COMBAT_DELETED: "combat.deleted",
  ROUND_CHANGED: "combat.roundChanged",
  TURN_CHANGED: "combat.turnChanged",
  COMBATANT_CREATED: "combatant.created",
  COMBATANT_UPDATED: "combatant.updated",
  COMBATANT_REMOVED: "combatant.removed",
  CHAT_MESSAGE_CREATED: "chat.messageCreated",
  ROLL_CREATED: "roll.created",
  ROLL_ATTACK: "roll.attack",
  ROLL_DAMAGE: "roll.damage",
  ROLL_HEALING: "roll.healing",
  ROLL_SAVE: "roll.save",
  ROLL_CHECK: "roll.check",
  ROLL_OTHER: "roll.other",
  // An action card whose outcome waits for the GM's confirmation (Crucible).
  ACTION_USED: "action.used",
  RESOURCE_DELTA: "resource.delta",
  RESOURCE_DELTA_OFFLINE: "resource.delta.offlineDetected",
  ACTIVE_EFFECT_CREATED: "activeEffect.created",
  ACTIVE_EFFECT_UPDATED: "activeEffect.updated",
  ACTIVE_EFFECT_DELETED: "activeEffect.deleted",
  DAMAGE_APPLIED: "damage.applied",
  DAMAGE_CORRECTED_UP: "damage.correctedUp",
  DAMAGE_CORRECTED_DOWN: "damage.correctedDown",
  DAMAGE_MANUAL_ADDED: "damage.manualAdded",
  DAMAGE_MANUAL_REDUCED: "damage.manualReduced",
  HEALING_APPLIED: "healing.applied",
  HEALING_CORRECTED_UP: "healing.correctedUp",
  HEALING_CORRECTED_DOWN: "healing.correctedDown",
  HEALING_MANUAL_ADDED: "healing.manualAdded",
  HEALING_MANUAL_REDUCED: "healing.manualReduced",
  TEMP_HP_CHANGED: "tempHp.changed",
  CONDITION_ADDED: "condition.added",
  CONDITION_REMOVED: "condition.removed",
  TOKEN_CREATED: "token.created",
  TOKEN_UPDATED: "token.updated",
  TOKEN_DELETED: "token.deleted",
  TARGET_CHANGED: "target.changed",
  TEMPLATE_CREATED: "template.created",
  TEMPLATE_DELETED: "template.deleted",
  GM_NOTE: "gm.note",
  GM_MARKER: "gm.marker",
  SHARE_CREATED: "share.created",
  SHARE_UPDATED: "share.updated",
  SHARE_REVOKED: "share.revoked",
  EXPORT_CREATED: "export.created",
  SYSTEM_WARNING: "system.warning"
});

export const RESOURCE_INTERPRETATIONS = Object.freeze({
  DAMAGE: "damage",
  HEALING: "healing",
  TEMP_HP_GAIN: "tempHpGain",
  TEMP_HP_LOSS: "tempHpLoss",
  MAX_HP_CHANGE: "maxHpChange",
  CORRECTION_DAMAGE_DOWN: "correctionDamageDown",
  CORRECTION_DAMAGE_UP: "correctionDamageUp",
  CORRECTION_HEALING_DOWN: "correctionHealingDown",
  CORRECTION_HEALING_UP: "correctionHealingUp",
  UNKNOWN: "unknown",
  IGNORED: "ignored"
});

export const DPR_METHODS = Object.freeze({
  ROLLED: "rolled",
  APPLIED_GROSS: "appliedGross",
  APPLIED_NET: "appliedNet"
});

export const SHARE_MODES = Object.freeze({
  GM_ONLY: "gmOnly",
  SUMMARY_ONLY: "summaryOnly",
  PARTY_DPR_ONLY: "partyDprOnly",
  FULL_VISIBLE_DPR: "fullVisibleDpr",
  FULL_VISIBLE_RECAP: "fullVisibleRecap",
  PUBLIC_REPORT: "publicReport"
});

export const TABS = Object.freeze(["history", "sessions", "summary", "timeline", "statistics", "dpr", "corrections", "participants", "sharing"]);
// Tabs about all fights. The others show the selected fight.
export const OVERVIEW_TABS = Object.freeze(["history", "sessions"]);
// Tabs that change a log or hand it out. Players never get them.
export const GM_TABS = Object.freeze(["corrections", "sharing"]);

export const DEFAULT_RESOURCE_PATHS = Object.freeze({
  generic: ["system.attributes.hp.value", "system.attributes.hp.temp", "system.attributes.hp.tempmax", "system.attributes.hp.max"],
  dnd5e: ["system.attributes.hp.value", "system.attributes.hp.temp", "system.attributes.hp.tempmax", "system.attributes.hp.max"],
  crucible: ["system.resources.health.value", "system.resources.wounds.value", "system.resources.morale.value", "system.resources.madness.value"]
});

// Resource pools of systems with more than hit points. Morale damage is counted apart from damage.
export const RESOURCE_POOLS = Object.freeze({ HEALTH: "health", MORALE: "morale" });

// States a combatant can reach in Crucible. Generic and dnd5e logs only know "0 HP".
export const DOWN_STATES = Object.freeze({ WEAKENED: "weakened", DEAD: "dead", BROKEN: "broken", INSANE: "insane" });

// Lifecycle of an action card that waits for confirmation.
export const ACTION_STATUS = Object.freeze({ PENDING: "pending", CONFIRMED: "confirmed", REVERSED: "reversed", DELETED: "deleted" });
