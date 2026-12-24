// FirstCleanupMixin: the cleanup ("Aufräumen") as five stages through the open findings. The backend cuts
// the stages and keeps the record for the whole house; each stage goes through its findings card by card (stage 2 the
// suggestions for marks, stage 4 the cleanup round), or as the plain list with a filter. Every answer is kept in a
// history that can be taken back; the last stage puts the quiet rest off together.

// Findings the server puts off in one step (BULK_LIMIT in first_cleanup.py).
const FC_BULK_LIMIT = 1000;
// Answers of the tour that changed Home Assistant: done by oneself, a longer limit, a marked plan that ran. They are not taken back in the tour.
const FC_FINAL_ACTIONS = ["fixed", "limit", "ran", "rule"];

Object.assign(TEXT.de, {
  fcWelAsk: "Wie willst du vorgehen?", fcForFindings1: "für {n} Befund.", fcForFindings: "für {n} Befunde.", fcSimilarTogether: "Ähnliches steht zusammen auf einer Karte.", fcAllSuggest1: "Dazu {n} Vorschlag für eine Notiz.", fcAllSuggest: "Dazu {n} Vorschläge für Notizen.", fcPauseAny: "Pause jederzeit.",
  fcPosSkipped: "{n} übersprungen", fcPosSkippedOf: "davon {n} übersprungen", fcPosAgain: "wieder zeigen", fcSkippedShow: "Die übersprungenen Karten zeigen",
  fcCardsOpen1: "{n} Karte offen", fcCardsOpen: "{n} Karten offen", fcCardsAnswered: "{n} erledigt", fcCardsNew: "{n} davon neu", fcImportantDone: "Alles Wichtige erledigt", fcAllDone: "Alles erledigt", fcCardsTotal1: "{n} Karte", fcCardsTotal: "{n} Karten",
  fcFollowsHead1: "Daran hängt {n} Folgebefund", fcFollowsHead: "Daran hängen {n} Folgebefunde", fcFollowsCover: "„Später“ und „Passt so“ gelten auch dafür", fcLogFollows1: "{n} Folge", fcLogFollows: "{n} Folgen",
  fcReleasedEyebrow: "Einmalig, für schon Entschiedenes", fcReleasedHead1: "{n} Folge eines früher entschiedenen Ausfalls ist offen", fcReleasedHead: "{n} Folgen früher entschiedener Ausfälle sind offen", fcReleasedText: "Ihr Ausfall liegt auf „Später“ oder ist als gewollt markiert, sie selbst nicht.",
  fcReleasedLike: "Wie ihren Ausfall behandeln", fcReleasedLikeHint: "Gleiche Antwort und Frist wie beim Gerät oder der Integration. Lässt sich zurücknehmen.", fcReleasedCards: "Einzeln ansehen", fcReleasedCardsHint: "Sie bleiben als Karten im Rundgang.",
});
Object.assign(TEXT.en, {
  fcWelAsk: "How do you want to go about it?", fcForFindings1: "for {n} finding.", fcForFindings: "for {n} findings.", fcSimilarTogether: "What belongs together is on one card.", fcAllSuggest1: "Plus {n} suggestion for a note.", fcAllSuggest: "Plus {n} suggestions for notes.", fcPauseAny: "Pause at any time.",
  fcPosSkipped: "{n} skipped", fcPosSkippedOf: "{n} of them skipped", fcPosAgain: "show again", fcSkippedShow: "Show the skipped cards",
  fcCardsOpen1: "{n} card open", fcCardsOpen: "{n} cards open", fcCardsAnswered: "{n} done", fcCardsNew: "{n} of them new", fcImportantDone: "All that matters is done", fcAllDone: "All done", fcCardsTotal1: "{n} card", fcCardsTotal: "{n} cards",
  fcFollowsHead1: "{n} follow-up hangs on it", fcFollowsHead: "{n} follow-ups hang on it", fcFollowsCover: "“Later” and “Fine as is” cover them too", fcLogFollows1: "{n} follow-up", fcLogFollows: "{n} follow-ups",
  fcReleasedEyebrow: "Once, for what was decided before", fcReleasedHead1: "{n} follow-up of an outage decided earlier is open", fcReleasedHead: "{n} follow-ups of outages decided earlier are open", fcReleasedText: "Their outage is on “Later” or set to “Fine as is”, they themselves are not.",
  fcReleasedLike: "Treat like their outage", fcReleasedLikeHint: "The same answer and time as the device or integration. Can be taken back.", fcReleasedCards: "Look at each", fcReleasedCardsHint: "They stay as cards of the cleanup.",
});

Object.assign(TEXT.de, {
  fcSugGroup: "Diese Entitäten fallen oft{when} aus{facts}.", fcSugDevice: "Dieses Gerät fällt oft{when} aus{facts}.", fcSugEntity: "Diese Entität fällt oft{when} aus{facts}.",
  fcSugWhen: " zwischen {from} und {to}", fcSugFacts: ": {n} Ausfälle in {days} Tagen{mean}", fcSugMean: ", im Schnitt {span}",
  fcSugMayWhen: "Passiert das absichtlich, etwa durch eine Zeitschaltuhr, muss Housekeeper es nicht jedes Mal melden.", fcSugMay: "Passiert das absichtlich, muss Housekeeper es nicht jedes Mal melden.",
  fcSugTake: "Das Muster wiederholt sich. Die {n} Befunde werden ausgeblendet, nach 90 Tagen fragt Housekeeper wieder.", fcSugTake1: "Das Muster wiederholt sich. Der Befund wird ausgeblendet, nach 90 Tagen fragt Housekeeper wieder.", fcSugTake0: "Das Muster wiederholt sich. Die Objekt-Notiz blendet künftige Ausfälle aus, nach 90 Tagen fragt Housekeeper wieder.",
  fcSugNo: "Nichts wird ausgeblendet. Der Vorschlag kommt nach 180 Tagen wieder.", fcNewPill: "Neu seit Beginn", fcNewShow: "Neue Karte zeigen",
});
Object.assign(TEXT.en, {
  fcSugGroup: "These entities often drop out{when}{facts}.", fcSugDevice: "This device often drops out{when}{facts}.", fcSugEntity: "This entity often drops out{when}{facts}.",
  fcSugWhen: " between {from} and {to}", fcSugFacts: ": {n} outages in {days} days{mean}", fcSugMean: ", {span} on average",
  fcSugMayWhen: "If that is on purpose, a time switch for example, Housekeeper does not need to report it each time.", fcSugMay: "If that is on purpose, Housekeeper does not need to report it each time.",
  fcSugTake: "The pattern repeats. The {n} findings are hidden, and Housekeeper asks again after 90 days.", fcSugTake1: "The pattern repeats. The finding is hidden, and Housekeeper asks again after 90 days.", fcSugTake0: "The pattern repeats. The object note hides coming outages, and Housekeeper asks again after 90 days.",
  fcSugNo: "Nothing is hidden. The suggestion comes back after 180 days.", fcNewPill: "New since the start", fcNewShow: "Show a new card",
});

Object.assign(TEXT.de, {
  fcPosCards: "noch {n} Karten in dieser Etappe", fcPosCards1: "noch {n} Karte in dieser Etappe", fcPosCardsStep: "noch {n} Karten in diesem Schritt", fcPosCardsStep1: "noch {n} Karte in diesem Schritt", fcPosLeft: "noch {n} Karten", fcPosLeft1: "noch {n} Karte",
  fcRestHead: "{n} Befunde eilen nicht", fcRestHead1: "{n} Befund eilt nicht", fcRestAt: "an {n} Objekten", fcRestAt1: "an {n} Objekt",
  fcRestIs: "Housekeeper findet für sie kaum eine Verwendung.", fcRestIsFree: "Housekeeper findet für sie kaum eine Verwendung, und nichts hängt daran.", fcRestHang: "Daran hängen {n} Folgebefunde.", fcRestHang1: "Daran hängt {n} Folgebefund.",
  fcRestSafe: "An Home Assistant ändert sich nichts.", fcRestBackOn: "Kommt am {date} unter „Fällig“ zurück.", fcRestOther: "Andere Frist", fcRestOtherSub: "Selbst wählen, wann es wiederkommt.",
  fcRoundCollectName: "{n} Objekte ohne Verwendung", fcRoundCollectIs: "Diese {n} Objekte verwendet nichts.", fcRoundCollectOld: "Das älteste wurde {age} erkannt.",
  fcRoundLaterRun: "Geändert wird erst am Ende, in einem Plan mit Vorschau und Backup.", fcRoundOneSafe: "Dieses Objekt verwendet nichts.", fcRoundOneLook: "Sieht ungenutzt aus, aber etwas spricht gegen das Entfernen.",
  fcRoundPickNone: "Nichts verweist darauf. Jetzt läuft noch nichts.", fcRoundPickRun: "Läuft erst am Ende, mit Vorschau und Backup.", fcRoundKeep: "Behalten und schützen", fcRoundLaterLook: "Erst ansehen, später entscheiden. Kommt am {date} wieder.",
  fcRecSelfFollows: "{n} weitere Ausfälle hängen daran. Prüfe zuerst, ob es laufen sollte.",
  fcBroken_automation: "Diese Automation verwendet {target}. Das gibt es nicht mehr.", fcBroken_script: "Dieses Skript verwendet {target}. Das gibt es nicht mehr.", fcBroken_dashboard: "Dieses Dashboard verwendet {target}. Das gibt es nicht mehr.", fcBrokenMay: "Meist wurde es entfernt, ersetzt oder umbenannt.",
  fcEndSubCards: "{cards} erledigt, damit {findings} entschieden.", fcKpiCards: "Karten erledigt", fcKpiOpenCards: "Karten offen",
  fcSumMark1: "{n} Objekt-Notiz gesetzt", fcSumSuggest1: "{n} Vorschlag",
});
Object.assign(TEXT.en, {
  fcPosCards: "{n} cards left in this stage", fcPosCards1: "{n} card left in this stage", fcPosCardsStep: "{n} cards left in this step", fcPosCardsStep1: "{n} card left in this step", fcPosLeft: "{n} cards left", fcPosLeft1: "{n} card left",
  fcRestHead: "{n} findings can wait", fcRestHead1: "{n} finding can wait", fcRestAt: "on {n} objects", fcRestAt1: "on {n} object",
  fcRestIs: "Housekeeper finds little or no use for them.", fcRestIsFree: "Housekeeper finds little or no use for them, and nothing hangs on them.", fcRestHang: "{n} follow-ups hang on them.", fcRestHang1: "{n} follow-up hangs on them.",
  fcRestSafe: "Nothing changes in Home Assistant.", fcRestBackOn: "Comes back under “Due” on {date}.", fcRestOther: "Another time", fcRestOtherSub: "Choose yourself when it comes back.",
  fcRoundCollectName: "{n} objects without use", fcRoundCollectIs: "Nothing uses these {n} objects.", fcRoundCollectOld: "The oldest was found {age}.",
  fcRoundLaterRun: "Nothing changes until the end, in one plan with preview and backup.", fcRoundOneSafe: "Nothing uses this object.", fcRoundOneLook: "It looks unused, but something speaks against removing it.",
  fcRoundPickNone: "Nothing refers to it. Nothing runs yet.", fcRoundPickRun: "Runs only at the end, with preview and backup.", fcRoundKeep: "Keep and protect", fcRoundLaterLook: "Look at it first, decide later. Comes back on {date}.",
  fcRecSelfFollows: "{n} more outages hang on it. Check first whether it should be running.",
  fcBroken_automation: "This automation uses {target}. That no longer exists.", fcBroken_script: "This script uses {target}. That no longer exists.", fcBroken_dashboard: "This dashboard uses {target}. That no longer exists.", fcBrokenMay: "Usually it was removed, replaced or renamed.",
  fcEndSubCards: "{cards} done, which decided {findings}.", fcKpiCards: "Cards done", fcKpiOpenCards: "Cards open",
  fcSumMark1: "{n} object note set", fcSumSuggest1: "{n} suggestion",
});

Object.assign(TEXT.de, {
  fcRoundEndIs: "{n} Objekte sind vorgemerkt.", fcRoundEndIs1: "{n} Objekt ist vorgemerkt.", fcRoundEndMay: "Noch ist nichts geändert. Erst nach Vorschau, Backup und deiner Bestätigung läuft etwas.",
});
Object.assign(TEXT.en, {
  fcRoundEndIs: "{n} objects are marked.", fcRoundEndIs1: "{n} object is marked.", fcRoundEndMay: "Nothing is changed yet. Only after preview, backup and your confirmation does anything run.",
});

Object.assign(TEXT.de, {
  fcBandStep: "Du bist mitten im Aufräumen, bei Schritt {n}.", fcNextStep: "Weiter zu Schritt {n}", fcSkipStep: "Schritt überspringen", fcStepClear: "Schritt erledigt", fcSkipStepTitle: "Schritt verlassen?", fcSkipStepAsk: "In diesem Schritt sind noch {n} offen. Trotzdem weiter?", fcSkipStepAsk1: "In diesem Schritt ist noch 1 offen. Trotzdem weiter?", fcStepCardsDone: "Alle Karten dieses Schritts sind durchgesehen.", fcStepLeftNow: "{n} offen in diesem Schritt", fcStepQueueNote: "Vorgemerktes läuft erst am Ende des Schritts, mit Vorschau und Backup.", fcRecFixNoWait: "Seit {span} aus. Hier wartet Housekeeper nicht ab.", fcRecFixNoWaitNv: "Seit {span} ohne Wert. Hier wartet Housekeeper nicht ab.",
});

Object.assign(TEXT.en, {
  fcBandStep: "You are in the middle of the cleanup, at step {n}.", fcNextStep: "On to step {n}", fcSkipStep: "Skip step", fcStepClear: "Step done", fcSkipStepTitle: "Leave the step?", fcSkipStepAsk: "{n} are still open in this step. Go on anyway?", fcSkipStepAsk1: "1 is still open in this step. Go on anyway?", fcStepCardsDone: "All cards of this step have been looked at.", fcStepLeftNow: "{n} open in this step", fcStepQueueNote: "What is marked runs only at the end of the step, with a preview and a backup.", fcRecFixNoWait: "Down for {span}. Housekeeper does not wait in this case.", fcRecFixNoWaitNv: "No value for {span}. Housekeeper does not wait in this case.",
});

Object.assign(TEXT.de, {
  fcWelNowHint: "Etwas, das du brauchst, funktioniert nicht.", fcWelSoonHint: "Fehler, die warten können, aber nicht verschwinden.", fcWelLaterHint: "Reste und Befunde ohne gefundene Verwendung.", fcWelGone: "Dazu {n} Einträge, die ihre Integration nicht mehr liefert.", fcWelGone1: "Dazu 1 Eintrag, den seine Integration nicht mehr liefert.", fcShortWay: "{now} und {soon}: {cards}.", fcAllWay: "{cards}.", fcStageSeen: "„{name}“ ist durchgesehen.", fcPause: "Pause",
});

Object.assign(TEXT.en, {
  fcWelNowHint: "Something you need does not work.", fcWelSoonHint: "Faults that can wait but do not go away.", fcWelLaterHint: "Leftovers and findings without a use that was found.", fcWelGone: "Plus {n} entries their integration no longer provides.", fcWelGone1: "Plus 1 entry its integration no longer provides.", fcShortWay: "{now} and {soon}: {cards}.", fcAllWay: "{cards}.", fcStageSeen: "“{name}” has been gone through.", fcPause: "Pause",
});

class FirstCleanupMixin {
  ensureFirstCleanup() {
    if (this._fcFor === this.data || !this._hass?.callWS) return;
    this._fcFor = this.data;
    this.loadFirstCleanup(this.data);
  }

  async loadFirstCleanup(data) {
    try {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/first_cleanup" });
      if (this.data !== data) return;
      this.fc = reply || null;
      this.fcLoadError = "";
      if (["findingsNav", "round", "firstcleanup"].includes(this.view) && !this.selected) this.render();
    } catch (err) {
      if (this.data !== data) return;
      this.fc = null; this.fcLoadError = this.errText(err);
      if (this.view === "firstcleanup") this.render();
    }
  }

  // Says whether it was saved: whoever goes on from here stays where they are when it was not.
  async firstCleanupSet(msg) {
    let saved = true;
    try { this.fc = { ...(await this._hass.callWS({ type: "ha_housekeeper/first_cleanup_set", ...msg })), error: "" }; }
    catch (err) { saved = false; this.fc = { ...(this.fc || {}), error: this.errText(err) }; }
    this.render();
    return saved;
  }

  stageKeys(n) { return new Set(this.fc?.stages?.[String(n)] || []); }

  // Where the stages stand: open findings left in the lists (stage 2 counts the suggestions of the card).
  // An integration that sits in the auto-pause is dealt with: its "cannot be set up" finding is not a card any more (as on the overview).
  stageOpen(n) { const keys = this.stageKeys(n); return (this.data?.findings || []).filter(f => !f.ignored && keys.has(f.key) && !(f.rule_id === "config_entry.not_loaded" && this.apPausedItem(f.object_id))); }

  // The findings the stages hold, and the follow-ups that hang on an outage and are in none of them.
  fcStaged() { const all = new Set(Object.values(this.fc?.stages || {}).flat()); return (this.data?.findings || []).filter(f => !f.ignored && all.has(f.key)); }

  fcFollowing() { return this.fcUnstaged().filter(f => !f.watching || this.isFollowerEntry(f)).length; }

  // What is still watched is in no stage and in no number of the tour; the welcome says so.
  fcWatched() { return this.fcUnstaged().filter(f => f.watching && !this.isFollowerEntry(f)).length; }

  fcUnstaged() { const staged = new Set(this.fcStaged()); return (this.data?.findings || []).filter(f => !f.ignored && !staged.has(f)); }

  // Stage 2 holds the suggestions of the card and the devices that are off for good (one card each, after the suggestions).
  stageCount(n) { return n === 2 ? (this.oftenSuggestions?.() || []).length + this.stageOpen(2).length : this.stageOpen(n).length; }

  // Stage 2 shows its device cards once no suggestion waits.
  fcDeviceCards(n) { return n === 2 && !this.fcOftenQueue().length && this.fcUnits(2).length > 0; }

  openFirstCleanup() {
    this.noteJump("firstcleanup");
    this.view = "firstcleanup"; this.selected = null; this.pages = {};
    this.fcWiz = { step: null, look: false, on: true };
    this._fcFor = null; this.ensureFirstCleanup();
    this.render();
  }

  // The number the offer and the welcome both name: the findings as the tabs of the list count them (a cause with its follow-ups once).
  fcOpenShown() {
    const shown = ["now", "soon", "whenever"].reduce((sum, l) => sum + this.levelCount(l), 0);
    return shown || this.fc?.open || 0;
  }

  // The offer above the findings: shown while the cleanup has not begun and many findings are open; "Not now" hides it.
  firstCleanupOffer() {
    this.ensureFirstCleanup();
    if (!this.fc?.offered) return "";
    return `<div class="panel fcoffer"><ha-icon icon="mdi:broom"></ha-icon><span class="fctext">${this.t("fcOffer", { n: this.formatNumber(this.fcOpenShown()) })}</span><button type="button" class="btn primary" data-fc-open><ha-icon icon="mdi:broom"></ha-icon>${this.t("fcButton")}</button><button type="button" class="btn quiet" data-fc-dismiss>${this.t("fcNotNow")}</button></div>`;
  }

  // The cleanup as a wizard: one frame (steps, title, back and next) around the normal list, the card of suggestions, the
  // round or the question of stage 5. Step 0 is the welcome, 6 the end. A page opened from a card (the object, a fix)
  // leaves the tour standing; a band on that page leads back. Another page of the menu puts it aside.
  fcWizOn() {
    if (this.view === "firstcleanup") this.fcWiz ||= { step: null, look: false, on: true };
    if (this.view === "firstcleanup" && this.fcWiz) this.fcWiz.on = true;
    return Boolean(this.fcWiz?.on) && ["findingsNav", "round", "firstcleanup"].includes(this.view);
  }

