// The "Did you know?" tips of the combat log window (library tips.mjs). The keys are the usage features of the module.
// "Show me" opens the tab that has the control and lets it pulse.

/** The id of the combat log window. */
const WINDOW_ID = "sephrals-combat-log-stats-app";

/**
 * Point at a control: switch to its tab and let it pulse.
 * @param {string} tab
 * @param {string} selector
 * @returns {() => Promise<void>}
 */
function reveal(tab, selector) {
  return async () => {
    const app = foundry.applications.instances.get(WINDOW_ID);
    if (!app) return;
    if (app.activeTab !== tab) {
      app.activeTab = tab;
      await app.render();
    }
    const target = app.element.querySelector(`[data-panel="${tab}"] ${selector}`);
    if (!target || target.closest("[hidden]")) return;
    target.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    target.classList.remove("sephral-tip-pulse");
    void target.offsetWidth;
    target.classList.add("sephral-tip-pulse");
    setTimeout(() => target.classList.remove("sephral-tip-pulse"), 2600);
  };
}

/** The tips, in the order they come. All of them are for the GM: players have no sharing, no sessions to post. */
export function logTips() {
  return [
    { key: "offCombatOpened", text: "SCLS.Tips.offCombat", player: false, show: reveal("sessions", ".scls-between") },
    { key: "sessionShared", text: "SCLS.Tips.sessionPost", player: false, show: reveal("sessions", "[data-action='postSessionReport']") },
    { key: "discordCopied", text: "SCLS.Tips.discord", player: false, show: reveal("sharing", "[data-action='copyDiscordReport']") },
    { key: "journalReport", text: "SCLS.Tips.journal", player: false, show: reveal("sharing", "[data-action='createJournalReport']") },
    { key: "imageCopied", text: "SCLS.Tips.image", player: false, show: reveal("summary", "[data-action='shareImage'][data-kind='copy']") },
    { key: "endCardShared", text: "SCLS.Tips.endCard", player: false }
  ];
}
