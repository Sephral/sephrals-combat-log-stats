# Sephral’s Combat Log & Stats Manual

This manual covers the details. For a quick overview see the [README](README.md).

## Getting started

1. Start a combat in the combat tracker as usual. The log starts automatically.
2. Play. Roll and apply damage and healing from the chat cards as you always do.
3. Open the window from the token controls (chart icon) or with the button in the combat tracker.
4. When you end the combat, a short summary card appears in the chat (see [Summary card at the end of a fight](#summary-card-at-the-end-of-a-fight)) and the full summary opens (can be turned off).
5. Check the Corrections tab for hit point changes the log could not explain, then share a report from the Sharing tab.

The window has the tabs History and Sessions for all fights, and Summary, Round Log, Statistics, Impact Meter, Corrections, Participants and Sharing for the selected fight. In a narrow window the tabs show their icons only. Point at an icon to see the name of its tab.

Only one GM records at a time. With a second GM or an assistant logged in, nothing is recorded twice. When the recording GM leaves, the next GM continues the running logs.

Players can open the same window too, read only. See [What players see](#what-players-see).

## What is tracked

* **Hit points:** every change of hit points, temporary hit points and maximum hit points of a combatant. A change to 0 hit points counts as downed.
* **Who did it:** in D&D 5e the damage and healing you apply from a chat card are credited to the combatant who rolled them. With midi-qol the damage it applies is credited to the attacker of its workflow, and *undo* on midi-qol's damage card takes that damage back as a correction. With Ready Set Roll its rolls are recorded and the damage and healing buttons on its cards credit the combatant of that card. In other systems the log matches a hit point change to a fitting damage or healing roll. Changes that fit several rolls, or none, wait in the Corrections tab until the GM assigns them.
* **Rolls:** attack rolls with critical hits and fumbles, damage and healing rolls, saves and checks. Damage rolls that were never applied appear as open rolls in the Round Log. In other systems a natural 20 on a single d20 counts as a critical hit and a natural 1 as a fumble, also with advantage or disadvantage.
* **Conditions and effects:** conditions put on an enemy count as control plays. Automatic states such as bloodied, dead or concentrating do not, and the Round Log and the reports leave them out.
* **Combat flow:** start, rounds, turns, combatants joining or leaving, reloads and the end of combat.

Healing without a known healer counts as healing received only. Damage nobody claimed counts as damage taken only, so it never inflates anybody's damage per round. The side totals still count it: damage an enemy took from an unknown source counts as damage the party dealt, damage a party member took counts for the enemies, and healing counts for the side of whoever was healed. That keeps the party and enemy numbers, the damage per round chart and the report recap in line with the net damage. The Summary tab says how many hits had no known attacker. Many of them point to an automation module the log does not know yet: save a debug log and report it.

## Pathfinder 2e

Pathfinder 2e has its own reading since this version. It works from what the system's chat cards say, in every language of the system:

* **Rolls:** strikes and spell attacks are attack rolls, saving throws are saves, skill, perception and flat checks are checks, damage rolls and healing are read from the card. The action is named after the item behind the card (the weapon or the spell) and counts as melee, ranged or spell.
* **Critical hits and fumbles** are the degrees of success of the system (critical success and critical failure of an attack). A natural 20 or 1 alone does not decide, as in the rules.
* **Damage and healing:** what you apply with the buttons of a damage card (full, half, double, healing) is read from the "damage taken" card the system posts, with the target and the amount it really wrote. The change of hit points it caused is not counted a second time and is credited to whoever rolled the damage. A saving throw does not name a target, so the damage is not credited to the creature that saved.
* **Conditions** (frightened, prone, dying and the others, which pf2e keeps as items) appear like effects in the log and in the log outside combat.

Tested with pf2e 8.6.1 on Foundry 14 and pf2e 7.12.2 on Foundry 13.

## Crucible

In Crucible worlds the log reads the four pools of a combatant instead of hit points.

* **Health and wounds** count together as damage. When health runs out and the rest goes into wounds, the log shows one hit with the full amount. Healing restores health, healed wounds count as healing too.
* **Morale and madness** count as morale damage. Morale damage has its own numbers in the Summary, the Impact Meter and the exports and is not part of damage per round.
* **States:** a combatant counts as down when it becomes Weakened, Dead, Broken or Insane. Weakened and then Dead counts once, Broken counts on its own. The Round Log and the reports name the state instead of 0 HP. Weakened, Broken, Insane and Dead are automatic states and no control plays.
* **Action cards:** Crucible changes nothing before the GM confirms an action card. The log keeps the planned outcome of every card and credits the changes of the confirmation to the combatant who used the action. A change that matches the card exactly is certain. A change that stops early, because the target had less health left, is probable. Cards that are not confirmed yet appear as open actions in the Round Log and as a note in the Summary. A deleted card disappears from the log.
* **Undo:** reversing a confirmed card turns its changes into a correction. Damage, healing and takedowns of that card no longer count, and the card is open again until the GM confirms it once more.
* **Critical hits and fumbles** follow Crucible's rules: a critical success or failure on an attack counts, the natural dice do not decide.

Crucible rolls initiative anew at the start of every round. The Participants tab shows the initiative of the current round.

Damage over time at the start of a turn and morale escalation from round 7 have no action card. They count as damage taken or healing received without a source and wait in the Corrections tab like other unexplained changes.

## Impact Meter

The Impact Meter shows damage dealt and taken, healing, melee, ranged and spell hits, control plays, takedowns, times downed and damage per round for every combatant. Every column can be sorted. Damage per round uses the basis chosen in the settings:

* **Applied damage (net):** damage applied, plus and minus GM corrections
* **Applied damage (gross):** damage applied without corrections
* **Rolled damage:** damage rolled, applied or not

Unclear hit point changes stay out of all numbers unless the GM classifies them or turns on the setting that includes them.

## Charts and awards

The Statistics tab shows two charts:

* **Damage per round:** the damage the party and the enemies dealt in each round, side by side.
* **Damage and healing by combatant:** damage dealt, damage taken and healing for up to twelve combatants, sorted by damage dealt.

Point at a bar to see its exact value. Both charts read the same numbers as the Impact Meter. Damage or healing the GM reduces in the Corrections tab comes off the rounds in which that combatant dealt it, latest first.

The Summary tab hands out awards to party members. Enemies never get an award.

| Award | Goes to |
| --- | --- |
| MVP | the most damage dealt plus healing done, every point counts once. In Crucible morale damage counts as well. A tie goes to the one with more takedowns |
| Best Healer | the most healing done |
| Damage Sponge | the most damage taken by someone who never went down |
| Crowd Control | the most control plays |
| Takedowns | the most enemies taken down |
| Clutch Save | the most allies brought back from 0 hit points (Crucible: from 0 health or 0 morale) |
| Lucky Dice | the most critical hits, better dice break a tie |
| Unlucky Dice | the most fumbles, worse dice break a tie. Without any fumble it goes to the lowest average roll of at least three attacks, checks or saves |

An award only appears when somebody earned it. Party members with the same result share it.

## Sessions

The Sessions tab adds up the fights of one game session, or of all sessions at once. Fights less than 6 hours apart count as one session, also past midnight. A fight that continues in a later session counts for the session in which it started. The latest session is selected, the list at the top switches to an older one or to *All sessions*.

* **Totals:** fights, rounds, time in combat, damage and healing of all combatants, enemies defeated, party members down and critical hits. Time in combat leaves out breaks of more than 30 minutes.
* **Party vs. enemies:** damage dealt, damage per round, damage taken, healing, how often each side went down, critical hits, fumbles and control plays, side by side with the party's share as a bar. In Crucible morale damage as well.
* **Neutral combatants:** a combatant with a neutral token counts as an enemy of the fight as soon as damage passes between them and the party, in either direction. So bandits whose tokens nobody changed are counted too. Set another side in the Participants tab and it stays.
* **Damage per fight:** a chart of the party's and the enemies' damage in every fight of the session. With *All sessions* it shows one pair of columns per session.
* **Party members:** every party member with fights, damage dealt, damage per round, damage taken, healing, takedowns, times downed and critical hits over all selected fights. A character counts as the same member in every fight through its actor.
* **Awards:** the awards of the fights, for the whole session.
* **Fights:** every fight of the session with its numbers. *Select* opens it. With *All sessions* the list shows the sessions instead.

*Post to Chat* and *Copy for Discord* share the session as a short recap. Both use only what players may see of each fight, with the sharing choices of that fight, and posting needs *Allow player reports*. The Discord copy ends with the same small credit line as the player report (see [Sharing](#sharing)).

## Between the fights

The log outside combat records what happens to the party between the fights, so the Sessions tab also tells what happened since the last fight. It is on by default (*Log outside combat*) and only the recording GM writes it.

* **What is recorded:** changes of hit points (in Crucible health, wounds, morale and madness), a character dropping to 0, conditions that are added or removed, deaths (the status dead or defeated) and rests. Statuses the game sets by itself, such as bloodied, concentrating or encumbered, are left out.
* **Whose changes:** *Outside combat: whose changes* picks player characters only (default) or every actor of the world. Actors that take part in a running fight are left out: the log of that fight has them. After the fight they count again.
* **Rests:** in D&D 5e a rest is one entry with the hit points regained. When the GM rests a character the entry says short or long rest, when a player rests on their own screen it says only that the character rested, because D&D 5e tells the kind of rest only to the screen that rested.
* **Where it points you:** the GM card at the end of a fight ends with a line such as *Also tonight outside of fights: 4 entries* that opens the Sessions tab at the block (the line is only on the GM's whispered card, never on a card the players see). The Sessions tab button shows a small number badge with the entries you have not looked at yet, a line at the top of the Sessions tab (*Outside of fights: 4 entries, show*) scrolls to the block, and opening the tab clears the badge. What you have seen is remembered per GM and browser. Players see none of it.
* **Where you see it:** in the Sessions tab, in the block *Outside combat* of the selected session, with cards for hit points lost and regained, characters down, conditions and rests, one row per character and the entries in time order. An entry belongs to the session it lies in or the nearest one less than 6 hours away. Entries without a fight within 6 hours make a game night of their own, listed in the session list as *no fight*, with only this block. With *All sessions* a column counts the entries per session and the nights without a fight are listed below.
* **For the GM only:** players never get the block, the entries or the nights.
* **Kept small:** changes of one character in the same direction within 30 seconds are one entry. A game night keeps at most 200 entries (the oldest go, the block says how many), the latest 20 nights are kept, and *History retention days* removes older nights too. An entry takes about 60 to 100 characters.

## Corrections

The Corrections tab lists every hit point change the log could not explain. The GM can reclassify unclear changes, set the source of damage nobody claimed, add or reduce damage and healing by hand and ignore entries.

## Summary card at the end of a fight

When a tracked fight ends, a short card appears in the chat: how long it lasted, who did the most damage, the biggest single hit (who, how much and with which action if known), critical hits and fumbles of the party, who went down, the closest call (a hero who went down and got back up, or stayed up with 35 percent of the maximum hit points or less, only where the maximum is known), how many enemies were defeated and how much was healed. An enemy counts as defeated when its hit points run out or when you mark it with the skull in the combat tracker. A skull you take off again does not count. A button opens the full report of that fight in the log window. Lines without anything to say are left out, and a fight that lasted one round without anything happening gets no card.

*Summary card when a fight ends* picks who gets it:

* **Whisper to the GM** (default): only the GMs see the card.
* **Everyone:** the card goes to the whole table. It tells only what the player report of that fight would show: the sharing choices of the fight apply, hidden combatants and what they did stay out, enemies are only counted. While *Allow player reports* is off, the card goes to the GMs only.
* **Off:** no card.

**Share with players:** the GM card has a second button that posts the same card publicly in the chat. The shared card is built from the player view of that fight, like the card for everyone: the sharing choices of the fight apply (anonymized enemies, enemy numbers, hidden combatants and what they did stay out, whispered actions stay unnamed). Single hits and the closest call are action detail, so they appear only where the player report names single actions (*Full visible recap* and *Public report*). The card stores that it was shared, so the button stays disabled for every GM and after a reload, and it counts the feature `endCardShared`. While *Allow player reports* is off there is no button and nothing is shared. Players never get the button.

**A fight nobody set up for sharing** (no report detail saved in its Sharing tab and *Default report detail* on *GM only*): the button first asks what the players get, with the summary preselected.

* **Share a summary:** only the lines of the card. No single hits, no closest call, no enemy details.
* **Share the full recap:** the card also names the biggest hit and the closest call.

The choice is written to the sharing settings of that fight, as if it had been saved in the Sharing tab: the fight counts as shared, the report detail is *Summary only* or *Full visible recap*, and the player report, the players' view of the log window and the Sessions tab show what the card showed, nothing more. Enemy numbers, enemy names and hidden combatants keep what the fight had (by default no enemy numbers, anonymous enemies, no hidden combatants). Cancelling shares nothing and changes nothing. A fight with a report detail, saved or as the module default, shares directly with that detail and is not changed. The card for everyone (*Summary card when a fight ends*) is not asked and keeps using the module defaults for a fight on *GM only*.

The button works for everyone who may open the log window (*Players can view combat statistics*). Players get the read only window. The card is independent of *Post player report when combat ends*, which posts the long report. With both on, both appear.

## Share a fight as a picture

The summary card and the Summary tab of every fight have the buttons *Copy as image*, *Save as image* and *Post as image*. The picture is a PNG of the fight: its name, the day, rounds, time, enemies defeated and heroes down, the lines of the summary card (top damage, biggest hit, closest call, healing), the course of the fight in one sentence per round and the awards. It is drawn by the module itself, so it looks the same everywhere, in a light and a dark variant that follows the color theme of your Foundry (interface setting).

**What the picture shows:** always the player view of the fight, never more, whoever clicks. The sharing choices of that fight apply: hidden combatants and what they did stay out, enemy numbers and enemy names only as the fight shares them, and single hits and the closest call only where the report detail names single actions. A fight that was never set up for sharing (no report detail saved and none as default) is drawn at summary level. Drawing the picture changes nothing about the fight.

* **Copy as image** puts the picture on the clipboard, ready to paste into Discord or a message. The browser allows that only on a secure connection (https, or localhost). On a plain http address the picture is saved as a file instead and a note says why.
* **Save as image** downloads the PNG, named after the fight and the day.
* **Post as image** uploads the picture to `worlds/<world>/data/sephrals-combat-log-stats/images/` (on The Forge to the Assets Library) and posts it in the chat for everyone, so players can take it from there. It needs the permission to upload files and *Allow player reports*. Players without the permission do not get the button. Foundry cannot delete files from the browser, so every post leaves a file of a few hundred kilobytes in that folder, delete old ones in the file browser if you like.

Players can copy and save the picture from the card and from the Summary tab too. The small line with the name of the module at the bottom is on by default and can be hidden with the world setting *Name on the fight picture*. The features `imageCopied`, `imageSaved` (also counted when a copy falls back to a download) and `imagePosted` are counted in the usage statistics, in the active GM’s browser only, so copies by players are not counted. The text on the picture exists in English and German, other languages get English.

## One sentence per round

The Round Log opens every round with one short sentence, for example *Round 2: Goblin Boss brings down Alda, but Brom answers with a critical hit for 18*, *Round 1: Goblin Boss strikes twice, nobody goes down* or in German *Runde 3: Brom streckt Goblin nieder*. There is no AI in it. The sentence is built from what the log recorded, by simple scores:

| Event | Score |
| --- | --- |
| A hero goes down | 100 |
| A takedown of an enemy | 80 |
| A critical hit (with the damage of the best hit of that roller) | 60 |
| A rescue: healing that brings a fallen hero back up | 55 |
| Someone hits several times in one round | 25 plus 3 per hit |
| The biggest remaining hit | 20 plus a share of its damage |

The two best events of a round make the sentence, in the order they happened. When a hero goes down and another hero then lands a critical hit, a takedown or the best hit in the same round, the two are one connected sentence ("..., but Brom strikes back ..."). When only hits happened and nobody went down, the sentence says so. Every text has two or three wordings in English and German. The wording is picked from the id of the fight, so the same fight always reads the same. Undone actions, ignored events and combatants the log does not know stay out.

Players see the sentences only in the Round Log, which they get only with the report detail *Full visible recap* or *Public report*. The sentences are built from the player view of the fight: hidden combatants and what they did stay out, anonymized enemies keep their numbers (Enemy 1 and so on), whispered actions stay unnamed, and without *Show enemy numbers* the damage of enemy hits is left out of the text.

*Course of the fight on the summary card* adds a section "Verlauf" (*Course of the fight*) to the summary card at the end of a fight: the four most notable rounds, in round order. The card follows the same rules as the rest of the card: for everyone it is built from the player view, and with the report detail *Summary only* or *Party damage only* the card tells only who went down and who was defeated, without who did it, without damage and without critical hits.

Two settings switch it (both world settings, both on by default): *One sentence per round* for the Round Log and the card, *Course of the fight on the summary card* for the card alone. The feature `roundStoryShown` counts once per fight and session, where the sentences show up first.

## Danger bar

During a fight the GM sees a small bar below the header of the combat tracker. It shows how close it is for the party, in three levels: calm (green), tense (amber) and critical (red). Point at it for the numbers, for example *Party at 38 % HP, one hero down, enemies at 70 %, round 3*.

The score runs from 0 to 1: half of it is the hit points the player characters have lost (their current hit points together against their maximum together), 30 percent the share of heroes on the floor, 20 percent what is left of the opponents (hostile tokens, defeated ones count as 0 and a beaten opposing side caps the score at calm; unknown opponents count as half). From round 6 on a little is added while anybody is hurt. All heroes down is always critical. Tense starts at 0.4, critical at 0.65.

Heroes are the player owned characters in the fight, opponents the hostile tokens. Hit points come from the system adapter: current and maximum hit points in D&D 5e, Pathfinder 2e and the generic adapter, health in Crucible (down is Weakened or Dead). A fight without hit points the module can read shows no bar. The bar is updated after hit point changes, defeats and turn changes, at most about six times per second, and drawn again with every render of the tracker. Only GMs get it, players never see it. *Danger bar (GM)* (a setting of your own browser, on by default) hides it. The feature `dangerShown` counts once per fight.

## Sharing

Sharing is set per combat in the Sharing tab: report detail, report sections, enemy numbers, enemy names and hidden combatants. The GM can post the report to chat or create a journal entry that players can read. Stopping the share hides those journal entries from players again. Chat posts stay in the chat log until the GM deletes them. Reports never show GM notes, private rolls, unclear entries or the Corrections tab.

Report sections: Combat Recap, Party Contributions, Blades and Bows, Spellwork, Healing and Support, Control Plays, Close Calls, Damage Spotlight, Awards, Hero Moments, Enemy Pressure, Tactical Turning Points, Support and Saves, and Aftermath.

The Awards section lists party members only, so hidden enemy names stay hidden. Whispered rolls do not count toward Lucky or Unlucky Dice in the player report.

The Sharing tab offers only the report sections that have something to tell for this combat with the chosen report detail and options. The options for enemy numbers and enemy names appear only when the combat has enemies, the option for hidden combatants only when it has hidden combatants. A choice that is not shown keeps its saved value, so a section that fills up later starts with the choice you made before.

The preview in the Sharing tab shows the report as players will see it. It follows your choices right away, even before you save them.

*Copy for Discord* copies the same report as Discord text with names in bold. Discord allows 2,000 characters per message, so a longer report is split into parts, each with its own copy button. Copying does not share the combat in Foundry.

The Discord text ends with one small grey line, *Combat Log & Stats for Foundry VTT*, linked to the module's page on foundryvtt.com. The preview shows it below the report, chat and journal reports never get it. It never needs a message of its own: when the last part is full, the line is left out. *Credit line on Discord* in the settings turns it off.

With *Post player report when combat ends* or *Create journal report when combat ends* turned on, every ended combat is shared automatically with its own sharing choices or the defaults from the module settings.

## What players see

With *Players can view combat statistics* turned on (the default), players get the chart icon in the token controls and the button in the combat tracker as well. They open the window read only: nothing they click changes, shares or exports a combat. When the GM turns the setting off, the icon and the button disappear for players right away and an open window closes. Players who try to open it get a note that the GM turned it off.

| Tab | What players see |
| --- | --- |
| Sessions | the sessions with the numbers of each fight as they see it there. Enemy numbers only appear when every fight of the selection shares them, otherwise the totals are the party's |
| History | every recorded fight with its rounds, the combatants they may see, party damage and party damage per round. No delete button |
| Summary | the key numbers and the awards, without the count of corrections and without the GM hints |
| Round Log | the actions round by round, with the sentence of each round, only when the report detail of the fight is *Full recap* or *Public report*. Open action cards and manual changes of the GM are left out, they only count in the numbers |
| Statistics | both charts, the discipline mix, the top actions and the side table |
| Impact Meter | the ranking. Sorting changes only their own view |
| Participants | the combatants with their side as plain text |

Corrections and Sharing stay with the GM, and so do renaming, deleting, the manual changes, the exports and the debug log.

Every fight follows its own sharing choices from the Sharing tab, the same way as a player report of that fight. A fight the GM never changed there uses the defaults from the module settings.

* **Hidden combatants** are left out, with everything they did and everything done to them, unless the fight includes hidden combatants.
* **Enemy names:** with *Hide enemy names* the enemies are called Enemy 1, Enemy 2 and so on, in the same order as in the report, and show no portrait.
* **Enemy numbers:** without *Show enemy numbers*, or with a report detail that shares no enemy numbers, players see no enemy rows, no enemy columns in the damage per round chart, no enemy DPR, no healing of enemies and no enemy actions among the top actions. The totals then show the damage and healing of the party.
* **Never shown:** GM notes, whispered rolls and cards, unclear hit point changes, entries the GM ignored and open action cards. Damage or healing applied from a whispered card still counts, because every player sees the hit points change, but the name of the action stays hidden.

The numbers players see are computed from what they may see. Damage the party dealt to a hidden combatant, for example, is not part of their totals.

A running fight shows up as the recording GM last saved it and follows every save, usually within a second. When it ends, it stays selected in the window.

## Export

The Sharing tab also exports the selected combat for the GM:

* **JSON:** the full log
* **Markdown:** a readable document with the summary, a damage per round table and all actions by round
* **CSV:** one row per combatant with damage dealt and rolled, damage taken, healing done and received, melee, ranged and spell hits, control effects, critical hits, fumbles, times downed, takedowns and damage per round. Crucible logs add morale damage dealt and taken
* **Debug log:** for bug reports. The full log, the raw chat messages from one minute before the combat started until one minute after it ended (with rolls, flags and the names of active modules) and the recent hook calls the recording GM saw since the last reload. It contains chat text and whispers, so check it before you share it

Excel with German regional settings expects semicolons in CSV files. Import the file there with *Data, From Text/CSV*, then umlauts and columns come out right.

## Settings

| Setting | Applies to | What it does |
| --- | --- | --- |
| Language | you | Follow Foundry, German or English |
| Track combats automatically | world | Start a log for every combat |
| Resume active combats after reload | world | Continue running logs after a reload |
| Open report when combat ends | you | Open the summary at the end of a combat, beside the sidebar so that the combat tracker stays free. Off: only the card in the chat |
| Name on the fight picture | world | Small line with the name of the module at the bottom of the picture of a fight (on by default) |
| Summary card when a fight ends | world | Short card in the chat: whisper to the GM (default), everyone or off |
| One sentence per round | world | A sentence for every round in the Round Log and on the summary card, on by default |
| Course of the fight on the summary card | world | The most notable rounds as a section of the card, on by default |
| Danger bar (GM) | you | Danger bar on the combat tracker for the GM, on by default |
| Log outside combat | world | Record hit point and condition changes, deaths and rests between the fights, on by default |
| Outside combat: whose changes | world | Player characters only (default) or all actors |
| Track conditions and effects | world | Record conditions and count control plays |
| Include unclear HP changes | world | Count unclear hit point changes before the GM checks them |
| Damage per round basis | world | Applied net, applied gross or rolled damage |
| Allow player reports | world | Allow chat and journal reports for players |
| Players can view combat statistics | world | Players open the window read only, on by default. See [What players see](#what-players-see) |
| Default report detail | world | Detail level preselected for new combats |
| Hide enemy names by default | world | Reports call enemies Enemy 1, Enemy 2 and so on |
| Post player report when combat ends | world | Post the report to chat automatically |
| Create journal report when combat ends | world | Create the journal report automatically |
| Credit line on Discord | world | Reports copied for Discord end with a small line that links to this module, on by default |
| History retention days | world | Remove ended logs older than this, 0 keeps all |
| Debug logging | you | Extra console output for troubleshooting |
| Show tips (Did you know?) | you | A short tip at the top of the log window (GM) about a feature this browser has not used yet in this world, for example the post of a whole evening or the journal report. *Show me* opens the right tab and points at the button, the arrow shows the next tip, the cross hides a tip for good, *No tips* switches the line off. Nothing is sent anywhere |
| Self test | GM | Checks the connection to Foundry and the game system and the stored combat logs |
| Save debug file | GM | One file for bug reports about all of Sephral’s modules. See [Debug file](#debug-file) |

*Follow Foundry* uses Foundry's language, including community translations. The gear in the title bar of the window opens these settings.

Run the self test after every update of Foundry or the game system. When a newer version than the tested one is installed, the GM gets a notice once.

## Module tools

When Sephral's modules bring more than two tools, one button in the token controls on the left collects them: *Sephral’s Module Tools* (grid icon). A click opens a small window that lists every tool by name, sorted into categories. With many modules it has a tab for each category, a search and the tools used last. It only shows what this user may use.

The star behind a name keeps a tool in the bar, right below the button, and another click takes it out again. Every user decides this for themselves. Until then a few tools are chosen. Switches that show a state, for example a running recording, always stay in the bar, and so do the buttons of all other modules.

Arrow keys move through the list, Enter opens a tool and Escape closes the window. With one or two tools there is no such button, and the modules keep their own buttons in the bar.

## Debug file

For bug reports, the GM saves one file about all of Sephral’s modules in this world: `Save debug file` in the module settings, or `Save Debug File (Sephral’s Modules)` in the context menu of a chat message. It holds the versions of Foundry, the system and the active modules, the settings of the modules and what they recorded, for Combat Log & Stats the running and stored logs in short and the log events a chat message led to. The detailed debug log of a fight stays in the Sharing tab of the combat log window (see [Export](#export)). Macros call `game.modules.get("sephrals-combat-log-stats").api.saveDebugFile()`.

It starts with a short summary and also lists where the world runs, the errors and warnings of the session from every source and the core and system settings the module depends on. The file contains chat text, whispers and error messages. Check it before you share it.

## Sephral’s Modules

The first button in the module settings, *Sephral’s Modules* (GMs only), opens one window for all of Sephral's modules in the world: the version, self test, settings, manual and demo video of each, a button that switches on an installed module that is off (Foundry then reloads the world for everyone), and the debug file. Below, *More from Sephral* lists other modules that fit the game system of the world, shown only after a click, each with its demo video and an *Install* button. Foundry installs modules only on its setup screen, so the button copies the module's link (manifest URL) and shows the steps with a short clip. When the GM launches the world again, the window opens once with the new module and its *Enable* button. The list is part of the module. Only a video you start is loaded, from the module page on GitHub. If the GM agreed to the usage statistics, the window also counts how it is used: opened, the other modules shown, a video or install link of one of them, a module installed or switched on from it. It never records which module.

## Usage statistics

The module can take part in a small usage report shared by all of Sephral’s modules. Nothing is counted or sent until the GM agrees: shortly after the world starts, the active GM is asked, and the question comes back at every start until there is an answer. The answer counts for all of Sephral’s modules in the world. *Share usage statistics* in the module settings turns the report on or off at any time, and *Manage statistics* below it shows what the report contains right now.

With the GM’s consent only the active GM’s browser counts, and it sends at most one report a day. The counts are kept in a hidden world setting, so all browsers and computers of the GM count together, and turning the statistics off deletes them. A copy of a world gets its own world ID. The question lists everything the report contains, from the Foundry version to a random world ID. For Combat Log & Stats it holds:

* on how many of the last 30 days the module was used
* how often combats are logged, the card at the end of a fight is posted, opened and shared with the players, a game night gets its first entry outside combat and the entries outside combat are viewed or opened from the end card, a sharing choice is asked for on the end card, a fight is copied, saved or posted as a picture, a log is corrected, sharing options are saved, reports are posted to the chat, written to a journal or copied for Discord, logs are exported and the self test runs
* the settings *Summary card when a fight ends*, *Log outside combat*, *Outside combat: whose changes*, *Name on the fight picture*, *Default report detail*, *Damage per round basis* and *Players can view combat statistics* (only the chosen option)
* where errors occur in the module code: file, line, error type and whether the error arose in the module itself, in Foundry, in the game system or in another module, never the error message or the name of another module

No names, chat messages, notes, dice results or other content of the world are sent.

## Where combat logs are kept

Combat logs are saved inside your world. They are never written into actors, items, scenes, chat messages or compendia, and chat text is not stored.

Foundry has no storage that only the GM can read. A player who knows where to look could open the stored logs, so whispers and chat text are kept out of them.

On The Forge with Foundry v14 the logs go to your Assets Library, in the folder `sephrals-combat-log-stats`. Logs from earlier versions move there automatically.

The log outside combat has its own small file, `off-combat.json`, next to the combat log store, and the world setting only points to it. Foundry 13 cannot write files from the browser, there the entries stay inside a world setting (at most about 20 nights of 200 entries). Like all world settings, that setting can be read by a player who knows where to look, so switch off *Log outside combat* in a world where that matters on Foundry 13.

## API

Once the world is ready, `game.modules.get("sephrals-combat-log-stats").api` offers:

| Function | What it does |
| --- | --- |
| `openCombatLog(logId)` | Opens the window, optionally at one fight |
| `sessionTotals({from, to})` | The combat totals of the game sessions in a time span, as players may see them (see below) |
| `runSelfTest()` | Runs the self test (GM) |
| `saveDebugFile(messageId)` | Saves the debug file, about one chat message or without an id about the latest ones (GM) |
| `samples()` | The sample windows: every tab of the combat log window, the player view, the end cards, reports, copied texts, questions and the fight picture, filled with three made-up fights. Nothing in them is saved or counted. Sephral’s Translator lists them so translators see every text in its place |

`sessionTotals` counts every game session that overlaps the span from `from` to `to` (each a date, an ISO string or milliseconds, `to` may be left out). When no session overlaps it, the nearest session less than 6 hours away counts, and without `from` the latest session. Each fight counts with its own sharing choices, exactly like *Post to Chat* in the Sessions tab, so the numbers are safe to show players. It returns `null` when there is no such session and while *Allow player reports* is off. A list of spans gets a list of answers, and the fights are read only once. Sephral’s Campaign Album uses it for the combat totals on its session pages.

An answer holds `fights`, `rounds`, `durationMs`, the party's `damage`, `healing` and `moraleDamage` (Crucible), `enemyDamage` (`null` unless every fight shares enemy numbers), `enemiesDefeated`, `partyDowned`, the party's `criticalHits`, the `members` of the party (name, portrait, fights, damage, healing, morale damage, takedowns, times downed and critical hits), the `awards` (key, label, names, value and detail) and `startedAt`, `endedAt` and `sessionIds`.

The hook `sephrals-combat-log-stats.logUpdated` runs on the recording GM's client whenever a log is saved, with the log, and with `{id, deleted: true}` when a log is deleted.

## Limitations

* Exact attribution in D&D 5e works when the GM applies the damage from the chat card. When a player applies damage on their own client, the log falls back to matching rolls. dnd5e 5.2 and Ready Set Roll do not tell which card they apply, so the log takes the card whose button the GM clicked a moment before.
* With midi-qol the attacker is known wherever midi-qol applies the damage, also on another GM's screen. midi-qol's *Undo workflow* is not recognised: the hit points that come back count as healing. Healing that gives back exactly the last hit a moment later can be read as an undo of that hit.
* In Crucible two open cards with the same outcome on the same target wait for the confirmation of their card before the log credits the change.
* Systems that keep hit points in an unusual place may need extra setup. Ask on [Discord](https://discord.gg/7BjCgDYaBP).
* Changes made while no GM was logged in are found when the log resumes, but nobody can tell who caused them.
* With two GMs, only the GM who records a running combat can change its log. The other GM gets a note and can make changes once the combat has ended.