  fcWizEnd() {
    if (this.fcWiz) this.fcWiz.on = false;
    this.findingStage = 0;
  }

  // The band on the pages left from a card: back to the card where the tour stood.
  fcBand() {
    const w = this.fcWiz, state = this.fc?.state;
    if (!w || !state?.started_at || state.finished_at || !(w.step >= 1 && w.step <= 5)) return "";
    if (this.fcWizOn() && !this.selected) return "";
    // The page Fix opened from a card has its own way back at the top, named like this band.
    if (this.view === "fix" && !this.selected && ["findingsNav", "round", "firstcleanup"].includes(this.viewTrail[this.viewTrail.length - 1]?.view)) return "";
    return `<div class="fcband"><ha-icon icon="mdi:broom"></ha-icon><span>${this.t(this.fcWord("fcBandText", "fcBandStep"), { n: this.fcNumber(w.step) })}</span><button type="button" class="btn primary" data-fc-resume>${this.t("fcBandBack")}</button></div>`;
  }

  fcResume() {
    this.selected = null; this.trail = []; this.pages = {}; this.fixFormsClose();
    this.fcWiz.on = true;
    this.view = this.fcWiz.step === 4 ? "round" : "findingsNav";
    // A round opened on its own meanwhile (from the page Fix) marks on its own; stage 4 takes only what its cards marked.
    if (this.fcWiz.step === 4 && !this.round?.fc) this.fcRoundFresh();
    // Back to the stage seen "as a list": the list of that stage again, not of all findings.
    if (this.fcWiz.look) this.findingStage = [1, 2, 3, 4, 5].includes(this.fcWiz.step) ? this.fcWiz.step : 0;
    this.render();
  }

  // Where a cleanup that was begun goes on: the stage it stood at, else the first one not done, else the end.
  fcResumeStep() {
    const state = this.fc?.state;
    if (!state?.started_at) return 0;
    const done = state.done || [];
    if (state.finished_at || done.length >= 5) return 6;
    if (state.short) {
      // A stage with nothing in it has nothing to be gone back to.
      const open = [1, 3].filter(n => !done.includes(n) && this.stageCount(n));
      return !open.length ? 6 : open.includes(state.stage) ? state.stage : open[0];
    }
    return done.includes(state.stage) ? [1, 2, 3, 4, 5].find(n => !done.includes(n)) : state.stage;
  }

  // The state of the page for a step, without drawing: the view, the filter of the stage, the round loading.
  fcWizSet(n) {
    if (this.decide?.edit) this.decide = null;
    this.fcWiz = { step: n, look: false, on: true, history: false };
    this.selected = null; this.pages = {};
    this.clearFindingFilters(); this.findingStatus = "";
    this.view = n === 4 ? "round" : n === 0 || n === 6 ? "firstcleanup" : "findingsNav";
    if (n === 4) this.fcRoundFresh();
    else if (n === 2) (this.folds ||= {}).often = true;
  }

  // "As a list": the plain list (or card of suggestions) of the stage instead of the cards.
  fcLook(on) {
    this.fcWiz.look = on; this.findingStage = on && [1, 2, 3, 4, 5].includes(this.fcWiz.step) ? this.fcWiz.step : 0;
    this.pages = {}; this.render();
  }

  fcWizGo(n, record = true) {
    this.fcWizSet(n);
    if (record && n >= 1 && n <= 5) this.firstCleanupSet({ action: "stage", stage: n });
    else this.render();
  }

  // As fcWizGo, but the stage opens only once it is saved: going on in the tour must not run ahead of the record.
  async fcWizEnter(n) {
    if (n >= 1 && n <= 5 && !await this.firstCleanupSet({ action: "stage", stage: n })) return;
    this.fcWizGo(n, false);
  }

  // The cards of a stage are all gone through; what is left is what was skipped, and going on needs no question.
  fcSeen(n) { return [1, 2, 3, 4].includes(n) && !this.fcWiz?.look && this.stageCount(n) > 0 && !(n === 2 ? [...this.fcOftenQueue(), ...this.fcUnits(2)] : n === 4 ? (this.fcRoundQueue() || [null]) : this.fcUnits(n)).length; }

  // The stages of the tour as it is gone through: all five, or the two that matter.
  fcShort() { return Boolean(this.fc?.state?.short); }

  fcSteps() { return this.fcShort() ? [1, 3] : [1, 2, 3, 4, 5]; }

  fcAfter(n) { return this.fcSteps().find(i => i > n) || 6; }

  // The short way counts its two steps, the full one its stages: each wording in both.
  fcWord(stage, step) { return this.fcShort() ? step : stage; }

  fcNumber(n) { return this.fcShort() ? this.fcSteps().indexOf(n) + 1 || n : n; }

  fcBefore(n) { return [...this.fcSteps()].reverse().find(i => i < n) || 0; }

  // Findings of some stages that are still open.
  fcOpenIn(...stages) { return stages.reduce((sum, n) => sum + this.stageOpen(n).length, 0); }

  async fcBeginRun(short) {
    this.fcFocus = ""; this.fcTotal = {}; this.fcToast = null;
    if (!await this.firstCleanupSet({ action: "begin", short })) return;
    // A tour that runs already keeps its record; only what is gone through changes.
    if (this.fcShort() !== short && !await this.firstCleanupSet({ action: "short", short })) return;
    this.openFirstCleanup();
    if (short && !this.stageCount(1)) {
      if (await this.firstCleanupSet({ action: "stage", stage: 1, done: true })) await this.fcWizEnter(3);
    } else await this.fcWizEnter(1);
  }

  // "Go on" after the important ones: the other stages follow, from the suggestions.
  async fcContinue() {
    if (await this.firstCleanupSet({ action: "short", short: false })) await this.fcWizEnter(2);
  }

  // What does not hurry (stages 4 and 5) goes to "Later" with one click; the note under the page takes it back.
  // Asked first, like the same step in stage 5: it can put up to a thousand findings aside.
  fcRestLater() {
    const days = this.fc.later_days || 90, n = Math.min(FC_BULK_LIMIT, this.fcOpenIn(4, 5));
    if (!n) return;
    this.confirmAsk(this.tCount("fcLaterConfirm", n, { days }), () => this.onlyOnce("fcRestLater", () => this.fcLaterRun(days, n, [4, 5])), { title: this.t("fcLaterTitle"), yes: this.t("fcLaterYes"), danger: false });
  }

  // "Next" marks the stage done and goes on; with findings left that were not looked at it asks first.
  fcWizNext() {
    // Stage 4 marks into its round, not into the queue of a stage: what is marked there and not yet removed counts.
    const n = this.fcWiz.step, left = this.fcSeen(n) ? this.fcSkippedCards(n) : this.fcLeftCards(n), queued = n === 4 ? this.fcFacts().pending : this.fcQueued(n).length;
    const run = async () => {
      if (!await this.firstCleanupSet({ action: "stage", stage: n, done: true })) return;
      await this.fcWizEnter(this.fcAfter(n));
    };
    if (queued) this.confirmAsk(this.tCount("fcQueueAsk", queued), run, { title: this.t(this.fcWord("fcSkipTitle", "fcSkipStepTitle")), yes: this.t("fcSkipYes"), danger: false });
    else if (left) this.confirmAsk(this.tCount(this.fcWord("fcSkipAsk", "fcSkipStepAsk"), left), run, { title: this.t(this.fcWord("fcSkipTitle", "fcSkipStepTitle")), yes: this.t("fcSkipYes"), danger: false });
    else run();
  }

  // A new pass after the end: the record begins again, and the history of the last one goes with it.
  // Nothing is lost by it: the finished pass is kept as the last one, with its history to be read.
  fcNewRound() { this.fcArchive(); }

  // Puts the finished pass aside with its figures as they stand now, and shows the start of the next one.
  // Tried once per pass: when the server refuses, the end page stays.
  async fcArchive() {
    const way = this.fcWayCounts(), facts = this.fcFacts();
    this.fcArchivedFor = this.fc?.state?.started_at;
    this.fcFocus = ""; this.fcTotal = {}; this.fcToast = null;
    await this.firstCleanupSet({ action: "archive", figures: { cards_done: way.done, cards_left: way.open, findings: facts.findings } });
    this.fcWizSet(this.fc?.state?.started_at ? this.fcResumeStep() : 0);
    this.render();
  }

  // The pass before, as the welcome names it: when it ended, what was done and what was left, and the way to its history.
  fcLastLine() {
    const last = this.fc?.state?.last;
    if (!last) return "";
    const n = v => this.formatNumber(v), date = new Date(last.ended_at).toLocaleDateString(this.lang);
    const parts = [this.tCount("fcCardsDoneN", last.cards_done), last.cards_left ? this.t("fcCardsLeftOver", { n: n(last.cards_left) }) : ""].filter(Boolean).join(", ");
    return `${this.esc(`${this.t(last.closed ? "fcLastClosed" : "fcLastDone", { date })} · ${parts}.`)}${last.log?.length || last.closed ? ` <button type="button" class="linkbtn go" data-fc-lasthist>${this.t("fcLastHistory")}</button>` : ""}`;
  }

  // The history of the pass before, to be read: its decisions stay changeable on the findings themselves.
  fcLastPanel() {
    const last = this.fc?.state?.last || { log: [] }, d = v => new Date(v).toLocaleDateString(this.lang), n = v => this.formatNumber(v);
    const head = [last.started_at ? this.t("fcLastRange", { from: d(last.started_at), to: d(last.ended_at) }) : d(last.ended_at), this.t("fcEndSubCards", { cards: this.tCount("fcCards", last.cards_done), findings: this.oftenFindings(last.findings) }).replace(/[.。]$/, ""), last.cards_left ? this.t("fcCardsLeftOver", { n: n(last.cards_left) }) : ""].filter(Boolean).join(" · ");
    const closed = last.closed ? `<li class="fchclosed"><span class="fchstage">${this.esc(d(last.ended_at))}</span><span class="fchtext"><b>${this.t("fcLogClosed")}</b>${last.cards_left ? ` · ${this.esc(this.tCount("fcLogClosedLeft", last.cards_left))}` : ""}</span></li>` : "";
    const rows = closed + [...(last.log || [])].reverse().map(e => `<li><span class="fchstage">${this.t("fcStage", { n: e.stage })}</span><span class="fchtext">${e.name ? `<b>${this.esc(e.name)}</b> · ` : ""}${this.esc(this.fcEntryLabel(e))}</span></li>`).join("");
    return this.fcPage({
      anim: "last", sr: this.t("fcLastTitle"),
      head: { icon: "mdi:history", tone: "mute", question: this.esc(this.t("fcLastTitle")), objLine: this.esc(head) },
      body: rows ? `<ul class="fchist">${rows}</ul>` : `<p class="factnote">${this.t("fcHistoryNone")}</p>`,
      foot: { effect: this.esc(this.t("fcLastReadOnly")), main: `<button type="button" class="btn primary" data-fc-history="0">${this.t("fcHistoryBack")}</button>` },
    });
  }

  // "Close the pass": cards still open stay as findings in the list and come back as cards in the next pass.
  fcClose() {
    const open = this.fcWayCounts().open;
    this.confirmAsk(this.tCount("fcCloseAsk", open), async () => {
      await this.firstCleanupSet({ action: "close", open });
      this.render();
    }, { title: this.t("fcCloseTitle"), yes: this.t("fcCloseYes"), danger: false });
  }

  // "Cancel": the tour starts over from the welcome page; what was decided in it stays decided.
  fcReset() {
    this.confirmAsk(this.t("fcResetAsk"), async () => {
      if (!await this.firstCleanupSet({ action: "reset" })) return;
      this.fcFocus = ""; this.fcTotal = {}; this.fcToast = null;
      this.fcWizSet(0);
      this.render();
    }, { title: this.t("fcResetTitle"), yes: this.t("fcResetYes"), danger: true });
  }

  // Leaving the wizard for another page (the way back to where it was opened from): the tour stays where it stands.
  fcWizLeave() {
    if (this.decide?.edit) this.decide = null;
    this.fcWiz = null; this.findingStage = 0;
    this.clearFindingFilters(); this.findingStatus = this.defaultFindingStatus();
  }

  // "Pause": the tour is put down where it stands; the chip leads back to it.
  fcWizExit() {
    if (this.decide?.edit) this.decide = null;
    this.fcWiz = null; this.findingStage = 0;
    this.viewTrail = this.viewTrail.filter(e => e.view !== "findingsNav");
    this.view = "findingsNav"; this.selected = null; this.pages = {};
    this.clearFindingFilters(); this.findingStatus = this.defaultFindingStatus();
    this.render();
  }

  fcStepper(n) {
    const done = this.fc?.state?.done || [], closed = Boolean(this.fc?.state?.closed_at);
    const items = this.fcSteps().map(i => {
      // A closed pass counts every stage as done; one with cards left says so in its note.
      const left = this.stageCount(i), isDone = done.includes(i) && (!left || closed), back = i < n && n <= 5;
      return { label: this.t(`fcStage${i}`), state: isDone ? "done" : i === n ? "cur" : "todo", note: isDone ? (left ? this.t("fcStageLeft") : this.t(this.fcWord("fcStageClear", "fcStepClear"))) : "", attrs: back ? `data-fc-goto="${i}"` : undefined };
    });
    return this.stepper(items, this.t("fcStepsLabel"));
  }

  // The menu of a page of the tour: each item its icon, name and, where it helps, a sentence on what it does.
  // An item is { icon, label (html), attrs, hint }.
  fcMenu(items) {
    const list = items.filter(Boolean);
    if (!list.length) return "";
    return `<details class="rowmenu fcmenu"><summary aria-label="${this.esc(this.t("rowMenu"))}"><ha-icon icon="mdi:dots-vertical"></ha-icon></summary><div class="menupop">${list.map(i => `<button type="button" class="menuitem" ${i.attrs}><ha-icon icon="${i.icon}"></ha-icon><span>${i.label}${i.hint ? `<small>${this.esc(i.hint)}</small>` : ""}</span></button>`).join("")}</div></details>`;
  }

  // The welcome: how things stand in its head (the levels of the list as chips, what hangs on a cause, the pass before),
  // the five stages with what each holds, and the two ways in the foot, the recommended one as its button.
  fcWelcome() {
    const t = (k, p) => this.t(k, p), esc = v => this.esc(v), n = v => this.formatNumber(v);
    // The devices of stage 2 that are off for good can wait; the suggestions of stage 2 are no findings.
    const important = this.fcOpenIn(1, 3), suggestions = (this.oftenSuggestions?.() || []).length;
    const cardsIn = steps => steps.reduce((sum, i) => sum + this.fcOpenCards(i).size, 0), cards = cardsIn([1, 3]), all = cardsIn([1, 2, 3, 4, 5]);
    // The numbers are those of the tabs of the list (a cause with its follow-ups once); the ways name their cards.
    const levels = ["now", "soon", "whenever"].map(l => [l, this.levelCount(l)]), open = this.fcOpenShown();
    const shortHint = t("fcShortWay", { now: t("level_now"), soon: t("level_soon"), cards: this.tCount("fcCards", cards) });
    const allHint = [t("fcAllWay", { cards: this.tCount("fcCards", all) }), suggestions ? this.tCount("fcAllSuggest", suggestions) : "", t("fcPauseAny")].filter(Boolean).join(" ");
    const hint = { now: "fcWelNowHint", soon: "fcWelSoonHint", whenever: "fcWelLaterHint" };
    // The explanation of a level is its tooltip, shown on focus and a long press too, and read with it.
    const lvl = levels.map(([l, c]) => `<span tabindex="0" data-tip="${esc(t(hint[l]))}" data-tip-plain="1" class="fixchip lvl${c ? "" : " none"} lvl-${l}"><strong>${n(c)}</strong>${t(`level_${l}`)}<small class="sr-only">. ${esc(t(hint[l]))}</small></span>`).join("");
    const watched = this.fcWatched(), following = this.fcFollowing(), gone = this.leftoverCount();
    const facts = [
      following ? this.fixChip("link-variant", this.tCount("fcFollowsChip", following), "hint", this.tCount("fcWelFollow", following)) : "",
      gone ? this.fixChip("archive-outline", t(gone === 1 ? "wzSumEntriesOne" : "wzSumEntries", { n: n(gone) }), "hint", this.tCount("fcWelGone", gone)) : "",
      watched ? this.fixChip("eye-outline", t("overviewQuiet", { n: n(watched) }), "hint", this.tCount("fcWelWatched", watched)) : "",
    ].join("");
    // The stages as rows: what each one is and how much it holds. The two of "only what matters" carry a star.
    const rows = [1, 2, 3, 4, 5].map(i => {
      const c = this.stageCount(i), key = [1, 3].includes(i);
      return `<div class="fcrow" title="${esc(t(`fcStage${i}Hint`))}"><span class="fcnum${c ? "" : " ok"}">${c ? i : '<ha-icon icon="mdi:check"></ha-icon>'}</span><span class="fcrname"><b>${t(`fcStage${i}`)}</b>${key && important ? ` <ha-icon class="fcstar" icon="mdi:star-outline" title="${esc(t("fcOnlyImportant"))}"></ha-icon><i class="sr-only">${esc(t("fcOnlyImportant"))}</i>` : ""}</span><span class="fcrres">${t(`fcStage${i}Hint`)}</span>${c ? `<span class="pill mute">${t("fcLeft", { n: n(c) })}</span>` : `<span class="pill ok">${t("fcSumNone")}</span>`}<span></span></div>`;
    }).join("");
    const off = this.fcReadOnly() ? this.notice("warn", t("fcOffWelcome", { mode: this.modeName() }), { extra: `<button type="button" class="linkbtn" data-goto-protection>${t("modeBlockLink")}</button>` }) : "";
    const begin = (attr, label, tip, primary) => `<button type="button" class="btn${primary ? " primary" : ""}" ${attr} title="${esc(tip)}">${t(label)}</button>`;
    const foot = important
      ? { effect: esc(`${shortHint} ${t("fcPauseAny")}`), more: begin("data-fc-begin", "fcAll", allHint, false), main: begin("data-fc-begin-short", "fcOnlyImportant", shortHint, true) }
      : { effect: esc(allHint), main: begin("data-fc-begin", "fcAll", allHint, true) };
    const title = this.tCount("fcWelTitle", open);
    return this.fcPage({
      anim: "welcome", sr: title,
      head: { icon: "mdi:broom", question: esc(title), objLine: this.fcLastLine(), chips: `${lvl}${facts}` },
      body: `${off}<div class="fcrows fcstages">${rows}</div>`, foot,
    });
  }

  // The end after the important ones only: it claims no more than that, names what is left as chips and offers to put the
  // rest off. The recommended way is the button of the foot, going on beside it; the rest is in the menu.
  fcShortEnd() {
    const t = (k, p) => this.t(k, p), esc = v => this.esc(v), n = v => this.formatNumber(v);
    // "The rest to Later" holds stages 4 and 5 only; the devices of stage 2 wait for their own answer.
    // Cards, as the counter above counts them; "the rest to Later" names findings, which is what it puts off.
    const calm = this.fcOpenIn(4, 5), devices = this.stageOpen(2).length, following = this.fcFollowing();
    // What is marked for a plan has an answer; it only has not run yet.
    const marked = new Set([1, 2, 3].flatMap(s => this.fcQueued(s)).flatMap(e => e.keys));
    const queued = [1, 3].reduce((c, s) => c + new Set(this.stageOpen(s).filter(f => marked.has(f.key)).map(f => (s === 3 ? this.ownerKey(f) : f.key))).size, 0);
    const important = this.fcLeftCards(1) + this.fcLeftCards(3) + queued;
    const waiting = [important - queued ? this.tCount("fcShortLookHint", important - queued) : "", queued ? this.tCount("fcShortQueued", queued) : ""].filter(Boolean).join(" ");
    const until = new Date(Date.now() + (this.fc.later_days || 90) * 864e5).toLocaleDateString(this.lang), bare = text => text.replace(/[.。]$/, "");
    const chips = [
      calm ? this.fixChip("clock-outline", bare(this.tCount("fcShortCalm", calm))) : "",
      devices ? this.fixChip("devices", this.tCount("outageDevices", devices), "hint", this.tCount("fcShortDevices", devices)) : "",
      following ? this.fixChip("link-variant", this.tCount("fcFollowsChip", following), "hint", this.tCount("fcShortFollow", following)) : "",
    ].join("");
    const look = `<button type="button" class="btn primary" data-fc-lookagain="${this.stageCount(1) ? 1 : 3}">${t("fcShortLook")}</button>`;
    const restLabel = t(important ? "fcShortLaterOnly" : "fcShortLater", { n: n(Math.min(FC_BULK_LIMIT, calm)) });
    const rest = `<button type="button" class="btn primary" data-fc-restlater>${esc(restLabel)}</button>`;
    const go = primary => `<button type="button" class="btn${primary ? " primary" : ""}" data-fc-continue title="${esc(t("fcShortOnHint"))}">${t("fcShortOn")}</button>`;
    const main = important ? look : calm ? rest : go(true);
    const effect = important ? "" : calm ? t("fcShortLaterHint", { date: until }) : t("fcShortOnHint");
    const menu = this.fcMenu([
      important && calm ? { icon: "mdi:clock-outline", label: esc(restLabel), attrs: "data-fc-restlater", hint: t("fcShortLaterHint", { date: until }) } : null,
      { icon: "mdi:format-list-bulleted", label: t("fcToFindings"), attrs: "data-fc-exit" },
      { icon: "mdi:history", label: t("fcHistory"), attrs: 'data-fc-history="1"' },
      { icon: "mdi:restart", label: t("fcNewRound"), attrs: "data-fc-reset" },
    ]);
    const title = important ? this.tCount("fcShortOpen", important) : t("fcShortDone");
    return this.fcPage({
      anim: "short", card: true, cls: "fcend", sr: title,
      head: { icon: important ? "mdi:pause" : "mdi:check-bold", tone: important ? "mute" : "green", question: esc(title), objLine: esc(important ? waiting : calm ? "" : t("fcShortNoCalm")), chips },
      foot: { effect: esc(effect), more: main.includes("data-fc-continue") ? "" : go(false), main: `${menu}${main}` },
    });
  }

  // What was done in the tour, one line per decision. The history is kept on the server with the rest of the tour, so it
  // is the same in every browser and every decision can be undone from there; the copy here is the one just shown.
  fcLogGet() {
    const state = this.fc?.state;
    if (!state) return (this._fcLogNone ||= []);
    return (state.log ||= []);
  }

  // Tells the server about a change of the history; its answer is the whole record, which replaces the copy here.
  async fcLogCall(msg) {
    try {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/first_cleanup_set", ...msg });
      if (Array.isArray(reply?.state?.log)) this.fc = { ...reply, error: "" };
    } catch (err) { this.failed(err); }
  }

  fcLogAdd(entry) {
    const full = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: new Date().toISOString(), ...entry };
    this.fcLogGet().push(full);
    this.fcLogCall({ action: "log_add", entry: full });
    return full;
  }

  fcEntryLabel(e) {
    if (e.action === "later_all") return this.t("fcLogLaterAll", { n: this.formatNumber(e.n || 0) });
    // In the round of stage 4 "keep" also protects the object, and says so.
    if (e.stage === 4 && e.action === "keep") return `${this.t("fcRoundKeep")}${e.n > 1 ? ` · ${this.t("fcLogN", { n: this.formatNumber(e.n) })}` : ""}`;
    if (["keep", "later"].includes(e.action) && e.n === 0) return `${this.t(e.action === "keep" ? "fcKeep" : "fcLater")} · ${this.tCount("fcLogFollows", e.keys?.length || 0)}`;
    if (["keep", "later"].includes(e.action) && e.keys?.length > (e.n ?? 1)) return `${this.t(e.action === "keep" ? "fcKeep" : "fcLater")} · ${this.t("fcLogN", { n: this.formatNumber(e.keys.length) })}`;
    if (["keep", "later"].includes(e.action) && e.n > 1) return `${this.t(e.action === "keep" ? "fcKeep" : "fcLater")} · ${this.t("fcLogN", { n: this.formatNumber(e.n) })}`;
    return this.t({ keep: "fcKeep", later: "fcLater", hidden: "fcLogHidden", mark: "fcLogMark", nothanks: "fcNoThanks", skip: "fcLogSkip", pick: "fcLogPick", fixed: "fcLogFixed", limit: "fcLogLimit", ran: "fcLogRan", rule: "fcLogRule" }[e.action] || "fcLogSkip");
  }

  // The note under the card after an answer: what was done, with the way back for a few seconds. A decision on a
  // finding (it takes one click) always shows it and offers to change time and reason; anything else only for many at once.
  fcNotify(entry, days = 0, said = "") {
    const decision = ["keep", "later", "hidden"].includes(entry.action);
    if (!decision && entry.action !== "later_all" && (entry.n || 1) < 2) return;
    this.fcToast = { id: entry.id, edit: decision, text: `${entry.name ? `${entry.name}: ` : ""}${said || `${this.fcEntryLabel(entry)}${days ? `, ${this.t("decideDays", { n: days })}` : ""}`}` };
    clearTimeout(this._fcToastTimer);
    this._fcToastTimer = setTimeout(() => { if (this.fcToast?.id === entry.id) { this.fcToast = null; this.shadowRoot?.querySelector?.(".toastband")?.remove?.(); this.shadowRoot?.querySelector?.("[data-fc-prev]")?.removeAttribute("hidden"); } }, 12000);
    this._fcToastTimer?.unref?.();
  }

  async fcLift(keys) {
    for (const key of keys) {
      try { await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: key, ignored: false, source: "cleanup" }); }
      catch (err) { if (err?.code !== "not_found") throw err; }
      const f = this.data.findings.find(x => x.key === key);
      if (f) { f.ignored = false; f.ignore_info = null; this._rev++; }
    }
  }

  // Clears the notes the cleanup set ("type:id"); only objects that can carry a note are asked, one that has none any more is fine.
  async fcClearMarks(targets) {
    for (const target of targets || []) {
      const [object_type, ...rest] = target.split(":");
      if (!MARK_TYPES.includes(object_type)) continue;
      try { await this._hass.callWS({ type: "ha_housekeeper/mark_clear", object_type, object_id: rest.join(":"), source: "cleanup" }); }
      catch (err) { if (err?.code !== "not_found") throw err; }
    }
  }

  // Takes one entry of the log back: the decision is lifted, the mark cleared, the skip dropped; the card shows again.
  fcUndo(id) { return this.onlyOnce("fcUndo", () => this.fcUndoRun(id)); }

  async fcUndoRun(id) {
    const log = this.fcLogGet(), i = log.findIndex(e => e.id === id);
    if (i < 0) return;
    const entry = log[i];
    try {
      if (["keep", "later", "hidden"].includes(entry.action)) {
        await this.fcLift(entry.keys || [entry.key]);
        if (entry.stage === 4) await this.fcClearMarks(entry.targets);
      } else if (entry.action === "pick") (entry.keys || [entry.key]).forEach(k => this.round?.picked.delete(k));
      else if (entry.action === "later_all") await this.fcLift(entry.keys || []);
      else if (entry.action === "mark") await this.fcClearMarks(entry.targets);
      else if (entry.action === "nothanks") this.fcUnskipOften(entry.key, entry.keys);
    } catch (err) { this.failed(err); this.render(); return; }
    log.splice(i, 1); this.fcLogCall({ action: "log_remove", entry_id: id });
    if (entry.stage === 4 && this.round && ["keep", "later"].includes(entry.action)) { this.round = { rows: null, picked: this.round.picked, error: "", single: this.round.single, fc: this.round.fc }; this.loadRound(); }
    if (entry.key) this.fcFocus = entry.key;
    if (this.fcToast?.id === id) this.fcToast = null;
    this.render();
    if (!["skip", "nothanks", "pick"].includes(entry.action)) { try { await this.refreshData(); } catch (_) { /* stays on screen */ } this.render(); }
  }

  // "No thanks" of stage 2 taken back: the suggestion is asked about again.
  fcUnskipOften(key, named) {
    const keys = named?.length ? named : key.startsWith("group:") ? this.oftenMembers(key).map(e => `entity:${e}`) : [key];
    for (const k of keys) { delete (this._oftenSkip ||= {})[k]; delete (this._oftenServer ||= {})[k]; }
    this.oftenSend(false, keys, "cleanup");
  }

  // The keys a card button stands for: all findings of the card, or the one named by the button.
  fcKeysOf(el) {
    try { const keys = JSON.parse(el.dataset.keys || "null"); if (Array.isArray(keys) && keys.length) return keys; } catch (_) { /* one key */ }
    return [el.dataset.fcKeep || el.dataset.fcSnooze || el.dataset.fcSkipcard];
  }

  // The cards of a stage that are out of the queue: skipped, or marked for the plan of the stage (stage 1 and 3 keep that plan in the card, until it ran).
  fcSkipped(n) {
    const set = this.fcSkipKeys(n);
    for (const e of this.fcLogGet()) if (e.stage === n && ["pick", "ran"].includes(e.action) && [1, 2, 3].includes(n)) for (const k of e.keys || [e.key]) set.add(k);
    return set;
  }

  // The keys skipped in a stage. In stage 3 a card is an object: a finding that came to a skipped object later is skipped with it, so the card does not split in two.
  fcSkipKeys(n) {
    const keys = new Set(this.fcLogGet().filter(e => e.stage === n && e.action === "skip").flatMap(e => e.keys || [e.key]));
    if (n !== 3 || !keys.size) return keys;
    const open = this.stageOpen(3), owners = new Set(open.filter(f => keys.has(f.key)).map(f => this.ownerKey(f)));
    for (const f of open) if (owners.has(this.ownerKey(f))) keys.add(f.key);
    return keys;
  }

  // What was answered: not the skips, and not what is only marked for the plan (nothing happened to it yet).
  fcDecided() { return this.fcLogGet().filter(e => !["skip", "pick"].includes(e.action)).reduce((c, e) => c + (e.n ?? 1), 0); }

  // The figures of the closing page, each in its own unit: findings answered, marks set, suggestions declined, findings
  // marked for the plan that no plan has removed yet, and how many findings came in since the start.
  fcFacts() {
    const log = this.fcLogGet(), sum = (...actions) => log.filter(e => actions.includes(e.action)).reduce((c, e) => c + (e.n ?? 1), 0);
    const keep = sum("keep"), later = sum("later", "later_all"), marks = sum("mark"), declined = sum("nothanks");
    // Answers of the cards that hide a finding, and the marks set from a card (they stand for findings, not for suggestions of stage 2).
    // In stage 2 a mark on a device card names findings (their keys hold "|"), one on a suggestion names an object.
    const ofFindings = e => e.stage !== 2 || (e.keys || [e.key]).some(k => String(k).includes("|"));
    const cardMarks = log.filter(e => e.action === "mark" && ofFindings(e)).reduce((c, e) => c + (e.n ?? 1), 0);
    const left = this.fcStaged().length, start = this.fc.state.start_count || 0, findings = keep + later + sum("hidden") + sum(...FC_FINAL_ACTIONS) + cardMarks;
    const picked = new Set(log.filter(e => e.action === "pick" && e.stage === 4).flatMap(e => e.keys || [e.key]));
    const pending = (this.data?.findings || []).filter(f => !f.ignored && picked.has(f.key)).length;
    // The marks of the cards are already among the findings: only those of stage 2 (suggestions) come on top.
    const stageMarks = marks - cardMarks;
    return { keep, later, marks, declined, findings, cardMarks, done: findings + stageMarks + declined, left, start, pending, fresh: Math.max(0, left - (start - findings)) };
  }

  // The end: what was done, what is still open with a way to each part, what comes back, and the next visit.
  // What the log says about one stage: the answers by kind, as words.
  fcStageParts(n) {
    const mine = this.fcLogGet().filter(e => e.stage === n), sum = (...actions) => mine.filter(e => actions.includes(e.action)).reduce((c, e) => c + (e.n ?? 1), 0);
    return [[sum("keep"), "fcSumKeep"], [sum("later", "later_all"), "fcSumLater"], [sum("hidden"), "fcSumHidden"], [sum("mark"), "fcSumMark"], [sum("nothanks"), "fcSumDeclined"], [sum("pick"), "fcSumPick"]].filter(([c]) => c).map(([c, k]) => this.tCount(k, c));
  }

  // The closing page: how it went as chips in its head (cards done, put off, left open, the share of the findings), what is
  // still pending, one list of the stages with their result and what is left, and in the foot the one way on that fits.
  fcFinish() {
    const facts = this.fcFacts(), left = facts.left, following = this.fcFollowing(), n = v => this.formatNumber(v), t = (k, p) => this.t(k, p), esc = v => this.esc(v);
    const mode = !left ? "all" : facts.done ? "done" : "none";
    const until = new Date(Date.now() + (this.fc.later_days || 90) * 864e5).toLocaleDateString(this.lang);
    const parts = [facts.keep ? t("fcSumKeep", { n: n(facts.keep) }) : "", facts.later ? t("fcSumLater", { n: n(facts.later) }) : "", facts.marks ? this.tCount("fcSumMark", facts.marks) : "", facts.declined ? t("fcSumDeclined", { n: n(facts.declined) }) : ""].filter(Boolean).join(" · ");
    const way = this.fcWayCounts(), bare = text => text.replace(/[.。]$/, "");
    const laterCards = this.fcLogGet().filter(e => ["later", "later_all"].includes(e.action) && e.n !== 0).length;
    // Cards still open: the page does not say "finished", and its button leads to the first of them.
    // Closed by hand: the cards left open wait for the next pass, and the page says the pass is over.
    const closedAt = mode === "done" && way.open ? this.fc?.state?.closed_at : null;
    const open = mode === "done" && way.open && !closedAt, firstOpen = open ? this.fcSteps().find(x => this.fcOpenCards(x).size || (x === 2 && (this.oftenSuggestions?.() || []).length)) : 0;
    const sug = this.fcSteps().includes(2) ? (this.oftenSuggestions?.() || []).length : 0;
    const sub = mode === "all" ? t("fcEndSubAll") : closedAt ? t("fcEndSubClosed", { date: new Date(closedAt).toLocaleDateString(this.lang), cards: this.tCount("fcCards", way.done), findings: this.oftenFindings(facts.findings) }) : open ? t("fcEndSubOpen", { cards: this.tCount("fcCards", way.done), open: this.tCount("fcCards", way.open) }) : mode === "done" ? t("fcEndSubCards", { cards: this.tCount("fcCards", way.done), findings: this.oftenFindings(facts.findings) }) : this.tCount("fcEndSubNone", left, { now: n(left) });
    const rows = [1, 2, 3, 4, 5].map(stage => {
      const c = this.stageCount(stage), fresh = c && this.fcIsNew(this.stageOpen(stage)) ? t("fcNewPill") : "";
      const result = mode === "none" ? "" : [...this.fcStageParts(stage), fresh].filter(Boolean).join(" · ") || (c ? "" : t("fcSumNone"));
      const cards = c ? this.fcOpenCards(stage).size : 0, sugs = stage === 2 ? (this.oftenSuggestions?.() || []).length : 0;
      const label = stage === 2 ? [sugs ? this.tCount("fcSumSuggest", sugs) : "", cards ? this.tCount("fcCardsOpen", cards) : ""].filter(Boolean).join(" · ") : cards ? this.tCount("fcCardsOpen", cards) : this.oftenFindings(c);
      const pill = c ? `<span class="pill ${stage === 1 && mode === "none" ? "warn" : "mute"}">${label}</span>` : `<span class="pill ok">${t("fcEndDone")}</span>`;
      const num = c ? `<span class="fcnum">${stage}</span>` : `<span class="fcnum ok"><ha-icon icon="mdi:check"></ha-icon></span>`;
      return `<button type="button" class="fcrow" data-fc-openlist="${stage}">${num}<span class="fcrname"><b>${t(`fcStage${stage}`)}</b></span><span class="fcrres">${esc(result)}</span>${pill}<ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
    }).join("") + (following ? `<button type="button" class="fcrow" data-fc-openlist="0"><span class="fcnum"><ha-icon icon="mdi:link-variant"></ha-icon></span><span class="fcrname"><b>${t("fcEndFollow")}</b> <small>${t("fcEndFollowSub")}</small></span><span class="fcrres"></span><span class="pill mute">${t(following === 1 ? "fcEndFollowN1" : "fcEndFollowN", { n: n(following) })}</span><ha-icon icon="mdi:chevron-right"></ha-icon></button>` : "");
    const pending = facts.pending ? this.notice("info", this.tCount("fcPendingPlan", facts.pending), { cls: "fcpending", extra: `<button type="button" class="btn" data-fc-goto="4">${t("fcPendingGo")}</button>` }) : "";
    // The figures are chips: their note (for how many findings, when they come back) is their tooltip. On a phone the share
    // of the findings is left out, so that the page fits.
    const kpi = (icon, text, label, note, tone = "") => this.fixChip(icon, text, tone, [label, note].filter(Boolean).join(": "));
    const pct = facts.start ? Math.min(100, Math.round(facts.findings / facts.start * 100)) : 0;
    const chips = mode === "none" ? "" : [
      kpi("check", this.tCount("fcCardsDoneN", way.done), t("fcKpiCards"), [bare(this.tCount("fcForFindings", facts.findings)), parts].filter(Boolean).join(": ")),
      laterCards ? kpi("clock-outline", t("fcSumLater", { n: n(laterCards) }), t("fcKpiLater"), facts.later ? `${bare(this.tCount("fcForFindings", facts.later))}, ${t("fcEndLaterBack", { date: until })}` : "") : "",
      closedAt ? kpi("debug-step-over", this.tCount("fcLogClosedLeft", way.open), t("fcKpiLeft"), [sug ? this.tCount("fcSumSuggest", sug) : "", left ? t("fcKpiLeftNote", { findings: this.oftenFindings(left) }) : ""].filter(Boolean).join(" · "), "hint")
        : way.open ? kpi("cards-outline", this.tCount("fcCardsOpen", way.open), t("fcKpiOpenCards"), [sug ? this.tCount("fcSumSuggest", sug) : "", left ? this.oftenFindings(left) : ""].filter(Boolean).join(" · "), "warn") : "",
      mode === "done" && facts.start ? this.fixChip("chart-arc", `${t("fcEndBar", { p: pct, start: n(facts.start) })}${facts.fresh ? ` · ${t("fcEndBarFresh", { n: n(facts.fresh) })}` : ""}`, "hint fcpct") : "",
    ].join("");
    const item = (icon, label, attrs) => ({ icon, label: t(label), attrs });
    const exit = item("mdi:format-list-bulleted", "fcToFindings", "data-fc-exit"), hist = item("mdi:history", "fcHistory", 'data-fc-history="1"'), again = { ...item("mdi:restart", "fcEndNewRoundBtn", "data-fc-newround"), hint: t("fcNextTip") };
    const btn = (attrs, label) => `<button type="button" class="btn primary" ${attrs}>${t(label)}</button>`;
    const foot = mode === "none" ? { menu: [exit, hist], main: btn('data-fc-goto="1"', "fcEndStart") }
      : open ? { effect: t("fcNextTip"), more: `<button type="button" class="btn" data-fc-close>${t("fcCloseBtn")}</button>`, menu: [exit, hist, again], main: btn(`data-fc-goto="${firstOpen}"`, "fcEndGoOpen") }
        : closedAt ? { effect: t("fcNextTipDate", { date: new Date(Date.parse(closedAt) + 30 * 864e5).toLocaleDateString(this.lang) }), menu: [hist, again], main: btn("data-fc-exit", "fcToFindingsAll") }
          : { effect: t("fcNextTip"), menu: [hist, item("mdi:arrow-left", "fcEndBack", 'data-fc-goto="5"'), again], main: btn("data-fc-exit", "fcToFindings") };
    const title = t(open ? "fcEndTitle_open" : `fcEndTitle_${mode}`);
    return this.fcPage({
      anim: "finish", card: true, cls: "fcend", sr: title,
      head: { icon: mode === "none" ? "mdi:pause" : "mdi:check-bold", tone: mode === "none" ? "mute" : "green", question: esc(title), objLine: esc(sub), chips },
      body: `${pending}${closedAt ? "" : `<div class="fcrows">${rows}</div>`}`,
      foot: { effect: esc(foot.effect || ""), more: foot.more || "", main: `${this.fcMenu(foot.menu)}${foot.main}` },
    });
  }

  // Every decision of the tour, the newest first, each with its way back in the menu of its row.
  fcHistoryPanel() {
    const log = [...this.fcLogGet()].reverse(), st = this.fc?.state || {};
    // The close of the pass stands on top: it is no decision on a card and has no way back here (a stage opened again opens the pass).
    const closed = st.closed_at ? `<li class="fchclosed"><span class="fchstage">${this.esc(new Date(st.closed_at).toLocaleDateString(this.lang))}</span><span class="fchtext"><b>${this.t("fcLogClosed")}</b>${st.closed_open ? ` · ${this.esc(this.tCount("fcLogClosedLeft", st.closed_open))}` : ""}</span></li>` : "";
    const rows = closed + log.map(e => `<li><span class="fchstage">${this.fcShort() ? this.t(`fcStage${e.stage}`) : this.t("fcStage", { n: e.stage })}</span><span class="fchtext">${e.name ? `<b>${this.esc(e.name)}</b> · ` : ""}${this.esc(this.fcEntryLabel(e))}</span>${FC_FINAL_ACTIONS.includes(e.action) ? "" : this.rowMenuHtml([["mdi:undo", "fcUndo", `data-fc-undo="${this.esc(e.id)}"`]])}</li>`).join("");
    const cut = this.fc?.state?.log_dropped ? this.t("fcHistoryCut", { n: this.formatNumber(this.fc.state.log_dropped) }) : "";
    return this.fcPage({
      anim: "history", card: true, sr: this.t("fcHistory"),
      head: { icon: "mdi:history", tone: "mute", question: this.esc(this.t("fcHistory")), objLine: this.esc(this.t("fcHistoryHint")) },
      body: rows ? `<ul class="fchist">${rows}</ul>` : `<p class="factnote">${this.t("fcHistoryNone")}</p>`,
      foot: { effect: this.esc(cut), main: `<button type="button" class="btn primary" data-fc-history="0">${this.t("fcHistoryBack")}</button>` },
    });
  }

  // The part still open from the end page: the list of the stage, outside the tour.
  fcOpenList(n) {
    this.fcWiz.on = false; this.selected = null; this.pages = {};
    if (n === 4) { this.openRound(); return; }
    this.noteJump("findingsNav");
    this.view = "findingsNav"; this.clearFindingFilters(); this.findingStatus = "";
    if (n === 2) (this.folds ||= {}).often = true;
    if (n !== 2 || this.stageOpen(2).length) this.findingStage = n;
    this.render();
  }

  // Stage 5 asks one question; "Look first" shows the list of the stage in the same frame.
  fcLaterCard(count) {
    if (!count) return this.fcDoneCard(5, this.t("fcNothing"));
    const open = this.stageOpen(5), days = this.fc.later_days || 90, n = this.formatNumber(count), t = (k, p) => this.t(k, p);
    const owners = new Set(open.map(f => this.ownerKey(f))).size, followers = open.reduce((sum, f) => sum + this.fcFollowers(f), 0);
    const date = d => new Date(Date.now() + d * 864e5).toLocaleDateString(this.lang), esc = v => this.esc(v);
    this.fcCardCtx = { n: 5, keys: ["rest:5"], f: { key: "", object_id: "" }, key: "" };
    const is = followers ? `${t("fcRestIs")} ${this.tCount("fcRestHang", followers)}` : t("fcRestIsFree");
    const question = t("fcAskHead", { name: this.tCount("fcRestHead", count), what: is });
    // The facts of "Details" are the object line (level, how many objects) and a chip (what hangs on them).
    const objLine = esc([t("level_whenever"), this.tCount("fcRestAt", owners)].join(" · "));
    const chips = this.fixChip("link-variant", followers ? t("causeFollowers", { n: this.formatNumber(followers) }) : t("fcInfoNothing"), followers ? "" : "hint", t("fcInfoLinks"));
    // The usual time is recommended; the other times are answers beside it, each saved by the button of the foot.
    const label = d => `${this.tCount("fcLaterGo", count)} · ${t("decideDays", { n: d })}`;
    const rows = [days, ...[30, 90, 180, 365].filter(d => d !== days)].slice(0, FIX_SHOWN).map(d => ({
      id: `d${d}`, rec: d === days, icon: d === days ? "mdi:clock-outline" : "mdi:calendar-clock", name: esc(t("decideDays", { n: d })), hint: t("fcRestBackOn", { date: date(d) }), effect: t("fcRestSafe"), label: label(d),
      action: d === days ? `<button type="button" class="btn" data-fc-later>${esc(label(d))}</button>` : `<button type="button" class="btn" data-fc-restdays="${d}">${esc(label(d))}</button>`,
    }));
    const skip = `<button type="button" class="btn quiet" data-fc-next>${t(this.fcWord("fcSkip", "fcSkipStep"))}</button>`;
    const body = this.fcChoices({ card: "rest:5", groups: [{ id: "fxg-sort", name: t("fixGroupSort"), sub: t("fixGroupSortSub"), rows }], skip });
    return this.fcFrame({ anim: "5:rest", icon: "mdi:clock-outline", question: esc(question), sr: question, objLine, chips, pos: this.fcCardPos(5, 1), body });
  }

  fcEmpty() { return this.fcDoneCard(this.fcWiz?.step || 1, this.t("fcNothing")); }

  // A stage without a card to answer, built like a card: what it says in the head, the skipped ones as a chip, and in the
  // foot "Show the skipped ones again" and the way on, whose button the tour puts in the place of <!--fcnext-->.
  // "Undo last" is an item of the menu in the head row, as on the cards.
  fcDoneCard(n, text, skipped = 0) {
    const again = skipped ? this.fcAgainBtn() : "";
    const chips = skipped ? this.fixChip("debug-step-over", this.t("fcPosSkipped", { n: this.formatNumber(skipped) })) : "";
    const where = `${this.t(this.fcWord("fcStageOf", "fcShortStep"), { n: this.fcNumber(n) })} · ${this.t(`fcStage${n}`)}`;
    return this.fcPage({
      anim: `${n}:done`, card: true, sr: text,
      head: { icon: skipped ? "mdi:debug-step-over" : "mdi:check-circle-outline", tone: skipped ? "amber" : "green", question: this.esc(text), objLine: this.esc(where), chips },
      foot: { more: skipped ? "<!--fcnext-->" : "", main: skipped ? again : "<!--fcnext-->" },
    });
  }

  fcFollowers(f) { return this.causeList().find(c => c.finding_key === f.key)?.total_followers || 0; }

  // The findings of a stage still to be looked at, the worst first (stage 1: the most follow-ups first).
  fcQueue(n) {
    return this.stageOpen(n).filter(f => !this.fcSkipped(n).has(f.key))
      .sort((a, b) => (n === 1 ? this.fcFollowers(b) - this.fcFollowers(a) : 0) || this.impactScore(b) - this.impactScore(a) || a.key.localeCompare(b.key));
  }

  // The cards of a stage: the findings of one object are one card (stage 3), so one answer covers them all.
  fcUnits(n) {
    const queue = this.fcQueue(n);
    if (n !== 3) return queue.map(f => [f]);
    const groups = new Map();
    for (const f of queue) { const owner = this.ownerKey(f); (groups.get(owner) || groups.set(owner, []).get(owner)).push(f); }
    return [...groups.values()];
  }

  // Cards skipped in a stage that are still open, counted as the cards of ``fcOpenCards`` (stage 3: one per object; stage 2: suggestions too).
  fcSkippedCards(n) {
    const skipped = this.fcSkipKeys(n);
    if (!skipped.size) return 0;
    const cards = [...this.fcOpenCards(n)].filter(([card, found]) => card !== "plan" && found.some(f => skipped.has(f.key))).length;
    return cards + (n === 2 ? (this.oftenSuggestions?.() || []).filter(x => skipped.has(x.key)).length : 0);
  }

  // The open cards of a stage, skipped ones included, not those marked for a plan: what every figure of the tour counts.
  fcLeftCards(n) {
    if (n === 5) return this.stageCount(5);  // the rest of stage 5 is one card; its figure is the findings it puts off
    return [...this.fcOpenCards(n).keys()].filter(card => card !== "plan").length + (n === 2 ? (this.oftenSuggestions?.() || []).length : 0);
  }

  // "All cards are looked at, n skipped ones stay open", or that the stage is through.
  fcCardsLeftText(skipped, n) { return skipped ? this.tCount("fcCardsLeft", skipped) : this.t("fcStageSeen", { name: this.t(`fcStage${n}`) }); }

  // The figure at the right of a card: how many are left in its stage, and the skipped ones with the way to them.
  fcCardPos(n, left) {
    const skipped = this.fcSkippedCards(n);
    const wait = skipped ? ` · ${this.t("fcPosSkipped", { n: this.formatNumber(skipped) })} · <button type="button" class="linkbtn" data-fc-again>${this.t("fcPosAgain")}</button>` : "";
    // The head row names the stage or step already, so the figure needs neither word.
    return `${this.tCount("fcPosLeft", left)}${wait}`;
  }

  // An answer of the card is picked: its details show beside the list. The note opens its form; another answer closes the forms.
  fcPickSet(id) {
    const ctx = this.fcCardCtx;
    if (!ctx) return;
    this.fcPick = { card: ctx.keys.join(), id };
    if (id === "mark") { if (!(this.markForm && this.fcMarkCtx)) return this.fcMarkOpen(ctx.key, ctx.keys); this.render(); return; }
    this.decide = this.decide?.fc && !this.decide.edit ? null : this.decide; this.markForm = null; this.fcMarkCtx = null;
    if (this.excForm?.here) this.excForm = null;
    this.render();
  }

  // Opens the list behind a chip of the card (who uses it, the follow-ups, its findings), or closes it.
  fcPopSet(id) {
    const card = this.fcCardCtx?.keys.join() || "";
    this.fcPop = this.fcPop?.card === card && this.fcPop.id === id ? null : { card, id };
    this.render();
    this.shadowRoot?.querySelector?.(`[data-fc-pop="${id}"]`)?.focus?.();
  }

  // The actions of a card as tiles, in groups that say what they apply to: icon, name and a sentence on what it does.
  // A group is {label, items}, an item {attr, label, icon, hint, rec, sel, primary}; ``sel`` is left out for a button that does something at once.
  fcActBox(groups) {
    const btn = i => `<button type="button" class="fcbtn fcgo${i.rec || i.primary ? " rec" : ""}${i.sel ? " sel" : ""}"${i.sel === undefined ? "" : ` aria-pressed="${i.sel}"`} ${i.attr}><ha-icon icon="${i.icon}"></ha-icon><span>${i.rec ? `<em class="fctag">${this.t("fcRecTag")}</em>` : ""}<b>${i.label}</b><small>${this.esc(i.hint)}</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
    const rows = groups.filter(g => g.items.length).map(g => `<div class="fcgrp">${g.label ? `<div class="fcgl">${this.t(g.label)}</div>` : ""}<div class="fcbtns">${g.items.map(btn).join("")}</div></div>`).join("");
    return `<div class="fcactions">${rows}</div>`;
  }

  // The focus on a card of the cleanup. After an answer the next card stands in its place with the same buttons: the focus
  // goes to its heading, so a second Enter does not answer a finding nobody has read.
  fcFocusSave(el) {
    if (!el.closest?.(".fccard")) return null;
    return { card: this._fcAnim?.id || "", head: el.localName === "h3" };
  }

  fcFocusCard(saved) {
    if (saved?.card === undefined || (!saved.head && saved.card === (this._fcAnim?.id || ""))) return false;
    const head = this.shadowRoot.querySelector?.(".fccard h3");
    if (!head) return false;
    head.setAttribute("tabindex", "-1");
    head.focus({ preventScroll: true });
    return true;
  }

  // A card shows with a short slide-in when it is a new one; renders of the same card within the moment keep it running.
  fcAnim(id) {
    const now = Date.now();
    if (this._fcAnim?.id !== id) { this._fcScroll = Boolean(this._fcAnim); this._fcAnim = { id, at: now }; }
    return now - this._fcAnim.at < 400 ? " fcin" : "";
  }

  // The cards of stage 1 and 3: one finding at a time with the three answers and what each one does.
  fcCards(n) {
    const units = this.fcUnits(n), queue = units;
    // The vorgemerkte plan runs in the place of the card; when all cards are through, the queued actions are the one card left.
    if (this.fcQueueRun && this.fcPlanKey) return "";
    if (!queue.length && this.fcQueued(n).length) return this.fcQueueCard(n);
    if (!queue.length) {
      const rest = this.fcSkippedCards(n);
      return this.fcDoneCard(n, this.fcCardsLeftText(rest, n), rest);
    }
    const unit = (this.fcFocus && queue.find(u => u.some(x => x.key === this.fcFocus))) || queue[0], keys = unit.map(x => x.key), many = unit.length > 1, kattr = `data-keys="${this.esc(JSON.stringify(keys))}"`, key = many ? this.ownerKey(unit[0]) : this.findingKey(unit[0]);
    // A card of several findings speaks about the one on the object itself, where there is exactly one kind of it.
    const main = many ? this.fcMainFinding(unit, key) : unit[0], f = main || unit[0], obj = this.findObject(key);
    this.ensureAutoPause();
    const facts = many ? this.fcGroupFacts(unit, key, obj, main) : { ...this.fcPlainParts(f, key, obj), group: null, lists: [] };
    if (!many && facts.outage) facts.lists.push(this.fcUsersList(key, obj));
    const group = facts.group;
    // Several findings of one kind that is no outage (two broken references of one automation) are recommended as a whole, as without a leading one.
    const rec = !many || (main && OUTAGE_RULES.includes(main.rule_id)) ? this.fcRecCard(f, key) : this.fcRecMany(unit, key, obj);
    // What is open on the card is what is picked: one form at a time. A note of an entity may stand at its device.
    if (this.decide?.fc && !this.decide.edit && !keys.includes(this.decide.key)) this.decide = null;
    if (this.fcMarkCtx && ((this.markForm?.at || this.markForm?.key) !== key || this.fcMarkCtx.keys.join() !== keys.join())) { this.fcMarkCtx = null; if ((this.markForm?.at || this.markForm?.key) === key) this.markForm = null; }
    const chosen = this.decide?.fc && !this.decide.edit ? this.decide.kind : this.markForm && this.fcMarkCtx ? "mark" : "";
    this.fcCardCtx = { n, keys, f, key };
    this.fcEnsureWays(f, key, obj);
    const check = Boolean(group || (obj && OUTAGE_RULES.includes(f.rule_id) && (!this.fcFixable(f, key) || this.fcEntityOutage(f, key))));
    const options = this.fcOptions({ f, keys, key, obj, many, rec, chosen, kattr, group, may: check ? facts.may : "" });
    // The head band: the question with the object as its link, the object line in plain type, one line of chips.
    const name = obj ? `<button type="button" class="link" data-object="${this.esc(key)}">${this.esc(obj.name || obj.object_id)}</button>` : this.esc(f.object_id);
    const since = f.first_detected_at || f.first_seen_at, span = since ? this.spanText(Math.max(0, (Date.now() - Date.parse(since)) / 3600000)) : "";
    const asked = !many && f.rule_id === "device.down" && obj && since;
    const question = asked ? this.t("fixDownQuestion", { name: "\u0001", span }) : this.t("fcAskHead", { name: "\u0001", what: facts.what });
    const plainName = obj ? obj.name || obj.object_id : f.object_id;
    const titled = this.fcCardName(obj, name, plainName);
    const objLine = this.fcObjectLine(obj, titled.named) || this.esc(f.object_id), may = !check && facts.may ? this.esc(facts.may) : "";
    const follows = this.fcFollowerKeys(keys, "snooze").map(k => this.data.findings.find(x => x.key === k && !x.ignored)).filter(Boolean);
    if (follows.length) facts.lists.unshift({ id: "follows", icon: "mdi:link-variant", text: this.tCount("fcFollowsChip", follows.length), head: this.tCount("fcFollowsHead", follows.length), note: this.t("fcFollowsCover"), rows: follows.map(x => { const k = this.findingKey(x), o = this.findObject(k); return this.fcRow(k, "mdi:flash-outline", "mute", o?.name || x.object_id, o ? `${this.t(o.object_type)} · ${this.fcShortSaid(x)}` : this.findingTitle(x)); }) });
    // The level is the stage, so the card does not say it again; what is new since the start is a chip.
    const own = many && !main ? "" : this.fixChips({ ...f, impact: null }, obj || {}, { since, outage: OUTAGE_RULES.includes(f.rule_id) && Boolean(since), cause: null, own: false, asked: Boolean(asked) });
    const { chips, popover } = this.fcChipLists(facts.lists, keys.join());
    return this.fcFrame({ anim: `${n}:${keys.join()}`, icon: this.fcIcon(obj?.object_type), question: this.esc(question).replace("\u0001", titled.html), sr: question.replace("\u0001", titled.plain), objLine, may, chips: `${own}${chips}`, popover, pos: this.fcCardPos(n, queue.length), fresh: this.fcIsNew(unit), body: options });
  }

  // The icon of the head band of a card for the kind of its object.
  fcIcon(type) { return FC_USER_ICONS[type] || { device: "mdi:devices", entity: "mdi:flash-outline" }[type] || "mdi:puzzle-outline"; }

  // The lists of a card behind chips of its head (who uses it, the follow-ups, its findings): a chip with rows opens its
  // list as a popover over the card, one without rows is a quiet chip. ``card`` names the card the open list belongs to.
  // A list is { id, icon, text, head, note, rows }.
  fcChipLists(lists, card) {
    const pop = this.fcPop?.card === card ? lists.find(l => l.id === this.fcPop.id && l.rows.length) : null;
    const chip = l => (l.rows.length
      ? `<button type="button" class="fixchip pop${pop === l ? " open" : ""}" data-fc-pop="${l.id}" aria-haspopup="dialog" aria-expanded="${pop === l}" title="${this.esc(l.head)}"><ha-icon icon="${l.icon}"></ha-icon>${this.esc(l.text)}</button>`
      : `<span class="fixchip hint" title="${this.esc(l.note)}"><ha-icon icon="${l.icon}"></ha-icon>${this.esc(l.text)}</span>`);
    const popover = pop ? `<div class="popover" role="dialog" aria-label="${this.esc(pop.head)}" data-fc-popover><div class="pophead"><b>${this.esc(pop.head)}</b>${pop.note ? `<small>${this.esc(pop.note)}</small>` : ""}</div><div class="poplist">${pop.rows.join("")}</div></div>` : "";
    return { chips: lists.map(chip).join(""), popover };
  }

  // The frame of every card of the tour, built like the page to handle a finding: the head band with the question
  // (``question`` as html, the object its link; ``sr`` the same in plain words), the object line in plain type, one line
  // of chips with their lists, and at the right how many cards are left; under it the answers and the foot (``body``).
  // The progress of the way becomes the top edge of the card. "New since the start" stands under the figure, so the
  // chips keep to one line. The heading is for a screen reader and the focus after an answer; the band says it for the eye.
  fcFrame({ anim, icon, tone = "blue", question, sr, objLine = "", may = "", chips = "", popover = "", pos = "", fresh = false, body }) {
    return `<section class="panel fixcard fixone fccard fccard2${this.fcAnim(anim)}"><h3 class="sr-only">${this.esc(sr)}</h3><!--tourbar-->${this.fcHeadBand({ icon, tone, question, objLine, may, chips, popover, pos, fresh })}${body}</section>`;
  }

  // The head band of a card or page of the tour: the icon, the title as html, the object line in plain type, one line of
  // chips with their list, and at the right a figure; "new since the start" stands under the figure.
  fcHeadBand({ icon, tone = "blue", question, objLine = "", may = "", chips = "", popover = "", pos = "", fresh = false }) {
    const isNew = fresh ? `<span class="fixchip new"><ha-icon icon="mdi:new-box"></ha-icon>${this.t("fcNewPill")}</span>` : "";
    return `<div class="fixhead"><span class="fcii fcii-${tone}"><ha-icon icon="${icon}"></ha-icon></span><div><b class="fixheadq">${question}</b><span class="objline">${objLine}</span>${may ? `<span class="objline">${may}</span>` : ""}${chips ? `<div class="fixchips">${chips}</div>` : ""}${popover}</div>${pos || isNew ? `<span class="cardpos"><span>${pos}</span>${isNew}</span>` : ""}</div>`;
  }

  // A page of the tour that asks no question (the welcome, the end, the history, a stage without cards): the head band,
  // what it holds (``body``, may be empty) and the foot with what the main button does, the other ways and the one
  // named button. ``card``: it stands in the place of the cards of a stage, with the progress as its top edge.
  // ``foot`` is { effect (html), more (buttons left of the main one), main (the menu of the other ways and the button) }.
  fcPage({ anim = "", card = false, cls = "", sr, head, body = "", foot = null }) {
    const footHtml = foot ? `<div class="fixfoot">${foot.effect ? `<p class="effectline"><span>${foot.effect}</span></p>` : '<span class="fcprogress"></span>'}${foot.more || ""}${foot.main || ""}</div>` : "";
    const inner = body ? `<div class="fcpagebody">${body}</div>` : "";
    return `<section class="panel fixcard fixone fcpage${card ? " fccard fccard2" : ""}${cls ? ` ${cls}` : ""}${anim ? this.fcAnim(anim) : ""}"><h3 class="sr-only">${this.esc(sr)}</h3>${card ? "<!--tourbar-->" : ""}${this.fcHeadBand(head)}${inner}${footHtml}</section>`;
  }

  // The answers of a card that has answers of its own (a suggestion of stage 2, an object of the round, the rest): the list
  // of the page Fix with the recommended one picked, the details of the picked one beside it, and the foot with what it
  // does, "Skip" and the one button named after it. Nothing is done by a click in the list: the button of the foot does it.
  // An answer is { id, icon, tone, name (html), hint, short, rec, action (its button), label, effect, body }; a group is
  // as in ``choiceGrid``. ``card`` names the card the picked answer belongs to (as ``fcPickSet`` keeps it).
  fcChoices({ card, groups, skip = "", rec = null }) {
    const t = (k, p) => this.t(k, p), esc = v => this.esc(v);
    const shown = groups.filter(Boolean).map(g => ({ ...g, rows: g.rows.filter(Boolean).map(e => ({ ...e, attr: `data-fc-pick="${esc(e.id)}"` })) }));
    const all = shown.flatMap(g => g.rows), recEntry = all.find(e => e.rec) || null;
    const picked = this.fcPick?.card === card && all.some(e => e.id === this.fcPick.id) ? this.fcPick.id : recEntry?.id || "";
    const sel = all.find(e => e.id === picked) || null;
    const why = sel?.rec && rec?.body && rec.body !== sel.hint ? `<span class="fixwhy">${esc(t("fixWhy", { text: rec.body }))}</span>` : "";
    // Without a recommended answer the details say why none is (Housekeeper runs no plans in this mode).
    const empty = rec && !recEntry ? `<p class="fixwhy fixrecline"><b>${esc(t("fcRecLabel"))}: ${esc(rec.head)}</b> ${esc(rec.body)}</p>` : `<p class="factnote">${t("fixPaneEmpty")}</p>`;
    const effect = sel?.effect ? `<p class="effectline"><span>${esc(sel.effect)}</span></p>` : '<span class="fcprogress"></span>';
    const button = sel?.action ? this.fixFootBtn(sel.action, esc(sel.label || this.fixLabel(sel.action))) : "";
    const grid = this.choiceGrid({ groups: shown, picked, sel, name: "fc-pick", ask: t("fcAsk"), askSr: true, pane: () => (sel ? `${this.fixPaneHead(sel, why)}${sel.body || ""}` : empty) });
    return `${grid}<div class="fixfoot">${effect}${skip}${button}</div>`;
  }

  // The quiet "Skip for now" of the foot of a card.
  fcSkipQuiet(key, attrs) { return `<button type="button" class="btn quiet" data-fc-skipcard="${this.esc(key)}" ${attrs}>${this.t("fcSkipCard")}</button>`; }

  // One card back: the last skip or decision of the stage is taken back, and the card shows once more.
  // The actions of a stage that "Previous" can take back: the answers of the cards, or in stage 2 the marks and refusals.
  fcPrevActions(n) { return n === 2 ? ["mark", "nothanks", "skip", "keep", "later", "hidden", "pick"] : n === 4 ? ["keep", "later", "skip", "pick"] : ["keep", "later", "hidden", "mark", "skip", "pick"]; }

  fcAgainBtn() { return `<button type="button" class="btn primary" data-fc-again><ha-icon icon="mdi:refresh"></ha-icon>${this.t("fcCardsAgain")}</button>`; }

  // Skipped cards of these stages come back into the queue.
  fcUnskip(stages) {
    const log = this.fcLogGet();
    log.splice(0, log.length, ...log.filter(e => !(stages.includes(e.stage) && e.action === "skip")));
    for (const stage of stages) this.fcLogCall({ action: "log_unskip", stage });
  }

  // "Undo last" takes back the newest answer of the stage; one that changed Home Assistant (done by oneself, a limit, a plan that ran) is not taken back, and the button says so.
  fcPrevLast(n) { return [...this.fcLogGet()].reverse().find(e => e.stage === n && (this.fcPrevActions(n).includes(e.action) || FC_FINAL_ACTIONS.includes(e.action))); }

  fcPrevButton(n) {
    const last = this.fcPrevLast(n), locked = Boolean(last && FC_FINAL_ACTIONS.includes(last.action));
    return `<button type="button" class="btn" data-fc-prev ${last && !locked ? "" : "disabled"}${this.fcToast ? " hidden" : ""} title="${this.esc(this.t(locked ? "fcPrevLocked" : "fcPrevHint"))}"><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("fcPrev")}</button>`;
  }

  fcPrev() {
    const last = this.fcPrevLast(this.fcWiz.step);
    if (last && !FC_FINAL_ACTIONS.includes(last.action)) this.fcUndo(last.id);
  }

  // The suggestions of stage 2 still to be looked at: those skipped wait until the others are through.
  fcOftenQueue() {
    const skipped = this.fcSkipped(2);
    return (this.oftenSuggestions?.() || []).filter(x => !skipped.has(x.key));
  }

  // Stage 2: one suggestion at a time; the mark is set from the card.
  fcOftenStep(count) {
    const all = this.oftenSuggestions?.() || [], items = this.fcOftenQueue();
    if (!all.length) return this.fcDoneCard(2, this.t("fcNothing"));
    if (!items.length) return this.fcDoneCard(2, this.tCount("fcCardsLeft", all.length), all.length);
    const first = (this.fcFocus && items.find(x => x.key === this.fcFocus)) || items[0], r = this.oftenRowOf(first);
    const info = first.often?.info || {}, t = (k, p) => this.t(k, p), esc = v => this.esc(v), when = this.oftenWindow(info);
    const keys = [r.key], kattr = `data-keys="${esc(JSON.stringify(keys))}"`, obj = this.findObject(r.link), group = r.key.startsWith("group:");
    this.fcCardCtx = { n: 2, keys, f: { key: r.key, object_id: r.title }, key: r.link || r.key };
    // The pattern is the question; how often, how long and what the note hides are chips (they were the rows of "Details").
    const is = t(group ? "fcSugGroup" : r.type === "device" ? "fcSugDevice" : "fcSugEntity", { when: when ? t("fcSugWhen", when) : "", facts: "" });
    const name = obj ? `<button type="button" class="link" data-object="${esc(r.link)}">${esc(r.title)}</button>` : esc(r.title);
    const question = t("fcAskHead", { name: "\u0001", what: is });
    const note = r.note ? esc(`${r.note.charAt(0).toLocaleUpperCase(this.lang)}${r.note.slice(1)}`) : "";
    const titled = this.fcCardName(group ? null : obj, name, r.title);
    const objLine = [obj && !group ? this.fcObjectLine(obj, titled.named) : esc(r.id), note].filter(Boolean).join(" · ");
    // "How often" opens the reliability of the object, as its row under "Details" did.
    const tab = obj && info.episodes ? this.fcTabFor(obj, r.link, ["reliability", "overview"]) : "";
    const episodes = info.episodes ? t("fcInfoEpisodes", { n: this.formatNumber(info.episodes), days: first.often.days || "" }) : "";
    const chips = [
      when ? "" : this.fixChip("clock-outline", r.pattern),
      episodes ? (tab ? `<button type="button" class="fixchip go" data-fc-info="${esc(`${r.link}|${tab}`)}" title="${esc(t("fcInfoOften"))}"><ha-icon icon="mdi:chart-timeline-variant"></ha-icon>${esc(episodes)}</button>` : this.fixChip("chart-timeline-variant", episodes)) : "",
      info.mean_seconds ? this.fixChip("timer-outline", t("fcInfoMean", { span: this.spanText(info.mean_seconds / 3600) })) : "",
      r.hides ? this.fixChip("eye-off-outline", this.oftenFindings(r.hides), "", t(r.hides === 1 ? "fcInfoHides1" : "fcInfoHides", { n: this.formatNumber(r.hides) })) : "",
    ].join("");
    const take = { id: "take", rec: true, icon: FSEL_ICONS.mark, name: esc(t("fcTake")), hint: t(when ? "fcSugMayWhen" : "fcSugMay"), short: "", action: `<button type="button" class="btn" data-fc-take="${esc(r.key)}">${esc(t("fcTake"))}</button>`, effect: t(r.hides === 1 ? "fcSugTake1" : r.hides ? "fcSugTake" : "fcSugTake0", { n: this.formatNumber(r.hides) }) };
    const decline = { id: "no", icon: "mdi:close-circle-outline", name: esc(t("fcNoThanks")), hint: t("fcSugNo"), action: `<button type="button" class="btn" data-fc-oskip="${esc(r.key)}">${esc(t("fcNoThanks"))}</button>` };
    // All suggestions at once is a further way of the card, not a way through the stage.
    const more = all.length > 1 ? [{ icon: "mdi:bookmark-multiple-outline", name: esc(t("fcTakeAll", { n: this.formatNumber(all.length) })), hint: t("fcTakeAllText"), attrs: "data-fc-takeall" }] : [];
    const body = this.fcChoices({ card: keys.join(), groups: [{ id: "fxg-sort", name: t("fixGroupSort"), sub: t("fixGroupSortSub"), rows: [take, decline], more }], skip: this.fcSkipQuiet(r.key, kattr) });
    return this.fcFrame({ anim: `2:${r.key}`, icon: group ? "mdi:devices" : this.fcIcon(r.type), question: esc(question).replace("\u0001", titled.html), sr: question.replace("\u0001", titled.plain), objLine, chips, pos: this.fcCardPos(2, items.length + this.fcUnits(2).length), body });
  }

  fcTake(keys) { return this.onlyOnce("fcTake", () => this.fcTakeRun(keys)); }

  async fcTakeRun(keys) {
    const rows = new Map((this.oftenSuggestions?.() || []).map(x => [x.key, this.oftenRowOf(x)]));
    // Only what got the note goes into the history, all of it (a device that is off has its members too).
    const targets = await this.takeOften(keys) || [];
    if (this.fcFocus && keys.includes(this.fcFocus)) this.fcFocus = "";
    if (!targets.length) { this.render(); return; }
    const entry = this.fcLogAdd({ stage: 2, action: "mark", key: keys.length === 1 ? keys[0] : "", keys, targets, n: targets.length, name: keys.length === 1 ? rows.get(keys[0])?.title || "" : this.t("fcLogSeveral", { n: keys.length }) });
    this.fcNotify(entry);
    this.render();
  }

  fcNoThanks(key) {
    const row = (this.oftenSuggestions?.() || []).filter(x => x.key === key).map(x => this.oftenRowOf(x))[0];
    const keys = this.oftenSkipKeys([key]);  // all it quiets, so taking it back brings all of them back
    this.skipOften(key, "cleanup");
    if (this.fcFocus === key) this.fcFocus = "";
    this.fcNotify(this.fcLogAdd({ stage: 2, action: "nothanks", key, keys, name: row?.title || "" }));
    this.render();
  }

  fcTakeAll() {
    const items = this.oftenSuggestions?.() || [], keys = items.map(s => s.key);
    if (!keys.length) return;
    const hides = items.reduce((n, s) => n + s.hides, 0), marks = items.reduce((n, s) => n + (s.key.startsWith("group:") ? this.oftenMembers(s.key).length : 1), 0);
    this.confirmAsk(this.t("oftenAllText", { n: this.formatNumber(marks), hides: this.formatNumber(hides) }), () => this.fcTake(keys), { title: this.t("oftenAllTitle"), yes: this.t("oftenTake"), danger: false });
  }

  // Time and reason of an answer just given, changed afterwards: the form opens in the place of the note. The decision
  // stands as it is until the form is saved.
  fcEditOpen(id) {
    const entry = this.fcLogGet().find(e => e.id === id);
    if (!entry) return;
    const keys = entry.keys || [entry.key], list = keys.map(k => this.data.findings.find(x => x.key === k)).filter(Boolean);
    if (!list.length) return;
    const info = list[0].ignore_info || {}, kind = { keep: "keep", later: "snooze", hidden: "ignore" }[entry.action];
    const days = info.until ? Math.max(1, Math.round((Date.parse(info.until) - Date.now()) / 864e5)) : 0;
    this.markForm = null; this.fcMarkCtx = null; this.fcToast = null;
    this.decide = { key: list[0].key, keys: list.map(x => x.key), fc: true, edit: true, kind, days, critical: list.some(x => this.findingCritical(x)), reason: info.reason || "", error: "" };
    this.render();
  }

  fcEditPanel() {
    const d = this.decide;
    if (!d?.edit) return "";
    return `<section class="panel fcpanel"><div class="pad"><h3>${this.t("fcEditHead", { what: this.t(`decideKind_${d.kind}`) })}</h3>${this.fcDecideForm(d.key, d, this.t("saveOptions"))}</div></section>`;
  }

  // The form with the reason and time of an open answer.
  fcOpen(keys, kind) {
    const list = keys.map(k => this.data.findings.find(x => x.key === k)).filter(Boolean);
    if (!list.length) return;
    const same = this.decide?.fc && this.decide.key === list[0].key && this.decide.kind === kind;
    this.markForm = null; this.fcMarkCtx = null;
    if (same) { this.decide = null; this.render(); return; }
    this.decide = { key: list[0].key, keys: list.map(x => x.key), fc: true, kind, days: this.fcStatusDays(kind), critical: list.some(x => this.findingCritical(x)), reason: this.fcReason(kind), error: "" };
    this.render();
  }

  fcStatusDays(kind) { return kind === "snooze" ? this.fc?.later_days || 90 : this.defaultDays(kind); }

  fcReason(kind) { return kind === "keep" ? this.t("fcKeepReason") : kind === "snooze" ? this.t("fcLaterOneReason") : ""; }

  fcDecideForm(key, d, submit) {
    const t = k => this.t(k);
    const set = [...new Set([...(d.kind === "snooze" || (d.kind === "keep" && d.critical) ? [] : [0]), 7, 30, 90, 365, Number(d.days)])].sort((x, y) => x - y);
    const days = set.map(n => `<option value="${n}" ${Number(d.days) === n ? "selected" : ""}>${n ? this.t("decideDays", { n }) : t("decideForever")}</option>`).join("");
    return `<form class="polform statusform" data-decide-form="${this.esc(key)}"><div class="statusrow"><input data-decide-reason maxlength="200" autocomplete="off" value="${this.esc(d.reason)}" aria-label="${this.esc(t("decideReason"))}" placeholder="${this.esc(t(d.kind === "keep" ? "decideReasonNeeded" : "decideReason"))}"><select data-decide-days aria-label="${this.esc(t("decideHow"))}">${days}</select></div>${this.reasonChips(d.kind)}${d.kind === "keep" && d.critical ? `<small class="factnote">${t("statusCriticalHint")}</small>` : ""}<small class="factnote">${t("statusScopeHint")}</small>${d.error ? this.notice("err", t(d.error)) : ""}<div class="mbtns"><button type="button" class="btn quiet" data-decide-cancel>${t("cancelRun")}</button><button type="submit" class="btn primary">${submit}</button></div></form>`;
  }

  // The note of an object from its card: one click on the kind saves it with the usual values, "More" opens the whole form.
  // A seasonal note stays when the object reports again, it is meant to come round.
  fcMarkQuick(kind) {
    const m = this.markForm;
    if (!m) return;
    m.kind = kind;
    this.markDefaults(m);
    m.entry = null; m.linked = [];
    if (kind === "seasonal") m.autoClear = false;
    return this.onlyOnce("fcMarkQuick", () => this.commitMark());
  }

  fcMarkBlock(m) { return `<div class="fcopt">${this.fcMarkBody(m)}</div>`; }

  // The kinds of the note as rows, one click each; "more settings" opens the whole form.
  fcMarkBody(m) {
    if (this.fcMarkCtx.more) return this.markFormHtml(m, m.key);
    const icons = { expected_offline: "mdi:power-plug-off-outline", seasonal: "mdi:calendar-sync-outline", spare: "mdi:package-variant-closed", keep: "mdi:shield-check-outline" };
    // The same kinds as the dialog (E4): an entity says what is off, seasonal or a spare at its device, and is otherwise only kept.
    const home = m.at || m.key, dev = this.markDeviceOf(home), entity = home.startsWith("entity:");
    const kinds = entity && !dev ? ["keep"] : [...MARK_DEVICE_KINDS], onDevice = entity && dev, type = onDevice ? "device" : m.key.split(":")[0];
    const rows = kinds.map(k => this.fcTitledRow(icons[k], this.markName({ kind: k }, type), this.esc(this.t(k === "expected_offline" && type === "device" ? "markKindSub_expected_offline_device" : `markKindSub_${k}`)), `data-fc-markkind="${k}"${onDevice ? ` data-fc-markdev="${this.esc(dev)}"` : ""}`, this.t("fcVerbApply"))).join("");
    const where = onDevice ? `<p class="fcfacts">${this.esc(this.t("markForDevice", { name: this.findObject(dev)?.name || dev.slice(7) }))}</p>` : "";
    return `${where}<div class="fcmarkrows">${rows}</div><p class="fcfacts">${this.t(m.switchOff ? "fcMarkQuickStays" : type === "device" ? "fcMarkQuickDevice" : "fcMarkQuickNote")}</p>${m.error ? this.notice("err", m.error) : ""}<button type="button" class="linkbtn" data-fc-markmore>${this.t("fcMarkMore")}</button>`;
  }

  fcCanMark(obj) { return Boolean(obj && MARK_TYPES.includes(obj.object_type) && !obj.mark); }

  // The mark of the object opens in the card, with the tab back to the status.
  fcMarkOpen(key, keys) {
    const obj = this.findObject(key);
    if (!obj) return;
    if (this.fcMarkCtx && (this.markForm?.at || this.markForm?.key) === key) { this.markForm = null; this.fcMarkCtx = null; this.render(); return; }
    const typed = this.decide && this.decide.reason !== this.fcReason(this.decide.kind) ? this.decide.reason : ""; this.decide = null;
    this.fcMarkCtx = { keys, stage: this.fcWiz?.step, name: obj.name || obj.object_id };
    this.openMark(key, typed);
  }

  // One click on "Later", "Intended" or "False alarm": saved at once with the usual time and reason; both can be changed
  // from the note afterwards, and the answer taken back.
  // The follow-ups of the outages among these findings that the answer covers too.
  fcFollowerKeys(keys, kind) {
    if (!["snooze", "keep"].includes(kind)) return [];
    const named = new Set(keys);
    return [...new Set(this.causeList().filter(c => named.has(c.finding_key)).flatMap(c => this.chainKeys(c)))].filter(k => !named.has(k));
  }

  fcMarkDecided(x, kind, reason, days) {
    x.ignored = true; x.ignored_by = "user"; x.resurfaced = false;
    x.ignore_info = { kind, reason, until: days ? new Date(Date.now() + days * 864e5).toISOString() : null, at: new Date().toISOString() };
    this._rev++;
  }

  // The server gives the follow-ups of an outage its answer and names them.
  fcTakenAlong(reply, follows, kind, reason, days, done) {
    const taken = new Set(reply?.followers || []);
    for (const x of follows) if (taken.has(x.key) && !done.includes(x)) { this.fcMarkDecided(x, kind, reason, days); done.push(x); }
  }

  // The same answer for many findings at once; those the server decided are added to ``done``.
  async fcFollow(follows, kind, reason, days, done = [], along = "") {
    for (let i = 0; i < follows.length; i += FC_BULK_LIMIT) {
      const part = follows.slice(i, i + FC_BULK_LIMIT);
      const reply = await this._hass.callWS({ type: "ha_housekeeper/first_cleanup_follow", kind, reason, keys: part.map(x => x.key), ...(days ? { days } : {}), ...(along ? { along } : {}) });
      const taken = new Set(reply?.decided_keys || []);
      for (const x of part.filter(y => taken.has(y.key))) { this.fcMarkDecided(x, kind, reason, days); done.push(x); }
    }
    return done;
  }

  // Follow-ups that came up because their outage was put off or kept before the answer covered them.
  fcReleased() {
    const staged = this.fcStaged().filter(f => f.rule_id.startsWith("entity.") && ["unavailable", "unknown"].includes(f.classification)), groups = [];
    if (!staged.length) return groups;
    const taken = new Set();
    for (const cause of this.data?.findings || []) {
      const info = cause.ignore_info;
      if (!cause.ignored || !["snooze", "keep"].includes(info?.kind) || !["device.down", "config_entry.not_loaded"].includes(cause.rule_id)) continue;
      const days = info.until ? Math.ceil((Date.parse(info.until) - Date.now()) / 864e5) : 0;
      if ((info.until && !(days > 0)) || (info.kind === "snooze" && !days)) continue;
      const field = cause.rule_id === "device.down" ? "device_id" : "config_entry_id";
      const follows = staged.filter(f => !taken.has(f.key) && this.findObject(this.findingKey(f))?.[field] === cause.object_id);
      follows.forEach(f => taken.add(f.key));
      if (follows.length) groups.push({ along: cause.key, kind: info.kind, days: Math.min(3650, days), reason: info.reason || this.t(info.kind === "keep" ? "fcKeepReason" : "fcLaterOneReason"), follows });
    }
    return groups;
  }

  // Offered once: treat them like their outage, or leave them as cards. A panel with the head band of the cards; the
  // recommended answer is the button of its foot, the other one beside it.
  fcReleasedPanel(n) {
    if (!this.fc?.state?.started_at || this.fc.state.released_seen || this.fcWiz.history) return "";
    const count = this.fcReleased().reduce((c, g) => c + g.follows.length, 0);
    if (!count) return "";
    const title = this.tCount("fcReleasedHead", count), t = k => this.t(k);
    return this.fcPage({
      cls: "fcreleased", sr: title,
      head: { icon: "mdi:link-variant", tone: "amber", question: this.esc(title), objLine: this.esc(`${t("fcReleasedEyebrow")} · ${t("fcReleasedText")}`) },
      foot: { effect: this.esc(t("fcReleasedLikeHint")), more: `<button type="button" class="btn" data-fc-released="keep" title="${this.esc(t("fcReleasedCardsHint"))}">${t("fcReleasedCards")}</button>`, main: `<button type="button" class="btn primary" data-fc-released="like" data-stage="${n}">${t("fcReleasedLike")}</button>` },
    });
  }

  async fcReleasedRun(like, n) {
    if (like) {
      const done = { snooze: [], keep: [] };
      try {
        for (const g of this.fcReleased()) await this.fcFollow(g.follows, g.kind, g.reason, g.days, done[g.kind], g.along);
      } catch (err) { this.failed(err); }
      const stage = Math.max(1, Math.min(5, Number(n) || 1));
      // No card was answered, so the entry counts none (n: 0); it can be taken back like any other.
      for (const [kind, list] of Object.entries(done)) if (list.length) this.fcNotify(this.fcLogAdd({ stage, action: kind === "keep" ? "keep" : "later", n: 0, key: list[0].key, keys: list.slice(0, FC_BULK_LIMIT).map(x => x.key) }));
      if (this.fcReleased().length) { this.render(); return; }  // something failed: the offer stays
    }
    await this.firstCleanupSet({ action: "released" });
    if (like) await this.reloadAfterDecision();
  }

  // The open cards of a stage with their findings, skipped ones included: stage 3 has one per object, stage 5 one for the rest.
  fcOpenCards(n) {
    // What a plan of the tour carried out has no card any more, even while its finding is still open (as the queue keeps it away).
    const ran = [1, 2, 3, 4].includes(n) ? this.fcLogGet().filter(e => e.stage === n && e.action === "ran").flatMap(e => e.keys || [e.key]) : [];
    const queued = new Set([...([1, 2, 3].includes(n) ? this.fcQueued(n).flatMap(q => q.keys) : n === 4 ? this.fcRoundAway() : []), ...ran]), cards = new Map();
    const open = this.stageOpen(n).filter(f => !queued.has(f.key)), safe = n === 4 && !this.round?.single ? open.filter(f => this.fcShape?.safe.has(f.key)) : [];
    const together = new Set(safe.length >= 2 ? safe.map(f => f.key) : []);
    for (const f of open) {
      const card = n === 3 ? this.ownerKey(f) : n === 5 ? "rest" : together.has(f.key) ? "safe" : f.key;
      (cards.get(card) || cards.set(card, []).get(card)).push(f);
    }
    // With all answered, what is only marked waits on one card more: nothing has run yet.
    if (!cards.size && [1, 2, 3, 4].includes(n)) {
      const marked = new Set(this.fcLogGet().filter(e => e.stage === n && e.action === "pick").flatMap(e => e.keys || [e.key])), waiting = this.stageOpen(n).filter(f => marked.has(f.key));
      if (waiting.length) cards.set("plan", waiting);
    }
    return cards;
  }

  // Whether one of these findings came in since the cleanup began.
  fcIsNew(found) { const since = Date.parse(this.fc?.state?.started_at); return found.some(f => f && Date.parse(f.first_detected_at) > since); }

  // The cards that are new since the start, in the order of the stages; suggestions and the rest of stage 5 are none.
  fcFreshCards() {
    return this.fcSteps().filter(n => n !== 2 && n !== 5).flatMap(n => [...this.fcOpenCards(n)].filter(([card, found]) => card !== "plan" && this.fcIsNew(found)).map(([card, found]) => ({ id: `${n}:${card}`, n, keys: found.map(f => f.key) })));
  }

  // Brings back the skipped cards of the first stage that has some, and goes there.
  fcShowSkipped() {
    const n = this.fcSteps().find(x => this.fcSkippedCards(x));
    if (!n) return;
    this.fcUnskip([n]);
    this.decide = null; this.markForm = null; this.fcMarkCtx = null; this._fcScroll = true;
    if (n !== this.fcWiz.step) return this.fcWizGo(n);
    this.fcWiz.look = false; this.fcWiz.history = false;
    this.render();
  }

  // Shows a new card: the first of this stage or of the way, and from a new card the next one. A skipped one comes back.
  fcShowNew() {
    const list = this.fcFreshCards();
    if (!list.length) return;
    const i = list.findIndex(c => c.id === this.fcNewAt?.id);
    const next = i >= 0 && this.fcNewAt.stage === this.fcWiz.step && !this.fcWiz.look && !this.fcWiz.history ? list[(i + 1) % list.length] : list.find(c => c.n === this.fcWiz.step) || list[0];
    const log = this.fcLogGet(), skips = log.filter(e => e.stage === next.n && e.action === "skip" && (e.keys || [e.key]).some(k => next.keys.includes(k)));
    for (const entry of skips) { log.splice(log.indexOf(entry), 1); this.fcLogCall({ action: "log_remove", entry_id: entry.id }); }
    this.fcNewAt = { id: next.id, stage: next.n, key: next.keys[0] };
    this.fcFocus = next.keys[0];
    this.decide = null; this.markForm = null; this.fcMarkCtx = null; this._fcScroll = true;
    if (next.n !== this.fcWiz.step) return this.fcWizGo(next.n);
    this.fcWiz.look = false; this.fcWiz.history = false;
    this.render();
  }

  // The cards of the way that is gone through: open, answered, and new since the start.
  fcWayCounts() {
    const steps = this.fcSteps();
    const open = steps.reduce((c, n) => c + (n === 2 ? (this.oftenSuggestions?.() || []).length : 0) + this.fcOpenCards(n).size, 0);
    const done = this.fcLogGet().filter(e => !["skip", "pick"].includes(e.action) && e.n !== 0 && steps.includes(e.stage)).length;
    return { open, done, fresh: this.fcFreshCards().length, skipped: steps.reduce((c, n) => c + this.fcSkippedCards(n), 0) };
  }

  // The head counts the whole way, the line above a card only its stage; the skipped ones say where the difference lies.
  // ``short``: the figure in the head row of the tour, "10 open · 0 done", the notes as links and what is marked as a pill.
  fcCounterHtml(short = false) {
    const { open, done, fresh, skipped } = this.fcWayCounts(), n = v => this.formatNumber(v);
    // A pass closed by hand is over: the line says so in the words of the end page, and the bar is full.
    if (open && this.fc?.state?.closed_at) return { pct: 100, title: "", html: `<span class="${short ? "tourcount " : ""}fccounter"><strong>${this.t("fcLogClosed")}</strong> · ${this.t("fcCardsAnswered", { n: n(done) })} · ${this.t("fcCardsLeftOver", { n: n(open) })}</span>` };
    const pct = open ? Math.round((done / (done + open)) * 100) : 100;
    const notes = [
      fresh ? `<button type="button" class="linkbtn" data-fc-shownew title="${this.esc(this.t("fcNewShow"))}">${this.t("fcCardsNew", { n: n(fresh) })}</button>` : "",
      skipped ? `<button type="button" class="linkbtn" data-fc-showskipped title="${this.esc(this.t("fcSkippedShow"))}">${this.t("fcPosSkippedOf", { n: n(skipped) })}</button>` : "",
    ].filter(Boolean).join(" · ");
    const title = `${this.t("fcCardsAnswered", { n: n(done) })} · ${this.t("fcLeft", { n: n(open) })}`;
    if (short) {
      const queued = this.fcWiz?.step ? this.fcQueuedPill(this.fcWiz.step) : "";
      const brief = open ? `<b>${this.t("fcLeft", { n: n(open) })}</b> · ${this.t("fcCardsAnswered", { n: n(done) })}${notes ? ` · ${notes}` : ""}${queued ? ` ${queued}` : ""}` : `<b>${this.t(this.fcShort() ? "fcImportantDone" : "fcAllDone")}</b>`;
      return { pct, title, html: `<span class="tourcount fccounter">${brief}</span>` };
    }
    const text = open ? `<strong>${this.t(open === 1 ? "fcCardsOpen1" : "fcCardsOpen", { n: n(open) })}</strong>${notes ? ` <em>(${notes})</em>` : ""} · ${this.t("fcCardsAnswered", { n: n(done) })}` : `<strong>${this.t(this.fcShort() ? "fcImportantDone" : "fcAllDone")}</strong> · ${this.t(done === 1 ? "fcCardsTotal1" : "fcCardsTotal", { n: n(done) })}`;
    return { pct, title, html: `<span class="fccounter">${text}</span>` };
  }

  // ``normal``: the time of "for these it is normal" in days, 0 for good.
  async fcDecide(keyOrKeys, kind, normal = null) {
    const open = k => this.data.findings.find(x => x.key === k && !x.ignored);
    const list = [].concat(keyOrKeys).map(open).filter(Boolean), f = list[0], key = f?.key;
    if (!f) return;
    // "Later" and "Intended" on an outage hold for its follow-ups as well; "False alarm" is about the one finding.
    const follows = this.fcFollowerKeys(list.map(x => x.key), kind).map(open).filter(Boolean);
    const days = normal !== null ? normal : kind === "snooze" ? (this.fc?.later_days || 90) : kind === "keep" ? this.keepDays([...list, ...follows].some(x => this.findingCritical(x))) : 0;
    const reason = kind === "snooze" ? this.t("fcLaterOneReason") : kind === "keep" ? this.t(normal !== null ? "fcNormalReason" : "fcKeepReason") : "";
    this.decide = null; this.markForm = null; this.fcMarkCtx = null;
    const done = [];
    const record = () => {
      if (!done.length) return;
      const own = done.filter(x => list.includes(x)), owner = own.length > 1 ? this.ownerKey(f) : this.findingKey(f), several = new Set(own.map(x => this.ownerKey(x))).size > 1;
      this.fcNotify(this.fcLogAdd({ stage: this.fcWiz?.step, key, keys: done.map(x => x.key), n: own.length, action: { keep: "keep", snooze: "later", ignore: "hidden" }[kind], name: several ? "" : this.findObject(owner)?.name || f.object_id }), days, normal !== null ? this.t("fcNormalDone", { n: this.formatNumber(own.length) }) : "");
      if (done.some(x => x.key === this.fcFocus)) this.fcFocus = "";
    };
    try {
      for (const x of list) {
        const reply = await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: x.key, ignored: true, kind, reason, ...(days ? { days } : {}), source: "cleanup" });
        this.fcMarkDecided(x, kind, reason, days); done.push(x);
        this.fcTakenAlong(reply, follows, kind, reason, days, done);
      }
      record();
      this.render();
      // The next card is already on screen: its answer must not wait for the reload (the guard of the click would drop it).
      this.reloadAfterDecision();
      return;
    } catch (err) { record(); this.failed(err); }
    this.render();
  }

  // The head of a stage of cards counts what the line above the card counts: open, and of those the skipped.
  // Cards, not findings; the skipped ones are part of the open ones ("3 open, 1 of them skipped"), and when all are skipped it says only that.
  fcStagePill(n) {
    const open = this.fcLeftCards(n), skipped = this.fcSkippedCards(n);
    if (skipped && skipped >= open) return this.t("fcPosSkipped", { n: this.formatNumber(skipped) });
    return `${this.t("fcLeft", { n: this.formatNumber(open) })}${skipped ? ` · ${this.t("fcPosSkippedOf", { n: this.formatNumber(skipped) })}` : ""}`;
  }

  wizardView() {
    this.ensureFirstCleanup();
    if (this.fc) this.fcEnsureShape();
    const fc = this.fc;
    // Every page of the tour has one head row: the title, the stages, a figure, the way out and the menu.
    const title = `<h1>${this.t("firstTitle")}</h1>`;
    if (!fc && this.fcLoadError) return `<div class="stack fcstack"><div class="tourtop">${title}</div><section class="panel"><div class="pad">${this.notice("err", this.fcLoadError)}<button type="button" class="btn" data-fc-retry>${this.t("actRetry")}</button></div></section></div>`;
    if (!fc) return `<div class="stack fcstack"><div class="tourtop">${title}</div><section class="panel"><div class="pad"><small>${this.t("loading")}</small></div></section></div>`;
    if (this.fcWiz.step === null) {
      // A finished pass is not shown again: opening begins the next one, the finished one is kept as the last pass.
      // The short way at its end is not finished yet: its end page, with "go on" and "the rest to later", shows again.
      if (this.fcResumeStep() === 6 && fc.state?.finished_at && this.fcArchivedFor !== fc.state?.started_at) { this.fcArchive(); return `<div class="stack fcstack"><div class="tourtop">${title}</div><section class="panel"><div class="pad"><small>${this.t("loading")}</small></div></section></div>`; }
      this.fcWizSet(this.fcResumeStep());
    }
    const n = this.fcWiz.step, error = fc.error ? this.notice("warn", fc.error) : "";
    // "Undo" of the card before is a band over the head row for a while: it takes no room and leaves the foot free.
    const toast = this.fcToast ? `<div class="toastband over" role="status"><span>✓ ${this.esc(this.fcToast.text)}</span><button type="button" class="btn" data-fc-undo="${this.esc(this.fcToast.id)}">${this.t("fcUndo")}</button>${this.fcToast.edit ? `<button type="button" class="btn quiet" data-fc-edit="${this.esc(this.fcToast.id)}">${this.t("fcEdit")}</button>` : ""}</div>` : "";
    const activity = `<button type="button" class="menuitem" data-jump="journal" data-jump-tab="activity"><ha-icon icon="mdi:history"></ha-icon>${this.t("fcAllActivity")}</button>`;
    // Before the start and at the end the way out is "back" to where the tour was opened from, as the head of a page.
    const back = () => `<button type="button" class="btn quiet" data-action="view-back">${this.viewBackLabel(this.wizardBackTarget())}</button>`;
    if (n === 0) {
      const top = `<div class="tourtop">${title}<span class="tourcount">${this.t("firstSubtitle")}</span>${back()}<details class="rowmenu fcmenu"><summary aria-label="${this.esc(this.t("rowMenu"))}"><ha-icon icon="mdi:dots-vertical"></ha-icon></summary><div class="menupop">${activity}</div></details></div>`;
      if (this.fcWiz.history === "last") return `<div class="stack fcstack">${error}${top}${this.fcLastPanel()}</div>`;
      return `<div class="stack fcstack">${error}${top}${this.fcReleasedPanel(1)}${this.fcWelcome()}</div>`;
    }
    const { html: counter, pct, title: done } = this.fcCounterHtml(n !== 6);
    const bar = `<div class="tourbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-valuetext="${this.esc(done)}" aria-label="${this.esc(this.t("fcProgress"))}" title="${this.esc(done)}"><i style="width:${pct}%"></i></div>`;
    if (n === 6 && !this.fcWiz.history) {
      // The end page has its own figures; the counter of the way would only repeat them. Its progress is the top edge.
      const end = this.fcShort() ? this.fcShortEnd() : this.fcFinish();
      return `<div class="stack fcstack">${error}<div class="tourtop">${title}${this.fcTourSteps(n)}<span class="tourcount"></span>${back()}${toast}</div>${this.fcReleasedPanel(n)}${this.fcEditPanel()}${end.replace("<!--tourbar-->", () => bar)}</div>`;
    }
    const count = this.stageCount(n), look = this.fcWiz.look;
    const head = `<section class="panel fchead"><div class="pad"><div class="fcheadrow"><div><small class="fceyebrow">${this.fcShort() ? this.t("fcShortStep", { n: this.fcSteps().indexOf(n) + 1 }) : this.t("fcStageOf", { n })}</small><h2>${this.t(`fcStage${n}`)}</h2></div><span class="pill ${count ? "warn" : "ok"}">${count ? this.fcStagePill(n) : this.t(this.fcWord("fcStageClear", "fcStepClear"))}</span></div><p>${this.t(`fcStage${n}Hint`)}</p></div></section>`;
    let body;
    if (this.fcWiz.history) body = this.fcHistoryPanel();
    else if (n === 4 && look) body = this.findingsView();
    else if (n === 4) body = this.fcRoundCards();
    // Stage 2: the suggestions first, then the devices that are off for good; skipped ones come back through "Again".
    else if (n === 2) body = look ? `${this.oftenCard() || ""}${this.stageOpen(2).length ? this.findingsView() : ""}` || this.fcEmpty() : !this.fcOftenQueue().length && (this.stageOpen(2).length || this.fcPlanKey || this.fcQueued(2).length) ? this.fcPlanBlock() + this.fcCards(2) : this.fcOftenStep(count);
    else if (n === 5) body = look ? this.findingsView() : this.fcLaterCard(count);
    else body = look ? this.findingsView() : this.fcPlanBlock() + this.fcCards(n);
    const lookOff = look ? `<button type="button" class="btn quiet" data-fc-look="0">${this.t(n === 5 ? "fcLookOff" : n === 4 ? "fcToRound" : "fcToCards")}</button>` : "";
    const seen = this.fcSeen(n), queued = this.fcQueued(n).length;
    // While the cards of a stage are being gone through, leaving it is one item of the menu; the card has its own "Skip".
    // The cards of stage 2, 4 and 5 are built alike: leaving the stage is an item of the menu there too.
    // A card names its stage and how many are left, so the head and the figure under it are left out.
    const framed = !this.fcWiz.history && body.includes("<!--tourbar-->");
    const inCards = ([1, 3].includes(n) || this.fcDeviceCards(n) || framed) && !look && count && !seen;
    // A stage with nothing left says so in its body; neither a head nor the foot repeats it.
    const done0 = !look && !count && !queued;
    // The way on; a card without answers of its own (a stage without cards, the marked plans, the end of the round) holds it
    // in its foot: <!--fcnext--> beside its main button, <!--fcnext:main--> as the main button.
    const nextBtn = cls => (inCards ? ""
      : count && !seen || queued
        ? `<button type="button" class="btn${cls ?? ""}" data-fc-next>${this.t(count && !seen ? this.fcWord("fcSkip", "fcSkipStep") : this.fcWord("fcNextStage", "fcNextStep"), { n: this.fcNumber(this.fcAfter(n)) })}</button>`
        : `<button type="button" class="btn${cls ?? (seen ? "" : " primary")}" data-fc-next>${this.t(this.fcAfter(n) === 6 ? "fcFinish" : this.fcWord("fcNextStage", "fcNextStep"), { n: this.fcNumber(this.fcAfter(n)) })}</button>`);
    const next = nextBtn();
    const inFoot = /<!--fcnext(:main)?-->/.test(body);
    if (inFoot) body = body.replace("<!--fcnext:main-->", () => `${lookOff}${nextBtn(" primary")}`).replace("<!--fcnext-->", () => `${lookOff}${nextBtn("")}`);
    // The card has no "Undo last" of its own any more: it is an item of the menu, as the way back to the stage before.
    const last = this.fcPrevLast(n), locked = Boolean(last && FC_FINAL_ACTIONS.includes(last.action));
    const menuPrev = framed ? `<button type="button" class="menuitem" data-fc-prev ${last && !locked ? "" : "disabled"} title="${this.esc(this.t(locked ? "fcPrevLocked" : "fcPrevHint"))}"><ha-icon icon="mdi:undo"></ha-icon>${this.t("fcPrev")}</button>` : "";
    const menuStage = inCards ? `<button type="button" class="menuitem" data-fc-next><ha-icon icon="mdi:skip-next-outline"></ha-icon>${this.t(this.fcWord("fcSkip", "fcSkipStep"))}</button>` : "";
    const menuList = !look ? `<button type="button" class="menuitem" data-fc-look="1"><ha-icon icon="mdi:format-list-bulleted"></ha-icon>${this.t("fcAsList")}</button>` : "";
    const menuBack = this.fcBefore(n) ? `<button type="button" class="menuitem" data-fc-goto="${this.fcBefore(n)}"><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("fcBack")}</button>` : "";
    const menu = `<details class="rowmenu fcmenu"><summary aria-label="${this.esc(this.t("rowMenu"))}"><ha-icon icon="mdi:dots-vertical"></ha-icon></summary><div class="menupop">${menuPrev}${menuBack}${menuList}${menuStage}<button type="button" class="menuitem" data-fc-history="1"><ha-icon icon="mdi:history"></ha-icon>${this.t("fcHistory")}</button>${activity}<button type="button" class="menuitem" data-fc-reset><ha-icon icon="mdi:restart"></ha-icon>${this.t("fcReset")}</button></div></details>`;
    // Pause and the menu stand in the head row; the foot holds only the way on.
    const top = `<div class="tourtop">${title}${this.fcTourSteps(n)}${counter}<button type="button" class="btn quiet" data-fc-exit title="${this.esc(this.t("fcExit"))}">${this.t("fcPause")}</button>${menu}${toast}</div>${this.fcReleasedPanel(n)}`;
    if (this.fcWiz.history) return `<div class="stack fcstack">${error}${top}${body.replace("<!--tourbar-->", () => bar)}</div>`;
    const cardsLeft = this.fcLeftCards(n), said = framed || done0 ? "" : cardsLeft ? this.tCount(this.fcWord("fcLeftNow", "fcStepLeftNow"), cardsLeft) : "";
    const foot = !inFoot && (lookOff || next) ? `<div class="panel fcfoot"><span class="fcprogress">${said}</span>${lookOff}${next}</div>` : "";
    // The progress is the top edge of the card; without a card of that kind it stands under the head row.
    const placed = body.includes("<!--tourbar-->") ? body.replace("<!--tourbar-->", () => bar) : `${bar}${body}`;
    return `<div class="stack${look ? "" : " fcstack"}">${error}${top}${framed || done0 ? "" : head}${this.fcEditPanel()}${placed}${foot}</div>`;
  }

  // The stages as small pills in the head row: the current one with its name, the others as a number or a tick with
  // their name as a tooltip; on the short way both have their names. A stage before the current one can be gone back to.
  fcTourSteps(n) {
    const done = this.fc?.state?.done || [], closed = Boolean(this.fc?.state?.closed_at), short = this.fcShort();
    const items = this.fcSteps().map((i, idx) => {
      const left = this.stageCount(i), isDone = done.includes(i) && (!left || closed), cur = i === n, named = cur || short;
      const label = this.t(`fcStage${i}`), num = this.fcNumber(i), tip = this.esc(`${this.t(this.fcWord("fcStageOf", "fcShortStep"), { n: num })} · ${label}`);
      const cls = `fixstep${cur ? " on" : isDone ? " done" : " off"}${named ? "" : " num"}`;
      // The name is read from hidden text: an aria-label on a plain span is not read reliably.
      const inner = `<b aria-hidden="true">${isDone && !cur ? "✓" : num}</b>${named ? `<span aria-hidden="true">${this.esc(label)}</span>` : ""}<small class="sr-only">${tip}</small>`;
      const el = i < n && n <= 5 ? `<button type="button" class="${cls}" data-fc-goto="${i}" title="${tip}">${inner}</button>` : `<span class="${cls}" title="${tip}"${cur ? ' aria-current="step"' : ""}>${inner}</span>`;
      return `${idx ? '<li class="sep" aria-hidden="true"></li>' : ""}<li>${el}</li>`;
    });
    return `<ol class="fixsteps fcsteps" aria-label="${this.esc(this.t("fcStepsLabel"))}">${items.join("")}</ol>`;
  }

  bindFirstCleanup(root) {
    // The next card shows from its top, also when the one before was long and answered at its foot.
    if (this._fcScroll) { this._fcScroll = false; root.querySelector?.(".fccard")?.scrollIntoView?.({ block: "start" }); }
    root.querySelector("[data-fc-retry]")?.addEventListener("click", () => { this.fcLoadError = ""; this._fcFor = null; this.ensureFirstCleanup(); this.render(); });
    root.querySelectorAll("[data-fc-begin]").forEach(el => el.onclick = () => this.onlyOnce("fcBegin", () => this.fcBeginRun(false)));
    root.querySelector("[data-fc-begin-short]")?.addEventListener("click", () => this.onlyOnce("fcBegin", () => this.fcBeginRun(true)));
    root.querySelector("[data-fc-restlater]")?.addEventListener("click", () => this.fcRestLater());
    root.querySelector("[data-fc-continue]")?.addEventListener("click", () => this.onlyOnce("fcContinue", () => this.fcContinue()));
    root.querySelector("[data-fc-dismiss]")?.addEventListener("click", () => this.firstCleanupSet({ action: "dismiss" }));
    root.querySelectorAll("[data-fc-open]").forEach(el => el.onclick = () => this.openFirstCleanup());
    root.querySelectorAll("[data-fc-goto]").forEach(el => el.onclick = () => this.fcWizGo(Number(el.dataset.fcGoto), Number(el.dataset.fcGoto) >= 1 && Number(el.dataset.fcGoto) <= 5));
    root.querySelectorAll("[data-fc-next]").forEach(el => el.onclick = () => this.fcWizNext());
    root.querySelectorAll("[data-fc-queue-run]").forEach(el => el.onclick = () => this.fcQueueRunStart(Number(el.dataset.fcQueueRun)));
    root.querySelectorAll("[data-fc-exit]").forEach(el => el.onclick = () => this.fcWizExit());
    root.querySelectorAll("[data-fc-look]").forEach(el => el.onclick = () => this.fcLook(el.dataset.fcLook === "1"));
    root.querySelectorAll("[data-fc-opt]").forEach(el => el.onclick = () => this.onlyOnce("fcDecide", () => this.fcDecide(this.fcKeysOf(el), el.dataset.fcOpt)));
    root.querySelector("[data-fc-shownew]")?.addEventListener("click", () => this.fcShowNew());
    root.querySelector("[data-fc-showskipped]")?.addEventListener("click", () => this.fcShowSkipped());
    root.querySelectorAll("[data-fc-normal]").forEach(el => el.onclick = () => this.onlyOnce("fcDecide", () => this.fcDecide(this.fcKeysOf(el), "keep", Number(el.dataset.fcNormal))));
    root.querySelectorAll("[data-fc-edit]").forEach(el => el.onclick = () => this.fcEditOpen(el.dataset.fcEdit));
    root.querySelectorAll("[data-fc-markkind]").forEach(el => el.onclick = () => {
      const dev = el.dataset.fcMarkdev, m = this.markForm;
      if (dev && m && m.key !== dev) this.markMove(dev, el.dataset.fcMarkkind, m.at || m.key);  // the note of an entity goes to its device
      return this.fcMarkQuick(el.dataset.fcMarkkind);
    });
    root.querySelector("[data-fc-markmore]")?.addEventListener("click", () => { this.fcMarkCtx.more = true; this.render(); });
    root.querySelectorAll("[data-fc-released]").forEach(el => el.onclick = () => this.onlyOnce("fcReleased", () => this.fcReleasedRun(el.dataset.fcReleased === "like", el.dataset.stage)));
    root.querySelectorAll("[data-fc-rows]").forEach(el => el.addEventListener("toggle", () => { this.fcRowsOpen = el.open ? el.dataset.fcRows : this.fcRowsOpen === el.dataset.fcRows ? "" : this.fcRowsOpen; }));
    root.querySelectorAll("[data-fc-self]").forEach(el => el.addEventListener("toggle", () => { this.fcSelfOpen = el.open ? el.dataset.fcSelf : this.fcSelfOpen === el.dataset.fcSelf ? "" : this.fcSelfOpen; }));
    root.querySelectorAll("[data-fc-looknow]").forEach(el => el.onclick = () => this.fcLookNow(el.dataset.fcLooknow));
    this.bindFcInfo(root);
    this.bindFcRound(root);
    this.bindFcPlan(root);
    root.querySelectorAll("[data-fc-object]").forEach(el => el.onclick = () => { const obj = this.findObject(el.dataset.fcObject); if (obj) this.openObject(obj); });
    root.querySelectorAll("[data-fc-skipcard]").forEach(el => el.onclick = () => {
      const keys = this.fcKeysOf(el);
      this.fcLogAdd({ stage: this.fcWiz.step, key: keys[0], keys, action: "skip" });
      this.decide = null; this.markForm = null; this.fcMarkCtx = null;
      if (keys.includes(this.fcFocus)) this.fcFocus = "";
      this.render();
    });
    root.querySelectorAll("[data-fc-again]").forEach(el => el.onclick = () => { this.fcUnskip([this.fcWiz.step]); this.render(); });
    // "Look at the important ones again" from the short end: what was skipped there shows as cards once more.
    root.querySelectorAll("[data-fc-lookagain]").forEach(el => el.onclick = () => { this.fcUnskip([1, 3]); this.fcWizGo(Number(el.dataset.fcLookagain), true); });
    root.querySelectorAll("[data-fc-recheck]").forEach(el => el.onclick = () => this.fcRecheck(el.dataset.fcRecheck));
    root.querySelectorAll("[data-fc-stale]").forEach(form => form.onsubmit = ev => { ev.preventDefault(); const hours = Math.round(Number(form.querySelector("[data-fc-stale-hours]").value)); if (form.dataset.fcStaleKeys) this.fcStaleSetMany(JSON.parse(form.dataset.fcStaleKeys), hours); else this.fcStaleSet(form.dataset.fcStale, hours); });
    root.querySelector("[data-fc-newround]")?.addEventListener("click", () => this.fcNewRound());
    root.querySelector("[data-fc-close]")?.addEventListener("click", () => this.fcClose());
    root.querySelector("[data-fc-lasthist]")?.addEventListener("click", () => { this.fcWiz.history = "last"; this.render(); });
    root.querySelectorAll("[data-fc-prev]").forEach(el => el.onclick = () => this.fcPrev());
    // The answers of a card: a click picks one (the note opens its form), the button of the foot saves it.
    root.querySelectorAll("[data-fc-pick]").forEach(el => el.onclick = ev => { ev.stopPropagation?.(); el.closest("details")?.removeAttribute("open"); this.fcPickSet(el.dataset.fcPick); });
    root.querySelectorAll("[data-fix-more]").forEach(el => el.ontoggle = () => { this.fixMoreOpen = el.open ? el.dataset.fixMore : ""; });
    root.querySelectorAll("[data-fc-optform]").forEach(el => el.onclick = () => this.fcOpen(this.fcKeysOf(el), el.dataset.fcOptform));
    // A chip with a list opens it over the card; a second click, Escape or a click elsewhere closes it.
    root.querySelectorAll("[data-fc-pop]").forEach(el => el.onclick = ev => { ev.stopPropagation?.(); this.fcPopSet(el.dataset.fcPop); });
    const pop = root.querySelector?.("[data-fc-popover]");
    if (pop) {
      const close = () => { this.fcPop = null; this.render(); this.shadowRoot?.querySelector?.(".fixchip.pop[aria-expanded]")?.focus?.(); };
      pop.addEventListener?.("keydown", ev => { if (ev.key === "Escape") close(); });
      root.querySelector(".fixchip.pop.open")?.addEventListener?.("keydown", ev => { if (ev.key === "Escape") close(); });
      pop.addEventListener?.("click", ev => ev.stopPropagation?.());
      root.querySelector(".fccard2")?.addEventListener?.("click", () => { if (this.fcPop) close(); });
    }
    root.querySelector("[data-fc-reset]")?.addEventListener("click", () => this.fcReset());
    root.querySelectorAll("[data-fc-take]").forEach(el => el.onclick = () => this.fcTake([el.dataset.fcTake]));
    root.querySelectorAll("[data-fc-oskip]").forEach(el => el.onclick = () => this.fcNoThanks(el.dataset.fcOskip));
    root.querySelectorAll("[data-fc-undo]").forEach(el => el.onclick = () => this.fcUndo(el.dataset.fcUndo));
    root.querySelectorAll("[data-fc-history]").forEach(el => el.onclick = () => { this.fcWiz.history = el.dataset.fcHistory === "1"; this.render(); });
    root.querySelectorAll("[data-fc-openlist]").forEach(el => el.onclick = () => this.fcOpenList(Number(el.dataset.fcOpenlist)));
    root.querySelector("[data-fc-resume]")?.addEventListener("click", () => this.fcResume());
    root.querySelector("[data-fc-takeall]")?.addEventListener("click", () => this.fcTakeAll());
    root.querySelectorAll("[data-fc-restdays]").forEach(el => el.onclick = () => this.fcLater(Number(el.dataset.fcRestdays)));
    root.querySelector("[data-fc-later]")?.addEventListener("click", () => this.fcLater());
  }

  // Stage 5: the rest goes to "Later" with a date; it comes back through "Due". Housekeeper's own list only.
  fcLater(days = this.fc.later_days) {
    const n = this.stageCount(5);
    if (n) this.confirmAsk(this.tCount("fcLaterConfirm", n, { days }), () => this.fcLaterRun(days, n), { title: this.t("fcLaterTitle"), yes: this.t("fcLaterYes"), danger: false });
  }

  async fcLaterRun(days, n = this.stageCount(5), stages = [5]) {
    const keys = stages.flatMap(s => this.stageOpen(s).map(f => f.key));
    try {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/first_cleanup_later", days, reason: this.t("fcLaterReason"), ...(stages.length > 1 ? { stages } : {}) });
      // What the server put off, not what the page showed: it takes at most so many in one step.
      this.fcNotify(this.fcLogAdd({ stage: 5, action: "later_all", n: reply.put_off ?? n, keys: reply.put_off_keys || keys }));
      this.fc = { ...reply, error: "" };
      await this.refreshData?.();
    } catch (err) { this.fc = { ...this.fc, error: this.errText(err) }; }
    this.render();
  }
}
Object.assign(TEXT.de, {
  fcEdit: "Frist oder Grund ändern", fcEditHead: "Frist oder Grund ändern: {what}", fcMarkMore: "Mehr Einstellungen …", fcMarkQuickNote: "Wird in einem Jahr neu geprüft. Solange wird das Objekt auch beim Aufräumen nicht entfernt. Jederzeit zurücknehmbar.",
  fcWelTitle: "{n} Befunde sind offen", fcWelTitle1: "1 Befund ist offen", fcWelFollow: "{n} Folgebefunde hängen an einer Ursache und werden mit ihr entschieden.", fcWelFollow1: "1 Folgebefund hängt an einer Ursache und wird mit ihr entschieden.", fcOnlyImportant: "Nur das Wichtige", fcCards: "{n} Karten", fcCards1: "1 Karte", fcAll: "Alles durchgehen", fcShowStages: "Die Etappen ansehen", fcShortStep: "Schritt {n} von 2", fcShortLaterOnly: "Den Rest ({n}) auf „Später“ legen", fcShortDone: "Das Wichtige ist durchgesehen", fcShortOpen: "{n} wichtige Karten sind noch offen", fcShortOpen1: "1 wichtige Karte ist noch offen", fcShortCalm: "{n} Befunde eilen nicht.", fcShortCalm1: "1 Befund eilt nicht.", fcShortNoCalm: "Sonst liegt nichts mehr da, was du entscheiden musst.", fcShortFollow: "{n} Folgen, deren Ursache noch besteht, bleiben in der Befundliste.", fcShortFollow1: "1 Folge, deren Ursache noch besteht, bleibt in der Befundliste.", fcShortLook: "Wichtiges noch einmal ansehen", fcShortLookHint: "{n} Karten ohne Antwort.", fcShortLookHint1: "1 Karte ohne Antwort.", fcShortLater: "Den Rest ({n}) auf „Später“ und fertig", fcShortLaterHint: "Wird am {date} gemeinsam wieder fällig. An Home Assistant ändert sich nichts.", fcShortQueued: "{n} vorgemerkt, noch nicht ausgeführt.", fcShortQueued1: "1 vorgemerkt, noch nicht ausgeführt.", fcAsk: "Was soll passieren?", fcShortOn: "Weiter durchgehen", fcShortOnHint: "Karte für Karte, du kannst jederzeit aufhören.",
  fcWelWatched: "{n} Befunde werden noch beobachtet und sind nicht dabei.", fcWelWatched1: "1 Befund wird noch beobachtet und ist nicht dabei.",
  fcAllActivity: "Gesamte Aktivität", fcBandText: "Du bist mitten im Aufräumen, bei Etappe {n}.", fcBandBack: "Zurück zum Aufräumen", fcUndo: "Rückgängig", fcHistory: "Verlauf", fcHistoryHint: "Alles, was du beim Aufräumen entschieden hast, das Neueste zuerst.",
  fcHistoryNone: "Noch nichts entschieden.", fcHistoryCut: "Die {n} ältesten Einträge sind nicht mehr im Verlauf und lassen sich hier nicht mehr rückgängig machen. Die Entscheidungen selbst gelten weiter (Aktivität).", fcHistoryBack: "Zurück zum Aufräumen", fcLogMark: "Objekt-Notiz gesetzt", fcLogSkip: "Übersprungen", fcLogLaterAll: "{n} ruhige Befunde auf „Später“", fcLogSeveral: "{n} Vorschläge",
  
  fcSumSuggest: "{n} Vorschläge", fcSumDeclined: "{n} abgelehnt", fcPendingPlan: "{n} Befunde sind vorgemerkt, es gibt noch keinen Plan. Bisher wurde nichts entfernt.", fcPendingPlan1: "1 Befund ist vorgemerkt, es gibt noch keinen Plan. Bisher wurde nichts entfernt.", fcPendingGo: "Zu Etappe 4",
  
  fcNextTip: "Neue Befunde erscheinen unter „Neu“. In etwa 30 Tagen lohnt ein neuer Durchgang.", fcEndBack: "Zurück zu Etappe 5", fcEndStart: "Mit Etappe 1 beginnen", fcEndDone: "erledigt",
  fcLastClosed: "Letzter Durchgang am {date} abgeschlossen", fcLastDone: "Letzter Durchgang am {date} beendet", fcCardsDoneN: "{n} Karten erledigt", fcCardsDoneN1: "1 Karte erledigt", fcLastHistory: "Verlauf ansehen", fcLastTitle: "Letzter Durchgang", fcLastRange: "{from} bis {to}", fcLastReadOnly: "Nur zum Nachlesen: Was damals entschieden wurde, änderst du am Befund selbst.", fcCardsLeftOver: "{n} liegen gelassen", fcStageLeft: "Karten liegen gelassen", fcLogClosed: "Durchgang abgeschlossen", fcLogClosedLeft: "{n} Karten liegen gelassen", fcLogClosedLeft1: "1 Karte liegen gelassen", fcCloseBtn: "Durchgang abschließen", fcCloseTitle: "Durchgang abschließen?", fcCloseYes: "Abschließen", fcCloseAsk: "{n} Karten sind noch offen. Ihre Befunde bleiben in der Befundliste, und beim nächsten Durchgang kommen sie wieder als Karten. Nichts wird entschieden oder geändert.", fcCloseAsk1: "1 Karte ist noch offen. Ihre Befunde bleiben in der Befundliste, und beim nächsten Durchgang kommt sie wieder als Karte. Nichts wird entschieden oder geändert.", fcEndSubClosed: "Abgeschlossen am {date} · {cards} erledigt, damit {findings} entschieden.", fcKpiLeft: "Liegen gelassen", fcKpiLeftNote: "{findings}, stehen in der Befundliste", fcToFindingsAll: "Zu den Befunden", fcNextTipDate: "Ein neuer Durchgang lohnt sich etwa ab {date}. Neue Befunde erscheinen bis dahin unter „Neu“.", fcEndNewRoundBtn: "Neu beginnen", fcEndTitle_all: "Alles durchgesehen", fcEndTitle_done: "Durchgang beendet", fcEndTitle_open: "Fast geschafft", fcEndSubOpen: "{cards} erledigt, {open} noch offen.", fcEndGoOpen: "Offene Karten durchgehen", fcEndBarFresh: "{n} neu dazugekommen", fcEndTitle_none: "Noch nichts entschieden",
  fcEndSubAll: "Es ist nichts mehr offen. Neue Befunde erscheinen unter „Neu“.", fcEndSubNone: "{now} Befunde warten. Etappe 1 ist der beste Einstieg.", fcEndSubNone1: "1 Befund wartet. Etappe 1 ist der beste Einstieg.",
  fcEndLaterBack: "kommen ab {date} zurück", fcEndBar: "{p} % der {start} Befunde bearbeitet",
  fcEndFollow: "Folgebefunde", fcEndFollowSub: "gehören zu den Ursachen", fcEndFollowN: "{n} hängen an Ausfällen", fcEndFollowN1: "1 hängt an einem Ausfall", 
  
  fcKeep: "Passt so", fcKeepHint: "Nur dieser Befund, ohne Notiz am Objekt. Kommt am {date} wieder.", fcLater: "Später", fcLaterHint: "Ein Klick. Kommt am {date} wieder.", fcLaterHintAll: "Ein Klick für alle {n} Befunde. Kommt am {date} wieder.",
  fcLogFixed: "Selbst erledigt", fcLogRan: "Ausgeführt", fcLogLimit: "Limit geändert", fcLogRule: "Regel angelegt", fcKeepReason: "Beim Aufräumen mit „Passt so“ bestätigt", fcOptSave: "Übernehmen und weiter", fcIgnoreHint: "Housekeeper liegt hier falsch. Der Befund verschwindet.", fcMarkHint: "Für das Objekt, auch künftig und bei Ausfällen. Du wählst die Art.", fcNoteTitle: "Objekt-Notiz setzen", fcLogHidden: "Fehlalarm", fcSumHidden: "{n} als Fehlalarm", fcLaterOneReason: "Beim Aufräumen auf später gelegt", fcSkipCard: "Nur jetzt überspringen", fcGroupHead: "Das ist betroffen ({n} Befunde)", fcGroupNote: "Deine Antwort gilt für alle", fcLogN: "{n} Befunde", fcAsList: "Als Liste ansehen", fcToCards: "Zurück zu den Karten",
  fcSince: "erkannt {age}",
  fcCardsDone: "Alle Karten dieser Etappe sind durchgesehen.", fcCardsLeft: "Alle Karten sind durchgesehen, {n} übersprungene bleiben offen.", fcCardsLeft1: "Alle Karten sind durchgesehen, 1 übersprungene bleibt offen.", fcCardsAgain: "Übersprungene noch einmal zeigen",
  fcTake: "Objekt-Notiz setzen", fcNoThanks: "Ablehnen", fcTakeAll: "Alle {n} Vorschläge übernehmen", fcTakeAllText: "Setzt bei allen die Objekt-Notiz. Vorher fragt Housekeeper nach.",
  fcPrev: "Letzte rückgängig", fcPrevHint: "Nimmt die letzte Entscheidung oder das Überspringen zurück und zeigt die Karte noch einmal.", fcPrevLocked: "Die letzte Antwort hat Home Assistant geändert und lässt sich hier nicht zurücknehmen.", fcReset: "Zurücksetzen", fcResetTitle: "Aufräumen zurücksetzen?", fcResetYes: "Zurücksetzen",
  fcResetAsk: "Das Aufräumen wird zurückgesetzt und beginnt wieder bei der Willkommensseite. Was du darin entschieden hast, bleibt entschieden; der Verlauf mit „Rückgängig“ wird geleert.", fcNewRound: "Neuen Durchgang beginnen",
  fcSumKeep: "{n} passt so", fcSumLater: "{n} auf „Später“", fcSumMark: "{n} Objekt-Notizen gesetzt", fcSumNone: "nichts zu tun",
  fcStageOf: "Etappe {n} von 5", fcSkip: "Etappe überspringen", fcNextStage: "Weiter zu Etappe {n}", fcFinish: "Abschließen", fcBack: "Zurück", fcExit: "Pause, später weitermachen",
  fcLeft: "{n} offen", fcToRound: "Zurück zur Runde", fcLeftNow: "{n} offen in dieser Etappe", fcStageClear: "Etappe erledigt", fcNothing: "Hier ist nichts zu tun.", fcStepsLabel: "Etappen",
  fcSkipTitle: "Etappe verlassen?", fcSkipAsk: "In dieser Etappe sind noch {n} offen. Trotzdem weiter?", fcSkipAsk1: "In dieser Etappe ist noch 1 offen. Trotzdem weiter?", fcSkipYes: "Weiter",
  fcLaterGo: "Alle {n} auf „Später“ legen", fcLaterGo1: "Auf „Später“ legen", fcLookOff: "Zurück zur Frage",
  fcKpiLater: "Auf „Später“", fcProgress: "Fortschritt", fcFollowsChip: "{n} Folgen", fcFollowsChip1: "1 Folge", fcToFindings: "Offene Befunde ansehen",
  firstcleanup: "Schritt für Schritt aufräumen", round: "Aufräum-Runde", firstTitle: "Schritt für Schritt aufräumen", firstSubtitle: "Nichts passiert von allein. Du entscheidest bei jedem Schritt.",
  fcOffer: "{n} Befunde sind offen. Geh sie Schritt für Schritt durch, auf Wunsch nur das Wichtige.", fcNotNow: "Nicht jetzt", fcButton: "Schritt für Schritt aufräumen",
  fcIntro: "Fünf Etappen nach Dringlichkeit: zuerst, was du jetzt ansehen solltest, zuletzt, was warten kann. Was gerade erst ausgefallen ist, beobachtet Housekeeper noch. Du gehst die Befunde Karte für Karte durch und kannst jederzeit aufhören, der Stand bleibt.",
 
  fcStageFilter: "Etappe {n}: {name}", fcStage: "Etappe {n}",
  fcStage1: "Jetzt ansehen", fcStage1Hint: "Etwas, das du brauchst, funktioniert nicht. Sicherheit zuerst.",
  fcStage2: "Ist das bei dir normal?", fcStage2Hint: "Was oft ausfällt, schon lange aus ist oder was man ausschaltet: eine Antwort pro Objekt erledigt es mit allen Folgen.",
  fcStage3: "Bei Gelegenheit", fcStage3Hint: "Kaputt, aber im Alltag merkst du wenig davon.",
  fcStage4: "Überflüssiges", fcStage4Hint: "Die Aufräum-Runde: sicher Entfernbares gesammelt, der Rest einzeln.",
  fcStage5: "Der Rest", fcStage5Hint: "Housekeeper findet keine Verwendung: gesammelt auf „Später“; es kommt über „Fällig“ zurück.",
  fcRestObjects: "Objekte", fcRestObjects1: "1 Objekt", fcRestObjectsN: "{n} Objekte",
  fcLaterTitle: "Rest auf „Später“ legen?", fcLaterYes: "Auf „Später“ legen", fcLaterConfirm: "{n} Befunde für {days} Tage auf „Später“ legen? Sie kommen danach als fällig zurück; nichts an Home Assistant ändert sich.", fcLaterConfirm1: "1 Befund für {days} Tage auf „Später“ legen? Er kommt danach als fällig zurück; nichts an Home Assistant ändert sich.", fcLaterReason: "Beim Aufräumen gesammelt auf später gelegt",
});
Object.assign(TEXT.en, {
  fcEdit: "Change time or reason", fcEditHead: "Change time or reason: {what}", fcMarkMore: "More settings …", fcMarkQuickNote: "Looked at again in a year. Until then the cleanup does not remove the object either. Can be taken back at any time.",
  fcWelTitle: "{n} findings are open", fcWelTitle1: "1 finding is open", fcWelFollow: "{n} follow-ups hang on a cause and are decided with it.", fcWelFollow1: "1 follow-up hangs on a cause and is decided with it.", fcOnlyImportant: "Only what matters", fcCards: "{n} cards", fcCards1: "1 card", fcAll: "Go through everything", fcShowStages: "Show the stages", fcShortStep: "Step {n} of 2", fcShortLaterOnly: "Put the rest ({n}) off to “Later”", fcShortDone: "What matters is looked at", fcShortOpen: "{n} important cards are still open", fcShortOpen1: "1 important card is still open", fcShortCalm: "{n} findings can wait.", fcShortCalm1: "1 finding can wait.", fcShortNoCalm: "Nothing else is left for you to decide.", fcShortFollow: "{n} follow-ups whose cause still stands stay in the list of findings.", fcShortFollow1: "1 follow-up whose cause still stands stays in the list of findings.", fcShortLook: "Look at the important ones again", fcShortLookHint: "{n} cards without an answer.", fcShortLookHint1: "1 card without an answer.", fcShortLater: "Put the rest ({n}) off to “Later” and finish", fcShortLaterHint: "All of it comes due again on {date}. Nothing in Home Assistant changes.", fcShortQueued: "{n} in the plan, not run yet.", fcShortQueued1: "1 in the plan, not run yet.", fcAsk: "What should happen?", fcShortOn: "Go on", fcShortOnHint: "Card by card, stop at any time.",
  fcWelWatched: "{n} findings are still being watched and are not part of this.", fcWelWatched1: "1 finding is still being watched and is not part of this.",
  fcAllActivity: "All activity", fcBandText: "You are in the middle of the cleanup, at stage {n}.", fcBandBack: "Back to the cleanup", fcUndo: "Undo", fcHistory: "History", fcHistoryHint: "All you decided in the cleanup, the newest first.",
  fcHistoryNone: "Nothing decided yet.", fcHistoryCut: "The {n} oldest entries are no longer in the history and cannot be undone here. The decisions themselves still hold (Activity).", fcHistoryBack: "Back to the cleanup", fcLogMark: "Object note set", fcLogSkip: "Skipped", fcLogLaterAll: "{n} quiet findings on “Later”", fcLogSeveral: "{n} suggestions",
  
  fcSumSuggest: "{n} suggestions", fcSumDeclined: "{n} declined", fcPendingPlan: "{n} findings are marked and there is no plan yet. Nothing was removed so far.", fcPendingPlan1: "1 finding is marked and there is no plan yet. Nothing was removed so far.", fcPendingGo: "To stage 4",
  
  fcNextTip: "New findings show up under “New”. A new pass is worth it in about 30 days.", fcEndBack: "Back to stage 5", fcEndStart: "Start with stage 1", fcEndDone: "done",
  fcLastClosed: "Last pass closed on {date}", fcLastDone: "Last pass finished on {date}", fcCardsDoneN: "{n} cards done", fcCardsDoneN1: "1 card done", fcLastHistory: "View history", fcLastTitle: "Last pass", fcLastRange: "{from} to {to}", fcLastReadOnly: "To be read only: what was decided then, you change on the finding itself.", fcCardsLeftOver: "{n} left for later", fcStageLeft: "Cards left for later", fcLogClosed: "Pass closed", fcLogClosedLeft: "{n} cards left for later", fcLogClosedLeft1: "1 card left for later", fcCloseBtn: "Close the pass", fcCloseTitle: "Close the pass?", fcCloseYes: "Close", fcCloseAsk: "{n} cards are still open. Their findings stay in the list of findings, and they come back as cards in the next pass. Nothing is decided or changed.", fcCloseAsk1: "1 card is still open. Its findings stay in the list of findings, and it comes back as a card in the next pass. Nothing is decided or changed.", fcEndSubClosed: "Closed on {date} · {cards} done, which decided {findings}.", fcKpiLeft: "Left for later", fcKpiLeftNote: "{findings}, in the list of findings", fcToFindingsAll: "Go to the findings", fcNextTipDate: "A new pass is worth it from about {date}. Until then new findings show under “New”.", fcEndNewRoundBtn: "Start over", fcEndTitle_all: "All looked at", fcEndTitle_done: "Pass finished", fcEndTitle_open: "Almost there", fcEndSubOpen: "{cards} done, {open} still open.", fcEndGoOpen: "Go through the open cards", fcEndBarFresh: "{n} new since", fcEndTitle_none: "Nothing decided yet",
  fcEndSubAll: "Nothing is open any more. New findings show up under “New”.", fcEndSubNone: "{now} findings are waiting. Stage 1 is the best place to start.", fcEndSubNone1: "1 finding is waiting. Stage 1 is the best place to start.",
  fcEndLaterBack: "come back from {date}", fcEndBar: "{p} % of the {start} findings handled",
  fcEndFollow: "Follow-up findings", fcEndFollowSub: "belong to the causes", fcEndFollowN: "{n} hang on outages", fcEndFollowN1: "1 hangs on an outage", 
  
  fcKeep: "Fine as is", fcKeepHint: "This finding only, without a note on the object. Comes back on {date}.", fcLater: "Later", fcLaterHint: "One click. Comes back on {date}.", fcLaterHintAll: "One click for all {n} findings. Comes back on {date}.",
  fcLogFixed: "Done by yourself", fcLogRan: "Carried out", fcLogLimit: "Limit changed", fcLogRule: "Rule added", fcKeepReason: "Confirmed as fine as is in the cleanup", fcOptSave: "Apply and continue", fcIgnoreHint: "Housekeeper is wrong here. The finding goes away.", fcMarkHint: "For the object, from now on, outages included. You choose the kind.", fcNoteTitle: "Set an object note", fcLogHidden: "False alarm", fcSumHidden: "{n} as false alarm", fcLaterOneReason: "Moved to later in the cleanup", fcSkipCard: "Skip for now", fcGroupHead: "What is affected ({n} findings)", fcGroupNote: "Your answer applies to all", fcLogN: "{n} findings", fcAsList: "View as list", fcToCards: "Back to the cards",
  fcSince: "found {age}",
  fcCardsDone: "All cards of this stage are looked at.", fcCardsLeft: "All cards are looked at, {n} skipped ones stay open.", fcCardsLeft1: "All cards are looked at, 1 skipped one stays open.", fcCardsAgain: "Show the skipped ones again",
  fcTake: "Set an object note", fcNoThanks: "Decline", fcTakeAll: "Take all {n} suggestions", fcTakeAllText: "Sets the object note on all of them. Housekeeper asks first.",
  fcPrev: "Undo last", fcPrevHint: "Takes the last decision or skip back and shows the card once more.", fcPrevLocked: "The last answer changed Home Assistant and cannot be taken back here.", fcReset: "Reset", fcResetTitle: "Reset the cleanup?", fcResetYes: "Reset",
  fcResetAsk: "The cleanup is reset and begins again at the welcome page. What you decided in it stays decided; the history with “Undo” is emptied.", fcNewRound: "Start a new pass",
  fcSumKeep: "{n} fine as is", fcSumLater: "{n} on “Later”", fcSumMark: "{n} object notes set", fcSumNone: "nothing to do",
  fcStageOf: "Stage {n} of 5", fcSkip: "Skip stage", fcNextStage: "On to stage {n}", fcFinish: "Finish", fcBack: "Back", fcExit: "Pause, continue later",
  fcLeft: "{n} open", fcToRound: "Back to the round", fcLeftNow: "{n} open in this stage", fcStageClear: "Stage done", fcNothing: "Nothing to do here.", fcStepsLabel: "Stages",
  fcSkipTitle: "Leave the stage?", fcSkipAsk: "{n} are still open in this stage. Go on anyway?", fcSkipAsk1: "1 is still open in this stage. Go on anyway?", fcSkipYes: "Go on",
  fcLaterGo: "Put all {n} off to “Later”", fcLaterGo1: "Put it off to “Later”", fcLookOff: "Back to the question",
  fcKpiLater: "On “Later”", fcProgress: "Progress", fcFollowsChip: "{n} follow-ups", fcFollowsChip1: "1 follow-up", fcToFindings: "View open findings",
  firstcleanup: "Step-by-step cleanup", round: "Cleanup round", firstTitle: "Step-by-step cleanup", firstSubtitle: "Nothing happens by itself. You decide at every step.",
  fcOffer: "{n} findings are open. Go through them step by step, only what matters if you like.", fcNotNow: "Not now", fcButton: "Step-by-step cleanup",
  fcIntro: "Five stages by urgency: first what you should look at now, last what can wait. What has only just gone down, Housekeeper still watches. You go through the findings card by card and can stop at any time; where you stood is kept.",
 
  fcStageFilter: "Stage {n}: {name}", fcStage: "Stage {n}",
  fcStage1: "Look now", fcStage1Hint: "Something you need does not work. Safety first.",
  fcStage2: "Is this normal for you?", fcStage2Hint: "What often goes down, has been off for long or is something people switch off: one answer per object settles it with all its follow-ups.",
  fcStage3: "When you get to it", fcStage3Hint: "Broken, but you notice little of it day to day.",
  fcStage4: "Unneeded", fcStage4Hint: "The cleanup round: what is safe to remove together, the rest one by one.",
  fcStage5: "The rest", fcStage5Hint: "Housekeeper finds no use for these: put off together to “Later”; they come back through “Due”.",
  fcRestObjects: "Objects", fcRestObjects1: "1 object", fcRestObjectsN: "{n} objects",
  fcLaterTitle: "Put the rest off to “Later”?", fcLaterYes: "Put off", fcLaterConfirm: "Put {n} findings off for {days} days? They come back as due afterwards; nothing in Home Assistant changes.", fcLaterConfirm1: "Put 1 finding off for {days} days? It comes back as due afterwards; nothing in Home Assistant changes.", fcLaterReason: "Moved to later together in the cleanup",
});
