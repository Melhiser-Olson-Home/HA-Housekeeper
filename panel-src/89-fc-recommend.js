// FcRecommendMixin: the row "Recommendation" of a card of the cleanup, and the way "Fix" unfolds in the card. The
// recommendation is worked out from the facts the card shows (how long, what hangs on it, how often, what uses it), is
// always exactly one of the answers of that card with its reason, and decides nothing: the person clicks. "Keep"
// ("Ist so gewollt") is never recommended by itself. Mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  fcRecLabel: "Empfehlung", fcRecTag: "Empfohlen",
  fcRecFix: "Beheben.", fcRecFixRuns: "Gewertet werden die Läufe der letzten 7 Tage. Änderst du die Automation oder das Skript, zählen nur die Läufe ab dem Tag danach.", fcRecLater: "Später.", fcRecTake: "Objekt-Notiz setzen.", fcRecPick: "Zum Entfernen vormerken.", fcRecPickAll: "Alle vormerken.", fcRecMerge: "Zusammenführen.",
  fcRecLimit: "Limit ändern.", fcRecStale: "Meldet der Sensor bewusst selten, warte länger. Ein echter Ausfall fällt dann trotzdem auf.",
  fcRecLook: "Selbst nachsehen.", fcRecStaleLong: "Seit {span} nichts Neues, weit mehr als ein Sensor erklärt, der selten meldet. Prüfe die Quelle, bei einem SQL-Sensor die Abfrage und die Datenbank.",
  fcStaleHead: "Limit ändern", fcStaleSub: "Ein längeres Limit passt, wenn der Sensor bewusst selten meldet.", fcStaleDone: "Limit gespeichert: der Befund ist weg.",
  fcRecFixBroken: "Ein kaputter Verweis oder Fehler geht nicht von selbst weg.",
  fcRecFixLoneAdvised: "Der Aufruf ist ihre einzige Aktion, und Housekeeper findet nichts, das sie verwendet. Ohne den Aufruf tut sie nichts mehr.",
  fcRecFixLoneUsed: "Andere Stellen verwenden diese Automation. Passe sie lieber selbst an, statt sie zu löschen.",
  fcRecFixReplace: "Die Aktion gibt es nicht mehr. Mit einer vorhandenen funktioniert der Aufruf wieder.",
  fcRecFixNotLone: "Housekeeper kann nicht sicher sagen, dass dieser Aufruf ihre einzige Aufgabe ist. Passe die Stelle selbst an.",
  fcRecFixLoneFile: "Der Aufruf ist ihre einzige Aktion, aber sie steht nicht in der Datei automations.yaml, aus der Housekeeper löschen kann. Passe sie im Editor an.",
  fcRecFixDead: "Es hängt an ausgefallenen Entitäten und tut deshalb nichts.",
  fcRecheckAsk: "Selbst erledigt, etwa in Home Assistant?", fcRecheckBtn: "Nachprüfen", fcRecheckOpen: "Noch offen: der Scan findet den Fehler weiterhin.", fcRecheckAgain: "Nochmal prüfen", fcRecheckDone: "Erledigt: der Scan findet den Befund nicht mehr.",
  fcRecFixNoSince: "Seit wann es besteht, ist nicht bekannt; lieber jetzt ansehen.",
  fcRecFixLong: "Seit {span} aus, länger als Housekeeper abwartet.",
  fcRecFixFollows: "{n} Folgen hängen daran; eine Ursache löst sie alle.",
  fcRecLaterShort: "Erst seit {span} aus. Früher kommt der Befund nur zurück, wenn mehr daran hängt, nicht allein weil der Ausfall andauert.",
  fcRecLaterOften: "Es fällt immer wieder aus; ein einzelner Ausfall sagt wenig. Für ein wiederkehrendes Muster passt eine Objekt-Notiz (Etappe 2).",
  fcRecPickSafe: "Nichts verweist darauf. Es läuft erst am Ende als ein Plan mit Vorschau und Backup.",
  fcRecLaterLook: "Hier spricht etwas dagegen ({reason}). Erst ansehen, später entscheiden.",
  fcRecLaterLookNone: "Hier spricht etwas dagegen. Erst ansehen, später entscheiden.",
  fcRecMergeText: "Es ist ein Duplikat von {name}; Zusammenführen räumt es sauber auf.",
  fcRecPickAllText: "Nichts verweist darauf. Es läuft erst am Ende als ein Plan mit Vorschau und Backup.",
  fcPlanPreviewHead: "Das wird geändert", fcPlanNothingYet: "Noch ist nichts geändert. Erst „Ausführen“ ändert etwas; vorher wird ein Backup gemacht, und du kannst es danach rückgängig machen.", fcPlanRun: "Ausführen", fcPlanRunning: "Läuft …", fcPlanRunningText: "Housekeeper führt es aus und prüft danach nach.", fcPlanDone: "Erledigt und nachgeprüft", fcPlanPartial: "Nur teilweise ausgeführt", fcPlanCheckFailed: "Ausgeführt, aber die Nachprüfung meldet eine Abweichung", fcPlanAborted: "Nichts geändert", fcPlanUndone: "Rückgängig gemacht", fcPlanOk: "Weiter",
  fcCheckSub: "Wenn es eigentlich laufen sollte: kurz nachsehen.", fcCheck3Power: "Hilft es, das Gerät kurz stromlos zu machen?", fcCheckOpen: "Integration öffnen", fcCheckNewTab: "Was du öffnest, erscheint in einem neuen Tab.", fcCheckOpenDevice: "Gerät öffnen", fcRecSelf1: "{n} Objekt verwendet es, es sollte also laufen.", fcRecSelf: "{n} Objekte verwenden es, es sollte also laufen.", fcCheckAgain: "Erneut prüfen", fcRecSilentUsed1: "{n} Objekt verwendet diese Entitäten.", fcRecSilentUsed: "{n} Objekte verwenden diese Entitäten.", fcRecSilentAlive: "Das Gerät meldet sich, und nichts verwendet diese Entitäten.", fcRecSilentDead: "Nichts kommt mehr an, und nichts verwendet das Gerät. Ist es absichtlich aus? Dann halte das hier fest.", fcRecManyEditor: "Dort behebst du die {n} Befunde selbst.", fcCheckPartSub: "Wenn die Funktionen da sein sollten: kurz nachsehen.", fcCheckPart1: "Ist das normal, solange das Gerät aus ist oder nichts läuft?", fcCheckPart2: "Zeigt die App des Herstellers diese Funktionen gerade an?", fcMarkHintDevice: "Für das Objekt, auch künftig: Die Notiz am Gerät stellt alle seine Ausfälle still, auch wenn es einmal ganz wegbleibt.",
  fcRecNoFixLongLook: "Seit {span} aus, und Housekeeper kann das nicht reparieren. Sollte es laufen, sieh selbst nach.",
  fcCheckHead: "Selbst nachsehen",
  fcCheck1: "Ist es erreichbar, hat es Strom und Netzwerk?", fcCheck2: "Meldet der Hersteller oder seine App eine Störung?", fcCheck3: "Meldet die Integration einen Fehler? Dort gibt es auch „Neu laden“.", fcCheckThen: "Den Befund schließt erst der nächste Scan.",
  fcRecNoFixFollows: "{n} Folgen hängen daran. Housekeeper kann hier nichts reparieren; ist es absichtlich aus, stellt eine Objekt-Notiz den Ausfall samt Folgen still.",
  fcRecNoFixLong: "Seit {span} aus, und Housekeeper kann das nicht reparieren. Ist es absichtlich aus? Dann halte das hier fest.",
  fcRecNoFixNoSince: "Seit wann es besteht, ist nicht bekannt, und Housekeeper kann hier nichts reparieren. Ist es absichtlich aus, passt eine Objekt-Notiz.",
  fcRecNoteFollows: "{n} Folgen hängen daran. Ist es absichtlich aus, stellt eine Objekt-Notiz den Ausfall samt Folgen still; sonst ersetze oder entferne es.",
  fcRecNoteLong: "Seit {span} aus. Ist es absichtlich aus, passt eine Objekt-Notiz; sonst ersetze oder entferne es.",
  fcRecNoteNoSince: "Seit wann es besteht, ist nicht bekannt. Ist es absichtlich aus, passt eine Objekt-Notiz; sonst ersetze oder entferne es.",
  fcRecOffEditor: "Schutzmodus „{mode}“: Housekeeper führt gerade keine Pläne aus. Im Editor kannst du es selbst ändern.",
  fcRecOffLater: "Schutzmodus „{mode}“: Beheben geht gerade nicht, weil Housekeeper keine Pläne ausführt.",
  fcRecOffHead: "Gerade nicht ausführbar.", fcRecOffPickAll: "Schutzmodus „{mode}“: Vormerken geht, entfernt wird erst, wenn der Modus Pläne zulässt.",
  fcLeaves: "Verlässt kurz den Rundgang; „Zurück zum Aufräumen“ führt wieder hierher.", fcNewTabHint: "Öffnet Home Assistant in einem neuen Tab.", fcNewTabHintCheck: "Öffnet Home Assistant in einem neuen Tab. Danach hier „Nachprüfen“ wählen.", fcMoreWays: "Weitere Möglichkeiten ({n})",
  fcOffRow: "Gerade nicht ausführbar", fcOffNote: "Schutzmodus „{mode}“: Housekeeper führt keine Pläne aus. Vormerken und Vorschau gehen, ausführen nicht.",
  fcOffWelcome: "Housekeeper führt gerade keine Pläne aus (Schutzmodus „{mode}“). „Später“, „Passt so“ und Objekt-Notizen gehen.",
  fcRecPause: "Auto-Pause.", fcRecPauseText: "Die Integration lässt sich immer wieder nicht einrichten. Auto-Pause schaltet sie ab und versucht es nach 1, 3 und 6 Stunden und dann täglich wieder, höchstens 7 Tage lang.",
});
Object.assign(TEXT.en, {
  fcRecLabel: "Recommendation", fcRecTag: "Recommended",
  fcRecFix: "Fix.", fcRecFixRuns: "Judged from the runs of the last 7 days. If you change the automation or script, only the runs from the day after count.", fcRecLater: "Later.", fcRecTake: "Set an object note.", fcRecPick: "Mark for removal.", fcRecPickAll: "Mark them all.", fcRecMerge: "Merge.",
  fcRecLimit: "Change the limit.", fcRecStale: "If the sensor reports rarely on purpose, wait longer. A real outage is still caught then.",
  fcRecLook: "Look yourself.", fcRecStaleLong: "Nothing new for {span}, far more than a sensor that reports rarely explains. Check the source; for an SQL sensor, the query and the database.",
  fcStaleHead: "Change the limit", fcStaleSub: "A longer limit fits when the sensor reports rarely on purpose.", fcStaleDone: "Limit saved: the finding is gone.",
  fcRecFixBroken: "A broken reference or a fault does not go away by itself.",
  fcRecFixLoneAdvised: "The call is its only action, and Housekeeper finds nothing that uses it. Without the call it does nothing any more.",
  fcRecFixLoneUsed: "Other places use this automation. Better adjust it yourself than delete it.",
  fcRecFixReplace: "The action no longer exists. With an existing one the call works again.",
  fcRecFixNotLone: "Housekeeper cannot say for sure that this call is all it does. Adjust the spot yourself.",
  fcRecFixLoneFile: "The call is its only action, but it is not in the file automations.yaml that Housekeeper can delete from. Adjust it in the editor.",
  fcRecFixDead: "It depends on entities that are down and therefore does nothing.",
  fcRecheckAsk: "Did it yourself, in Home Assistant for instance?", fcRecheckBtn: "Check", fcRecheckOpen: "Still open: the scan still finds the fault.", fcRecheckAgain: "Check again", fcRecheckDone: "Done: the scan no longer finds the finding.",
  fcRecFixNoSince: "It is not known since when this has been the case; better to look at it now.",
  fcRecFixLong: "Down for {span}, longer than Housekeeper waits.",
  fcRecFixFollows: "{n} findings hang on it; one cause solves them all.",
  fcRecLaterShort: "Down for only {span}. The finding comes back early only if more hangs on it, not just because the outage goes on.",
  fcRecLaterOften: "It keeps failing; a single outage says little. For a recurring pattern an object note fits (stage 2).",
  fcRecPickSafe: "Nothing refers to it. It only runs at the end as one plan with preview and backup.",
  fcRecLaterLook: "Something speaks against it ({reason}). Look at it first, decide later.",
  fcRecLaterLookNone: "Something speaks against it. Look at it first, decide later.",
  fcRecMergeText: "It is a duplicate of {name}; merging tidies it up cleanly.",
  fcRecPickAllText: "Nothing refers to them. It only runs at the end as one plan with preview and backup.",
  fcPlanPreviewHead: "This will be changed", fcPlanNothingYet: "Nothing is changed yet. Only “Run” changes something; a backup is made first, and you can undo it afterwards.", fcPlanRun: "Run", fcPlanRunning: "Running …", fcPlanRunningText: "Housekeeper is running it and checks afterwards.", fcPlanDone: "Done and checked", fcPlanPartial: "Run only in part", fcPlanCheckFailed: "Run, but the check afterwards reports a difference", fcPlanAborted: "Nothing changed", fcPlanUndone: "Undone", fcPlanOk: "Continue",
  fcCheckSub: "If it should be running: take a look.", fcCheck3Power: "Does it help to cut the power for a moment?", fcCheckOpen: "Open the integration", fcCheckNewTab: "What you open shows in a new tab.", fcCheckOpenDevice: "Open the device", fcRecSelf1: "{n} object uses it, so it should be running.", fcRecSelf: "{n} objects use it, so it should be running.", fcCheckAgain: "Check again", fcRecSilentUsed1: "{n} object uses these entities.", fcRecSilentUsed: "{n} objects use these entities.", fcRecSilentAlive: "The device answers, and nothing uses these entities.", fcRecSilentDead: "Nothing arrives any more, and nothing uses the device. Is it off on purpose? Then record that here.", fcRecManyEditor: "There you repair the {n} findings yourself.", fcCheckPartSub: "If these functions should be there: take a look.", fcCheckPart1: "Is that normal while the device is off or nothing is running?", fcCheckPart2: "Does the maker's app offer these functions right now?", fcMarkHintDevice: "For the object, from now on: a note on the device silences all of its outages, even if it is gone altogether one day.",
  fcRecNoFixLongLook: "Down for {span}, and Housekeeper cannot repair this. If it should be running, check it yourself.",
  fcCheckHead: "Check it yourself",
  fcCheck1: "Is it reachable, does it have power and network?", fcCheck2: "Does the maker or its app report a fault?", fcCheck3: "Does the integration report an error? Its page also offers “Reload”.", fcCheckThen: "Only the next scan closes the finding.",
  fcRecNoFixFollows: "{n} findings hang on it. Housekeeper cannot repair anything here; if it is off on purpose, an object note silences the outage with everything that follows.",
  fcRecNoFixLong: "Down for {span}, and Housekeeper cannot repair this. Is it off on purpose? Then record that here.",
  fcRecNoFixNoSince: "It is not known since when this has been the case, and Housekeeper cannot repair anything here. If it is off on purpose, an object note fits.",
  fcRecNoteFollows: "{n} findings hang on it. If it is off on purpose, an object note silences the outage with everything that follows; otherwise replace or remove it.",
  fcRecNoteLong: "Down for {span}. If it is off on purpose, an object note fits; otherwise replace or remove it.",
  fcRecNoteNoSince: "It is not known since when this has been the case. If it is off on purpose, an object note fits; otherwise replace or remove it.",
  fcRecOffEditor: "Protection mode “{mode}”: Housekeeper runs no plans right now. You can change it yourself in the editor.",
  fcRecOffLater: "Protection mode “{mode}”: fixing is not possible right now, because Housekeeper runs no plans.",
  fcRecOffHead: "Cannot run right now.", fcRecOffPickAll: "Protection mode “{mode}”: you can add to the plan, but nothing is removed until the mode allows plans.",
  fcLeaves: "Leaves the cleanup for a moment; “Back to the cleanup” leads here again.", fcNewTabHint: "Opens Home Assistant in a new tab.", fcNewTabHintCheck: "Opens Home Assistant in a new tab. Afterwards choose “Check” here.", fcMoreWays: "More options ({n})",
  fcOffRow: "Cannot run right now", fcOffNote: "Protection mode “{mode}”: Housekeeper runs no plans. Adding to a plan and the preview work, running does not.",
  fcOffWelcome: "Housekeeper runs no plans right now (protection mode “{mode}”). “Later”, “Fine as is” and object notes work.",
  fcRecPause: "Auto-pause.", fcRecPauseText: "The integration keeps failing to set up. Auto-pause switches it off and tries again after 1, 3 and 6 hours and then daily, for up to 7 days.",
});

// The ways of a finding that end in a plan.
const FC_PLAN_WAYS = ["replace_target", "remove_reference", "disable_automation", "delete_automation", "catch_error", "reload"];
// The ways of an outage that the tile "Check it yourself" holds.
const FC_CHECK_WAYS = ["wait", "restart_or_update", "check_mqtt", "open_integration"];

Object.assign(TEXT.de, {
  fcWayReplace: "Durch eine andere Entität ersetzen", fcWayReplaceText: "Alle Stellen zeigen danach auf die neue. Verlässt kurz den Rundgang.", fcWayOff: "Abschalten", fcWayOffText: "Wird deaktiviert; nach {days} Tagen kannst du sie entfernen.",
  fcWayMany: "Mehrere Entitäten ersetzen", fcWayManyText: "Der Assistent für ein getauschtes Gerät. Verlässt kurz den Rundgang.", fcWayHide: "In Dashboards ausblenden", fcWayHideText: "Die Entität läuft weiter, der Befund bleibt.",
  fcVerbPick: "Auswählen", fcVerbQueue: "Vormerken", fcVerbWizard: "Assistent öffnen", fcVerbApply: "Übernehmen",
  fcChangeHead: "Ersetzen oder abschalten", fcChangeSub: "Wenn du sie nicht mehr brauchst.",
  fcWayOffBare: "Wird deaktiviert.", fcWayOffUsed1: "Wird deaktiviert; an {n} Stelle fehlt dann ihr Wert.", fcWayOffUsed: "Wird deaktiviert; an {n} Stellen fehlt dann ihr Wert.", fcWayOffHelper: "Der Helfer bleibt; entfernen geht nur über „Helfer löschen“.",
  fcCheckBuiltBy: "Gebaut vom Helfer", fcCheckChanged: "Etwas geändert? Dann erneut prüfen.", fcCheckHelper1: "Passen seine Einstellungen noch, etwa das Template?", fcCheckHelper2: "Haben die Entitäten, die er auswertet, einen Wert?", fcRecSelfHelper: "Ein Helfer baut sie. Sieh dort nach, ob Einstellungen und Quellen noch passen.", fcCheckOpenHelper: "Helfer öffnen",
});
Object.assign(TEXT.en, {
  fcWayReplace: "Replace with another entity", fcWayReplaceText: "Every place then points to the new one. Leaves the cleanup for a moment.", fcWayOff: "Switch off", fcWayOffText: "It is disabled; after {days} days you can remove it.",
  fcWayMany: "Replace several entities", fcWayManyText: "The assistant for a swapped device. Leaves the cleanup for a moment.", fcWayHide: "Hide from dashboards", fcWayHideText: "The entity keeps running, the finding stays.",
  fcVerbPick: "Choose", fcVerbQueue: "Add to plan", fcVerbWizard: "Open assistant", fcVerbApply: "Apply",
  fcChangeHead: "Replace or switch off", fcChangeSub: "If you no longer need it.",
  fcWayOffBare: "It is disabled.", fcWayOffUsed1: "It is disabled; {n} place then lacks its value.", fcWayOffUsed: "It is disabled; {n} places then lack its value.", fcWayOffHelper: "The helper stays; removing it only works with “Delete the helper”.",
  fcCheckBuiltBy: "Built by the helper", fcCheckChanged: "Changed something? Then check again.", fcCheckHelper1: "Are the settings of the helper still right, such as its template?", fcCheckHelper2: "Do the entities it reads have a value?", fcRecSelfHelper: "A helper builds it. See there whether its settings and sources are still right.", fcCheckOpenHelper: "Open the helper",
});
// The wait before a disabled entity may be removed (QUARANTINE_DAYS on the server).
const FC_QUARANTINE_DAYS = 14;

Object.assign(TEXT.de, {
  fcRecUnknown: "Das Gerät liefert andere Werte. Manches hat nur zeitweise einen Wert.", fcUnknownHint: "Eine Regel blendet nur „unbekannt“ aus; „nicht verfügbar“ wird weiter gemeldet.",
  fcRecNoteFollowsNv: "{n} Folgen hängen daran. Ist das so gewollt, stellt eine Objekt-Notiz es samt Folgen still; sonst ersetze oder entferne es.",
  fcRecNoteLongNv: "Seit {span} ohne Wert. Gehört das so, passt eine Objekt-Notiz; sonst ersetze oder entferne es.",
  fcRecNoteNoSinceNv: "Seit wann der Wert fehlt, ist nicht bekannt. Gehört das so, passt eine Objekt-Notiz; sonst ersetze oder entferne es.",
  fcRecFixLongNv: "Seit {span} ohne Wert, länger als Housekeeper abwartet.",
  fcRecNoFixLongLookNv: "Seit {span} ohne Wert, und Housekeeper kann das nicht reparieren. Sollte dort ein Wert stehen, sieh selbst nach.",
  fcRecLaterShortNv: "Erst seit {span} ohne Wert. Früher kommt der Befund nur zurück, wenn mehr daran hängt, nicht allein weil es andauert.",
});
Object.assign(TEXT.en, {
  fcRecUnknown: "The device delivers other values. Some things have a value only at times.", fcUnknownHint: "A rule hides only “unknown”; “not available” is still reported.",
  fcRecNoteFollowsNv: "{n} findings hang on it. If that is meant to be, an object note silences it with everything that follows; otherwise replace or remove it.",
  fcRecNoteLongNv: "No value for {span}. If that is how it should be, an object note fits; otherwise replace or remove it.",
  fcRecNoteNoSinceNv: "It is not known since when the value is missing. If that is how it should be, an object note fits; otherwise replace or remove it.",
  fcRecFixLongNv: "No value for {span}, longer than Housekeeper waits.",
  fcRecNoFixLongLookNv: "No value for {span}, and Housekeeper cannot repair this. If there should be a value, check it yourself.",
  fcRecLaterShortNv: "No value for only {span}. The finding comes back early only if more hangs on it, not just because it goes on.",
});

const FC_CHAIN = 3;
const FC_STALE_DEFAULT_LONG = 840, FC_STALE_LONG = 3, FC_STALE_HOURS = 168;  // the proposed limit: a week; the person can change it in the field
const FC_SETTLE_TRIES = 60, FC_SETTLE_WAIT = 5000;  // follow-ups from which an outage is a large chain, as stage 1 counts it

class FcRecommendMixin {
  // In the mode "Observe" the server runs no plan, so nothing that needs one is recommended.
  fcReadOnly() { return this.data?.meta?.protection === "read_only"; }
  // Under an action that leads to a plan: what the click does, and that nothing may run in the mode that only watches.
  planSub() { return this.fcReadOnly() ? this.t("actPlanSubOff", { mode: this.modeName() }) : this.t("actPlanSub"); }

  // The recommendation where "Fix" would need a plan the mode refuses: the editor for a broken reference or a failing
  // automation, else "Later". Signing in again and starting an app happen in Home Assistant and stay as they are.
  fcRecAllowed(rec, f, key) {
    if (rec.act !== "fix" || !this.fcReadOnly() || ["config_entry.reauth", "app.stopped_in_use", "device.not_seen"].includes(f.rule_id)) return rec; // waiting longer is no plan
    const mode = this.modeName(), obj = this.findObject(key);
    const noEditor = this.fixKey === f.key && this.fixWays && !this.fixWays.some(w => w.way === "open_editor");
    if (this.fixEditable(f) && obj && this.haPath(obj) && !noEditor) return { act: "editor", head: `${this.t("fixWay_open_editor")}.`, body: this.t("fcRecOffEditor", { mode }) };
    return { act: "later", head: this.t("fcRecLater"), body: this.t("fcRecOffLater", { mode }) };
  }

  // A card of stage 1 or 3: a finding with its object. Returns { act, head, body }; `act` names the answer that is recommended.
  fcRecCard(f, key) { return this.fcRecSelf(this.fcRecAllowed(this.fcRecByFacts(f, key), f, key), f, key); }

  // A card of several findings without one to speak about. Silent entities of a device: new is waited out, used ones
  // are looked at; else, while the device delivers, it can wait, and a device that is wholly silent gets the note.
  // Broken references and failing runs of one automation, script or dashboard are repaired in its editor.
  fcRecMany(unit, key, obj) {
    const g = this.fcSilent(unit, key, obj), t = (k, p) => this.t(k, p);
    if (!g) {
      const editable = ["automation", "script", "dashboard"].includes(obj?.object_type) && this.haPath(obj);
      return editable && unit.every(f => this.fixEditable(f)) ? { act: "editor", head: `${t("fixWay_open_editor")}.`, body: t("fcRecManyEditor", { n: this.formatNumber(unit.length) }) } : null;
    }
    // Short is what Housekeeper still watches; a snapshot from before the urgency falls back to the day.
    const medium = (this.outageSteps().find(([id]) => id === "medium") || [0, 24])[1];
    const watched = unit.every(f => f.urgency === undefined ? g.old !== null && g.old < medium : f.watching);
    if (g.old !== null && watched) return { act: "later", head: t("fcRecLater"), body: t("fcRecLaterShort", { span: this.spanText(g.old) }) };
    const used = this.fcUsers(key, g.alive ? g.keys : null).length;
    if (used) return { act: "check", head: t("fcCheckHead"), body: this.tCount("fcRecSilentUsed", used) };
    if (!g.alive && g.old !== null && this.fcCanMark(obj)) return { act: "mark", head: t("fcRecTake"), body: t("fcRecSilentDead") };
    return { act: "later", head: t("fcRecLater"), body: t(g.alive ? "fcRecSilentAlive" : "fcRecNoFixNoSince") };
  }

  // A long outage Housekeeper cannot repair, of something that is in use: it should be running, so look at it. With no
  // use of it the object note stays the answer.
  // An entity without a value: its card sorts the answers by what the person wants.
  fcEntityOutage(f, key) { return ["entity.state_unavailable", "entity.state_unknown"].includes(f.rule_id) && this.findObject(key)?.object_type === "entity"; }

  fcRecSelf(rec, f, key) {
    // An entity without a value that something uses: "Fix" would only be switching it off or removing it, which empties
    // the places that show it. It should be running, so it is looked at first.
    if (rec.act === "fix" && !rec.way && this.fcEntityOutage(f, key) && !f.quiet_outage && !f.switch_off) {
      const used = this.fcUsers(key).length;
      if (used) return { act: "check", head: this.t("fcCheckHead"), body: this.tCount("fcRecSelf", used) };
    }
    const long = rec.act === "mark" || (rec.act === "later" && rec.noFix);
    if (!long || f.quiet_outage || f.switch_off || !OUTAGE_RULES.includes(f.rule_id) || !this.findObject(key) || (this.fcFixable(f, key) && !this.fcEntityOutage(f, key))) return rec;
    const used = this.fcUsers(key).length, follows = this.fcFollowers(f);
    if (used) return { act: "check", head: this.t("fcCheckHead"), body: this.tCount("fcRecSelf", used) };
    // A helper builds it: what is wrong is found in the helper, used or not.
    if (rec.act === "later" && this.fcHelperOf(this.findObject(key))) return { act: "check", head: this.t("fcCheckHead"), body: this.t("fcRecSelfHelper") };
    // Many outages hang on it: calling it intended would silence them all, so it is looked at first.
    return follows >= FC_CHAIN ? { act: "check", head: this.t("fcCheckHead"), body: this.t("fcRecSelfFollows", { n: this.formatNumber(follows) }) } : rec;
  }

  // Why a broken reference is to be fixed: for an automation whose call is gone, what it says depends on whether deleting is advised.
  fcBrokenBody(f) {
    // Judged from the runs of the last days: it can end on its own, so it is not called permanent.
    if (/\.(run_failing|never_ok|goal_missed)$/.test(f.rule_id)) return "fcRecFixRuns";
    if (this.fixDead(f)) return "fcRecFixDead";
    if (this.settingsGone(f)) return "fcRecFixSettings";
    if (this.trackerGone(f)) return this.byHandGone(f) ? "fcRecFixTrackerYaml" : "fcRecFixTracker";
    if (this.choiceGone(f)) return CHOICE_RULES[f.rule_id];
    if (this.cardGone(f)) return "fcRecFixCard";
    if (this.looseGone(f)) return `fcRecFix_${f.rule_id.split(".")[1]}`;
    if (f.rule_id === "device.mqtt_silent") return "fcRecFixMqtt";
    if (f.rule_id !== "automation.missing_service") return "fcRecFixBroken";
    if (f.delete_advised) return "fcRecFixLoneAdvised";
    // Replacing the action is recommended wherever there is one to switch to (see fixWaysFit); the texts below speak for the editor.
    if (f.affected_object && this.fixActionOptions(f.affected_object).length) return "fcRecFixReplace";
    return f.delete_held === "file" ? "fcRecFixLoneFile" : f.lone_call ? "fcRecFixLoneUsed" : "fcRecFixNotLone";
  }

  async fcRecheck(key) {
    if (this.busy) return;
    this.fcRecheckState = null;
    // The object may be gone after the scan (it was deleted): its name and stage are taken first.
    const before = this.data?.findings?.find(x => x.key === key), stage = this.fcWiz?.step;
    const name = before ? this.findObject(this.findingKey(before))?.name || before.object_id : "";
    await this.load(true);
    const still = (this.data?.findings || []).some(x => x.key === key && !x.ignored);
    this.fcRecheckState = still ? { key } : null;
    if (!still && before && this.data && !this.error) {
      this.toast(this.t("fcRecheckDone"));
      this.fcLogAdd({ stage, key, keys: [key], n: 1, action: "fixed", name });
    }
    this.render();
  }

  // A sensor that reports nothing new: a longer limit fits one that reports rarely; far beyond the limit the source is looked at.
  // With the default limit "far beyond" is at least 35 days, so a sensor that reports monthly is not sent to look after a week;
  // a limit the person set themselves is taken as what they expect, and three times it is far beyond.
  fcStaleRec(f, key) {
    const ev = f.evidence?.[0] || {}, idle = ev.idle_hours || 0, limit = ev.limit_hours || 0;
    const own = this.findObject(key)?.stale_override != null;
    return limit && idle >= (own ? FC_STALE_LONG * limit : Math.max(FC_STALE_LONG * limit, FC_STALE_DEFAULT_LONG))
      ? { act: "look", head: this.t("fcRecLook"), body: this.t("fcRecStaleLong", { span: this.spanText(idle) }) }
      : { act: "limit", head: this.t("fcRecLimit"), body: this.t("fcRecStale") };
  }

  // The answer "Change the limit": the hours of this sensor, set in the card; the scan runs at once and the card goes if the finding is gone.
  // For a card with several findings of this kind (``keys``) the one limit is set for every silent sensor of them.
  fcStaleTile(f, rec, open, keys = null) {
    const t = k => this.t(k);
    return `<details class="fcself fcnote fcstale${rec ? " fcselfrec" : ""}" data-fc-self="stale:${this.esc(f.key)}"${open || rec || this.fcSelfOpen === `stale:${f.key}` ? " open" : ""}><summary><span class="fcii fcii-blue"><ha-icon icon="mdi:timer-cog-outline"></ha-icon></span><span>${rec ? `<em class="fctag">${t("fcRecTag")}</em>` : ""}<b>${t("fcStaleHead")}</b><small>${this.esc(rec ? rec.body : t("fcStaleSub"))}</small></span><ha-icon class="fcchev" icon="mdi:chevron-down"></ha-icon></summary><div class="fcselfbody">${this.fcStaleForm(f, keys).replace("</form>", `<button type="submit" class="btn primary"${this.busy ? " disabled" : ""}>${t("staleSet")}</button></form>`)}</div></details>`;
  }

  // The limit suggested for silent sensors, from the card and from several picks alike: a sensor that already came back
  // from a long pause gets a limit from that pause; otherwise a week. ``pause`` is the longest one seen.
  staleSuggestion(findings) {
    const most = field => Math.max(0, ...findings.map(x => x.evidence?.[0]?.[field] || 0));
    const idle = most("idle_hours"), pause = most("longest_pause_hours");
    return { pause, hours: Math.min(8760, pause ? Math.ceil(Math.max(pause * 1.5, idle + 24) / 24) * 24 : Math.max(FC_STALE_HOURS, idle + 24)) };
  }

  // The hours of the limit as a form; ``id`` names it for a button outside it (the foot of a card).
  fcStaleForm(f, keys = null, id = "") {
    const ev = f.evidence?.[0] || {}, t = k => this.t(k);
    const group = (keys || []).map(k => this.data.findings.find(x => x.key === k)).filter(x => x && x.rule_id === "entity.stale");
    const many = group.length > 1, { hours, pause } = this.staleSuggestion([f, ...group]);
    const why = pause ? `<span class="factnote">${this.esc(t("fcStalePause").replace("{span}", this.spanText(pause)))}</span>` : "";
    return `<form class="polform"${id ? ` id="${id}"` : ""} data-fc-stale="${this.esc(f.object_id)}" data-key="${this.esc(f.key)}"${many ? ` data-fc-stale-keys="${this.esc(JSON.stringify(group.map(x => x.key)))}"` : ""}>${why}<span class="unitfield"><input type="number" min="1" max="8760" data-fc-stale-hours value="${hours}" aria-label="${this.esc(t("staleHours"))}"><span>${t("staleHours")}</span></span></form>`;
  }


  async fcStaleSet(entityId, hours) {
    if (this.busy || this._staleBusy || !(hours >= 1 && hours <= 8760)) return;
    const f = this.data?.findings?.find(x => x.rule_id === "entity.stale" && x.object_id === entityId), stage = this.fcWiz?.step;
    const name = f ? this.findObject(this.findingKey(f))?.name || entityId : entityId;
    this._staleBusy = true;
    try { await this.setStaleLimit(entityId, hours); } finally { this._staleBusy = false; }
    const still = (this.data?.findings || []).some(x => x.rule_id === "entity.stale" && x.object_id === entityId && !x.ignored);
    if (!still && f && this.data && !this.error) {
      this.toast(this.t("fcStaleDone"));
      if (this.view !== "fix") this.fcLogAdd({ stage, key: f.key, keys: [f.key], n: 1, action: "limit", name });
      // Saved on the page Fix: back to the list, as after sorting in.
      if (this.view === "fix" && !this.fixMany && !this.selected && this.fixKey === f.key) this.fixOneDone(); else this.render();
    }
  }

  // The card for several findings: one limit for all of its silent sensors, one scan; the card goes when none is left.
  async fcStaleSetMany(keys, hours) {
    const list = keys.map(k => this.data?.findings?.find(x => x.key === k)).filter(Boolean), ids = [...new Set(list.map(x => x.object_id))];
    if (this.busy || this._staleBusy || !ids.length || !(hours >= 1 && hours <= 8760)) return;
    const stage = this.fcWiz?.step, name = this.findObject(this.findingKey(list[0]))?.name || ids[0];
    this._staleBusy = true;
    try {
      // The server takes 200 sensors in one call; more go in turns.
      for (let i = 0; i < ids.length; i += 200) await this._hass.callWS({ type: "ha_housekeeper/set_stale_limit", entity_ids: ids.slice(i, i + 200), hours });
      await this.refreshData();
    } catch (err) { this.toast(this.t("staleFailed", { reason: this.errText(err) }), true); this._staleBusy = false; this.render(); return; }
    this._staleBusy = false;
    const left = (this.data?.findings || []).some(x => x.rule_id === "entity.stale" && ids.includes(x.object_id) && !x.ignored);
    if (!left && this.data && !this.error) {
      this.toast(this.t("fcStaleDone"));
      if (this.view !== "fix") this.fcLogAdd({ stage, key: keys[0], keys, n: keys.length, action: "limit", name });
    }
    this.render();
  }

  // The same limit for several silent sensors at once (the page for a selection); one scan, then back to the list when none is left.
  async fixManyStaleSet(ids, hours) {
    if (this.busy || this._staleBusy || !ids.length || !(hours >= 1 && hours <= 8760)) return;
    this._staleBusy = true;
    try {
      for (let i = 0; i < ids.length; i += 200) await this._hass.callWS({ type: "ha_housekeeper/set_stale_limit", entity_ids: ids.slice(i, i + 200), hours });
      await this.refreshData();
    } catch (err) { this.toast(this.t("staleFailed", { reason: this.errText(err) }), true); this._staleBusy = false; this.render(); return; }
    this._staleBusy = false;
    const left = (this.data?.findings || []).filter(x => x.rule_id === "entity.stale" && ids.includes(x.object_id) && !x.ignored).length;
    if (!left) { this.toast(this.t("fcStaleDone")); this.fixManyDone(); } else this.render();
  }

  // Whether other entities of the device of this entity deliver a value: then the device is not off, only this entity is without one.
  fcDeviceDelivers(obj) {
    if (obj?.object_type !== "entity" || !obj.device_id) return false;
    return (this.data?.objects || []).some(o => o.object_type === "entity" && o.device_id === obj.device_id && o.object_id !== obj.object_id && o.status === "active" && !["unknown", "unavailable"].includes(o.state));
  }

  fcRecByFacts(f, key) {
    const t = (k, p) => this.t(k, p);
    const cause = this.causeList().find(c => c.finding_key === f.key);
    const outage = Boolean(cause) || OUTAGE_RULES.includes(f.rule_id);
    if (f.rule_id === "entity.stale") return this.fcStaleRec(f, key);
    if (f.rule_id === "device.not_seen") return { act: "fix", head: t("fcRecLook"), body: t("fcRecNotSeen") };
    if (!outage) return { act: "fix", head: t("fcRecFix"), body: t(this.fcBrokenBody(f)) };
    // A leftover beside its working twin has two findings; both say the same: merge it.
    const copy = this.fcEntityOutage(f, key) && this.data.findings.some(x => x.rule_id === "entity.possible_duplicate" && x.object_id === f.object_id && !x.ignored) && this.findObject(key).duplicate_of;
    if (copy) return { act: "fix", way: "merge", head: t("fcRecMerge"), body: t("fcRecMergeText", { name: copy }) };
    // The last battery level was low, or the device said "battery low": most likely it is empty, which only a person can change.
    if (f.battery_hint) return { act: "check", head: t("fcCheckHead"), body: f.battery_hint.level == null ? t("fcRecBatteryLow") : t("fcRecBattery", { level: this.formatNumber(f.battery_hint.level) }) };
    // "Fix" is only recommended where Housekeeper has a way to fix it; an outage it cannot repair gets the mark instead.
    const obj = this.findObject(key), fixable = this.fcFixable(f, key) && !this.fcOnlyOff(f, key);
    // Where the only way is the auto-pause, the answer names it instead of a plain "Fix".
    const pauseOnly = fixable && f.rule_id === "config_entry.not_loaded" && obj?.object_type === "config_entry" && !this.fixItems(obj, key).items.some(it => it.plan);
    const fix = body => (pauseOnly ? { act: "fix", way: "pause", head: t("fcRecPause"), body: t("fcRecPauseText") } : { act: "fix", head: t("fcRecFix"), body });
    // A note on an entity whose device delivers other values would hide nothing ("do not delete") or say what is not
    // true of the device ("only at times on"): it is not recommended there.
    const delivers = this.fcDeviceDelivers(obj), markable = this.fcCanMark(obj) && !delivers;
    const instead = body => (markable ? { act: "mark", head: t("fcRecTake"), body } : { act: "later", head: t("fcRecLater"), body, noFix: true });
    // The same as on the page "Fix": a device that has been off for a week with almost nothing on it is most likely off on purpose.
    if (f.quiet_outage && this.fcCanMark(obj)) return { act: "mark", head: t("fcRecTake"), body: t("fcRecQuiet", { span: this.spanText(Math.max(0, (Date.now() - Date.parse(f.first_detected_at)) / 3600000)) }) };
    // A TV, a computer, a washing machine: most likely switched off, which the object note records once and for all.
    if (f.switch_off && !f.watching && this.fcCanMark(obj)) return { act: "mark", head: t("fcRecTake"), body: t("fcRecSwitchOff") };
    // Unknown while the device delivers other values: a rule for exactly that, so a real outage is still reported.
    if (f.rule_id === "entity.state_unknown" && f.value_at_times && obj && this.excTargetOf(obj)) return { act: "unknown", head: t("excUnknownFor"), body: t("fcRecUnknown") };
    // The same as on the page "Fix": an entity without a value is first a matter for the object note; "Fix" shows the other ways.
    const note = ["entity.state_unavailable", "entity.state_unknown"].includes(f.rule_id) && markable;
    const noted = key => ({ act: "mark", head: t("fcRecTake"), body: key });
    // An entity that is only unknown is not "off": the same advice in words about the missing value.
    const nv = key => (f.rule_id === "entity.state_unknown" ? `${key}Nv` : key);
    const followers = this.fcFollowers(f), since = Date.parse(f.first_detected_at);
    if (followers >= 5) return note ? noted(t(nv("fcRecNoteFollows"), { n: this.formatNumber(followers) })) : fixable ? fix(t("fcRecFixFollows", { n: this.formatNumber(followers) })) : instead(t("fcRecNoFixFollows", { n: this.formatNumber(followers) }));
    if (!since) return note ? noted(t(nv("fcRecNoteNoSince"))) : fixable ? fix(t("fcRecFixNoSince")) : instead(t("fcRecNoFixNoSince"));
    const hours = Math.max(0, (Date.now() - since) / 3600000), steps = this.outageSteps();
    // Long is what Housekeeper no longer watches; a snapshot from before the urgency falls back to the day.
    const watched = f.urgency === undefined ? hours < (steps.find(([id]) => id === "medium") || [0, 24])[1] : Boolean(f.watching);
    // Younger than its wait and not watched: this kind of outage is not waited for at all.
    const wait = f.reach === "safety" ? Infinity : (steps.find(([id]) => id === (f.reach === "active" && !f.switch_off ? "low" : "medium")) || [0, 24])[1];
    const long = nv(f.urgency !== undefined && hours < wait ? "fcRecFixNoWait" : "fcRecFixLong");
    if (!watched) return note ? noted(t(nv("fcRecNoteLong"), { span: this.spanText(hours) })) : fixable ? fix(t(long, { span: this.spanText(hours) })) : instead(t(markable ? "fcRecNoFixLong" : nv("fcRecNoFixLongLook"), { span: this.spanText(hours) }));
    if (this.oftenFor?.(f)) return { act: "later", head: t("fcRecLater"), body: t("fcRecLaterOften") };
    return { act: "later", head: t("fcRecLater"), body: t(nv("fcRecLaterShort"), { span: this.spanText(hours) }) };
  }

  // An entity without a value whose only plan is switching it off: that ends the finding but repairs nothing, so it is
  // offered and not recommended. One its integration no longer provides is removed, which is an answer.
  fcOnlyOff(f, key) {
    if (!this.fcEntityOutage(f, key)) return false;
    const plans = this.fixItems(this.findObject(key), key).items.filter(it => it.plan || it.ap);
    return plans.length > 0 && plans.every(it => it.plan?.kind === "disable_entity");
  }

  // Whether Housekeeper has a way of its own for this finding: a plan it runs, or the faults it guides through (a broken
  // reference, a failing automation, an integration or app that is down). A device that is merely offline has none.
  fcFixable(f, key) {
    const obj = this.findObject(key);
    if (!obj) return false;
    if (this.fixEditable(f)) return true;
    if (["config_entry.reauth", "app.stopped_in_use"].includes(f.rule_id)) return true;
    return this.fixItems(obj, key).items.some(it => it.plan || it.ap);
  }

  // One object of stage 4: a duplicate merges, what nothing uses is marked, the rest is looked at first.
  fcRecRound(r) {
    const t = (k, p) => this.t(k, p);
    if (this.fcReadOnly()) return { act: "later", head: t("fcRecLater"), body: t("fcRecOffLater", { mode: this.modeName() }) };
    if (r.kind === "merge") return { act: "merge", head: t("fcRecMerge"), body: t("fcRecMergeText", { name: r.duplicate_of || "?" }) };
    if (r.group === "safe") return { act: "pick", head: t("fcRecPick"), body: t("fcRecPickSafe") };
    const reason = (r.reasons || []).filter(x => x !== "config_rewrite").map(x => t(`reason_${x}`).replace(/[.。]$/, ""))[0];
    return { act: "later", head: t("fcRecLater"), body: reason ? t("fcRecLaterLook", { reason }) : t("fcRecLaterLookNone") };
  }

  fcRecSafe() {
    if (this.fcReadOnly()) return { act: "none", head: this.t("fcRecOffHead"), body: this.t("fcRecOffPickAll", { mode: this.modeName() }) };
    return { act: "pick", head: this.t("fcRecPickAll"), body: this.t("fcRecPickAllText") };
  }

  // The row for fcInfoHtml.
  fcRecRow(rec) { return { id: "rec", rec: true, label: this.t("fcRecLabel"), head: rec.head, text: rec.body, empty: false, tab: "" }; }

  // One way of an object as a row: what it does, and the button that carries its name (it opens the preview of its plan or the page).
  // ``rec`` is the one way the card recommends: its button is filled. In the cleanup (``opts.queue``) the button of a plan marks it for the end of the stage.
  // What a way of the object is called in the cleanup: a title, what happens, and a short verb on the button.
  // ``key``: the object, where known: switching it off then says what it empties, and that a helper's entity is not removed after the wait.
  fcWayWords(it, key = "") {
    const t = (k, p) => this.t(k, p), is = re => re.test(it.attr || "");
    if (is(/^data-act-replace=/)) return { title: t("fcWayReplace"), text: t("fcWayReplaceText"), verb: t("fcVerbPick"), change: true };
    if (is(/^data-act-disable=/) || is(/^data-act-state="[^"]*\|disable"/)) return { title: t("fcWayOff"), text: this.fcWayOffText(key), verb: t("fcVerbQueue"), change: true };
    if (is(/^data-act-remove=/)) return { title: it.label, text: t(it.hint), verb: t("fcVerbQueue"), change: true };
    if (is(/^data-act-replace-many=/)) return { title: t("fcWayMany"), text: t("fcWayManyText"), verb: t("fcVerbWizard") };
    if (is(/^data-act-state="[^"]*\|hide"/)) return { title: t("fcWayHide"), text: t("fcWayHideText"), verb: t("fcVerbQueue") };
    return null;
  }

  // What switching an entity off does: where it is used, those places lose its value; a helper's entity stays until the helper goes.
  fcWayOffText(key) {
    const obj = key ? this.findObject(key) : null, used = obj ? this.fcUsers(key).length : 0, helper = this.fcHelperOf(obj);
    const first = used ? this.tCount("fcWayOffUsed", used) : helper ? this.t("fcWayOffBare") : this.t("fcWayOffText", { days: FC_QUARANTINE_DAYS });
    return helper ? `${first} ${this.t("fcWayOffHelper")}` : first;
  }

  // The helper (config entry) that builds an entity, else null.
  fcHelperOf(obj) {
    return obj?.object_type === "entity" && obj.config_entry_id && this.helperDomain(obj.platform) ? this.findObject(`config_entry:${obj.config_entry_id}`) || null : null;
  }

  // Hiding and switching off are plans as well: in the cleanup they are marked like the others.
  fcWayPlan(it) {
    if (it.plan) return it.plan;
    const state = /^data-act-state="([^"|]*)\|(disable|hide)"/.exec(it.attr || "");
    return state ? { kind: "set_entity_state", object_id: state[1], target: state[2] } : null;
  }

  // A row of the cleanup with a title: icon, title over its sentence, and the button with a verb.
  fcTitledRow(icon, title, text, attr, verb, cls = "btn", extra = "") {
    return `<div class="fcway"><span class="fcii fcii-mute"><ha-icon icon="${this.esc(icon)}"></ha-icon></span><span class="fctxt"><strong>${title}</strong><small>${text}</small>${extra}</span><button type="button" class="${cls}" ${attr} aria-label="${this.esc(`${title}: ${verb}`)}">${verb}</button></div>`;
  }

  fcWayList(it, key, words) {
    const plan = this.fcWayPlan(it);
    const attr = plan ? `data-fc-plan="${this.esc(JSON.stringify(plan))}" data-key="${this.esc(key)}" data-label="${this.esc(words.title)}"${this.planBusy ? " disabled" : ""}` : it.attr;
    return this.fcTitledRow(it.icon, this.esc(words.title), this.esc(words.text), attr, words.verb, "btn", plan && this.fcReadOnly() ? `<span class="fcoff">${this.t("fcOffRow")}</span>` : "");
  }

  fcWayRow(it, key, rec = false, opts = {}) {
    const cls = rec ? "btn primary" : "btn";
    const button = it.plan
      ? `<button type="button" class="${cls}" data-fc-plan="${this.esc(JSON.stringify(it.plan))}" data-key="${this.esc(key)}" data-label="${this.esc(it.label)}"${this.planBusy ? " disabled" : ""}>${opts.queue ? this.t("fcQueueBtn", { label: it.label }) : it.label}</button>`
      : `<button type="button" class="${cls}" ${it.attr}${it.ap && (opts.queue || opts.gate) && this.fcReadOnly() ? " disabled" : ""}>${it.label}</button>`;
    const row = this.fcMarkOff(this.fixRow(it.icon, this.t(it.hint), button, rec, opts.badge ?? rec), Boolean(it.plan || (it.ap && (opts.queue || opts.gate))));
    return opts.queue && !it.plan && !it.ap ? this.fcAddLine(row, "fcleaves", "fcLeaves") : row;
  }

  // One line under the sentence of a way.
  fcAddLine(html, cls, key) { return html.replace("</span></span>", `</span><span class="${cls}">${this.t(key)}</span></span>`); }

  // Says on the way itself that it leads out of the cleanup (a band leads back) or opens Home Assistant in a new tab.
  fcMarkLeaves(html, way, finding = null) {
    // A broken reference has the row "Check" under its answers: after the editor, that is where the person goes on.
    if (way.way === "open_editor" && finding?.topic === "broken_references") return this.fcAddLine(html, "fcleaves", "fcNewTabHintCheck");
    if (["open_editor", "open_integration", "open_device", "open_person", "reauth", "start_app", "install_card", "add_resource", "choose_engine", "enable_engine", "return_engine", "add_option"].includes(way.way)) return this.fcAddLine(html, "fcleaves", "fcNewTabHint");
    const out = ["replace_entity", "exchange", "object_actions", "cleanup_round"].includes(way.way) || (way.way === "replace_target" && !way.target_kind);
    return out ? this.fcAddLine(html, "fcleaves", "fcLeaves") : html;
  }

  // Adds "cannot run right now" under the sentence of a way that ends in a plan, in the mode that runs none.
  fcMarkOff(html, needsPlan) {
    return needsPlan && this.fcReadOnly() ? this.fcAddLine(html, "fcoff", "fcOffRow") : html;
  }

  // The ways of "Fix" for one object as entries of the card: what Housekeeper can do for it, and the ways of the finding itself
  // (replace the target, remove the reference, catch the error), as on the page Fix. ``wantRec`` names the one that is recommended.
  fcWayEntries(f, key, obj, wantRec) {
    const items = this.fixItems(obj, key).items;
    const finding = this.findingKey(f) === key || this.ownerKey(f) === key ? f : null;
    const list = finding && this.fixKey === f.key && this.fixWays ? this.fixWays.filter(w => !FIX_OBJECT_WAYS.includes(w.way) && w.way !== "mark") : [];
    // The same rule as on the page Fix: a possible duplicate with a working twin recommends replacing it; else the recommended way of the finding, else the first plan.
    const twin = finding?.rule_id === "entity.possible_duplicate" || wantRec === "merge" ? items.find(it => it.plan?.kind === "replace_references") : null;
    const editor = wantRec === "editor", pause = wantRec === "pause" ? items.find(it => it.ap) || null : null;
    // A way that only says something (wait, restart) has no button and is never the recommended answer.
    const recWay = editor ? list.find(w => w.way === "open_editor") : wantRec && !twin && !pause ? list.find(w => w.recommended && w.kind !== "info") : null;
    const recItem = pause || (wantRec && !editor ? twin || (recWay ? null : items.find(it => it.plan && it.finding) || items.find(it => it.plan)) || null : null);
    const entries = [
      ...items.map(it => { const words = this.fcWayWords(it, key), row = this.fcWayRow(it, key, it === recItem, { queue: true, badge: false }); return { id: "way", rec: it === recItem, html: row, list: words ? this.fcWayList(it, key, words) : row, change: Boolean(words?.change), replace: /^data-act-replace=/.test(it.attr || "") ? it.attr : "" }; }),
      ...list.map(w => ({ id: "way", way: w.way, rec: w === recWay, html: this.fcMarkLeaves(this.fcMarkOff(this.fixWayCard({ ...w, recommended: w === recWay }, finding, true, { queue: true, badge: false }), FC_PLAN_WAYS.includes(w.way)), w, finding) })),
    ];
    return { entries, finding, list };
  }

  // What the person can do for an outage Housekeeper cannot repair: the three questions, the pages to open, the look by
  // Housekeeper. The cards of the cleanup and the page Fix show it beside their list.
  fcCheckBody(finding, ways, obj, group = null) {
    const t = k => this.t(k), seen = this.fcCheck?.key === finding.key ? this.fcCheck.result : null;
    const verdict = !seen ? "" : seen.result === "fixed" ? this.notice("info", t("fixLooksFixed")) : seen.result === "open" ? this.notice("warn", this.t("fixLiveOpen", { detail: seen.detail || "" })) : seen.result === "error" ? this.notice("warn", t("fixLiveError")) : this.notice("info", t("fixLiveUnknown"));
    const page = ways.find(w => w.way === "open_integration" && w.path);
    const restart = ways.some(w => w.way === "restart_or_update") ? `<p class="fcfacts">${t("fixWayHint_restart_or_update")}</p>` : "";
    const own = obj && (obj.object_type === "device" || (obj.object_type === "entity" && obj.device_id)) ? this.haPath(obj) : "";
    const device = own ? `<button type="button" class="link" data-ha-path="${this.esc(own)}"><ha-icon icon="mdi:open-in-new"></ha-icon>${t("fcCheckOpenDevice")}</button>` : "";
    const open = page && !this.fcHelperOf(obj) ? `<button type="button" class="link" data-ha-path="${this.esc(page.path)}"><ha-icon icon="mdi:open-in-new"></ha-icon>${t("fcCheckOpen")}</button>` : "";
    // An entity a helper builds: most often its template or source is wrong, which is changed in the helper.
    const helper = this.fcHelperOf(obj), helperPath = helper ? `${this.haPath(helper)}#config_entry=${encodeURIComponent(helper.object_id)}` : "";
    const builtBy = helper ? `<div class="fccheckby"><div><small>${t("fcCheckBuiltBy")}</small><b>${this.esc(helper.name || helper.object_id)}</b></div><button type="button" class="btn" data-ha-path="${this.esc(helperPath)}"><ha-icon icon="mdi:open-in-new"></ha-icon>${t("fcCheckOpenHelper")}</button></div>` : "";
    const asks = helper ? ["fcCheckHelper1", "fcCheckHelper2"] : [group?.alive ? "fcCheckPart1" : "fcCheck1", group?.alive ? "fcCheckPart2" : "fcCheck2", page ? "fcCheck3" : "fcCheck3Power"];
    // A group has no button to look again: there the next scan is named instead.
    const again = group ? "" : `<button type="button" class="btn" data-fc-looknow="${this.esc(finding.key)}"><ha-icon icon="mdi:refresh"></ha-icon>${t("fcCheckAgain")}</button>`;
    return `<div class="fccheckbox">${builtBy}<ol class="fcchecklist">${asks.map(k => `<li>${t(k)}</li>`).join("")}</ol></div>${helper ? "" : restart}<div role="status">${verdict}</div><div class="fcplanbtns">${device}${open}${again}</div><p class="fcfacts">${helper || page || device ? `${t("fcCheckNewTab")} ` : ""}${t(group ? "fcCheckThen" : "fcCheckChanged")}</p>`;
  }

  async fcLookNow(key) {
    let result;
    try { result = await this._hass.callWS({ type: "ha_housekeeper/fix_check", finding_key: key }); } catch (_) { result = { result: "error", detail: "" }; }
    this.fcCheck = { key, result };
    this.fcSelfOpen = key;
    this.render();
  }

  // A way that Housekeeper can run on its own is judged in the card: the preview, one click to run it, the check afterwards.
  // ``queued``: the ids of the cleanup's marked actions this plan carries out (the plan of a stage), else null.
  async fcPlanStart(key, req, queued = null) {
    if (this.planBusy) return;
    this.fcQueueRun = queued;
    this.planBusy = true; this.fcPlanError = ""; this.render();
    try {
      const plan = await this._hass.callWS({ type: "ha_housekeeper/plan_create", actions: Array.isArray(req) ? req : [req] });
      this.openNewPlan(plan, "card"); this.planChanges = null; this.cleanupError = "";
      this.fcPlanKey = key; this.fcPlanReq = req; this.fcPlanId = plan.plan_id; this.fcPlanFound = this.fcPlanFindings(key);
      if (this.view === "fix") this.fixGo(2);
    } catch (err) { this.fcPlanError = this.errText(err); }
    this.planBusy = false; this.render();
  }

  // The same question as on the plan page: what runs, the warning for a large removal, and a red button for what cannot come back.
  fcPlanRun() {
    if (!this.plan || this.cleanupBusy || this.modeBlocked(this.plan).length) return;
    const run = this.runActions(this.plan), risky = run.some(a => REMOVAL_KINDS.includes(a.kind) || PURGE_KINDS.includes(a.kind) || DELETE_KINDS.includes(a.kind));
    // The steps that need a look are run as acknowledged: the question says how many they are and how many cannot be undone.
    const review = run.filter(a => a.verdict === "review").length, irreversible = run.filter(a => (a.reasons || []).includes("irreversible")).length;
    const care = [review ? `${this.t("verdict_review")}: ${review}` : "", irreversible ? `${this.t("verdictIrreversible")}: ${irreversible}` : ""].filter(Boolean).join(" · ");
    this.confirmAsk(`${this.confirmSummary(this.plan, run.length)}${care ? ` ${care}.` : ""}`, async () => {
      await this.confirmAndRun();
      if (this.cleanupError) this.fcPlanError = this.cleanupError;
      this.render();
    }, { title: this.t("confirmRunTitle"), yes: this.t("runNow"), danger: risky, warn: this.largeRemovalWarning(this.plan) });
  }

  async fcPlanDrop() {
    const open = this.plan && this.isOpenPreview(this.plan), ran = !open && this.fcQueueRun, key = this.fcPlanKey, found = this.fcPlanFound;
    this.fcPlanFound = null; this.fcPlanKey = ""; this.fcPlanReq = null; this.fcPlanError = ""; this.fcQueueRun = null; this.fcPlanId = "";
    if (ran) this.fcQueueDone(this.fcQueueRan(ran, this.plan?.actions || []));
    // A plan run straight from a card or from the page Fix of the tour is an answer too: it is recorded as carried out.
    else if (!open && key) this.fcLogRanPlan(found || [], this.plan?.actions || []);
    // Only a plan that carried out a step has something to check; a cancelled or undone one goes back to the answers.
    const did = !open && (this.plan?.actions || []).some(a => a.result?.state === "done");
    if (this.view === "fix") { if (did) { this.fixGo(3); this.startFixWatch(); } else this.fixGo(1); }
    if (open) await this.discardPlan(); else { this.plan = null; this.render(); }
  }

  // The findings a plan of a card or of the page Fix answers, taken when it starts: by the time it has run they may be gone,
  // and the picks of the page may be pruned. ``key`` is a finding, an object (the page Fix plans for its object) or "many".
  fcPlanFindings(key) {
    const keys = key === "many" ? [...this.findSel] : this.findingByKey(key) ? [key]
      : this.view === "fix" && this.fixKey ? [this.fixKey] : (this.fcCardCtx?.keys || []);
    const known = keys.filter(k => this.findingByKey(k));
    if (!known.length) return null;
    const items = known.map(k => {
      const f = this.findingByKey(k), owner = this.findingKey(f);
      return { key: k, objects: [f.object_id, owner.slice(owner.indexOf(":") + 1)], name: this.findObject(owner)?.name || k };
    });
    return { items, many: key === "many" };
  }

  fcLogRanPlan(found, actions) {
    const stage = this.fcWiz?.step;
    if (!(this.fcWizOn() || this.fixFc) || !(stage >= 1 && stage <= 5) || !actions.some(a => a.result?.state === "done")) return;
    // A card's plan that ran in full answers all its findings. Of several picks, and of a plan that ran only in part,
    // only the findings whose object a step was carried out on: the others stay as cards.
    const { items = [], many } = found || {}, done = new Set(actions.filter(a => a.result?.state === "done").map(a => a.object_id));
    const ran = !many && actions.every(a => done.has(a.object_id)) ? items : items.filter(i => i.objects.some(id => done.has(id)));
    if (!ran.length) return;
    this.fcLogAdd({ stage, key: ran[0].key, keys: ran.map(i => i.key), n: ran.length, action: "ran", name: ran[0].name });
  }

  // The card shows only its own plan. Closed on the plan page, or another plan opened, it lets go: the marks are back,
  // less those the plan carried out meanwhile.
  fcPlanOwn() {
    const id = this.fcPlanId, ran = this.fcQueueRun;
    if (!this.fcPlanKey || !id || this.plan?.plan_id === id) return;
    this.fcPlanKey = ""; this.fcPlanReq = null; this.fcPlanError = ""; this.fcQueueRun = null; this.fcPlanId = "";
    if (ran) this.fcPlanSettle(id, ran);
  }

  async fcPlanSettle(id, ran, tries = 0) {
    try {
      const plan = await this._hass.callWS({ type: "ha_housekeeper/plan_detail", plan_id: id });
      // Still running: what it carried out is only known afterwards.
      if (tries < FC_SETTLE_TRIES && (["backup", "running"].includes(plan?.status) || (plan?.status === "executed" && !plan.verification))) { setTimeout(() => this.fcPlanSettle(id, ran, tries + 1), FC_SETTLE_WAIT); return; }
      const done = this.fcQueueRan(ran, plan?.actions || []);
      if (done.length) { this.fcQueueDone(done); this.render(); }
    } catch (_) { /* the plan is gone: nothing ran, the marks stay */ }
  }

  // The plan of the card: the preview with its one button, then the progress, then the result with the way back.
  fcPlanBlock() {
    this.fcPlanOwn();
    const plan = this.plan, key = this.fcPlanKey;
    // The error of the marked actions shows on their own card; said here as well, it would stand twice.
    if (!key && this.fcWizOn() && this.fcQueued([1, 2, 3].includes(this.fcWiz?.step) ? this.fcWiz.step : 0).length) return "";
    if (!key) return this.fcPlanError ? `<section class="panel fcplan"><div class="pad"><div class="error">${this.esc(this.fcPlanError)}</div></div></section>` : "";
    if (!plan) return "";
    const several = new Set((plan.actions || []).map(a => a.object_id)).size;
    const obj = this.findObject(key), name = this.esc(this.fcQueueRun ? this.t("fcQueueRunHead") : obj?.name || (several > 1 ? this.tCount("ogSites", several) : plan.actions?.[0]?.name) || key);
    const status = plan.status || "dry_run", acts = plan.actions;
    const run = acts.filter(a => a.executable), t = (k, p) => this.t(k, p);
    const reasons = a => (a.reasons || []).map(r => t(`reason_${r}`)).join(" ");
    // A step that needs a look or cannot be undone says so on its row, as on the plan page.
    const verdict = a => a.verdict === "review" ? `<span class="pill warn">${t((a.reasons || []).includes("irreversible") ? "verdictIrreversible" : "verdict_review")}</span>` : a.verdict === "blocked" && a.executable === false && !(a.reasons || []).every(r => NOTHING_REASONS.includes(r)) ? `<span class="pill red">${t("verdict_blocked")}</span>` : "";
    // After a run that stopped part-way every row says how it ended.
    const outcome = a => status === "partial" && a.result ? `<span class="pill ${a.result.state === "done" ? "ok" : "warn"}">${t(`result_${a.result.state === "done" ? DONE_RESULTS[a.kind] || "done" : a.result.state}`)}</span>` : "";
    const rows = acts.map(a => `<li><strong>${this.esc(a.name || a.object_id)}</strong>${verdict(a)}${outcome(a)}<small>${this.esc([a.kind === "replace_references" ? `${a.object_id} → ${a.target || "?"}` : "", reasons(a)].filter(Boolean).join(" · "))}</small></li>`).join("");
    // What each step is about to change (the diff of an automation, the places of a replacement) and the backup, before the one button.
    const diffs = acts.map(a => ({ a, html: this.planSources(a) })).filter(x => x.html);
    const details = diffs.length ? `<details class="rowdetails fcplandetails"><summary>${t("planDetails")}</summary>${diffs.map(x => `<div class="fcplansrc"><strong>${this.esc(x.a.name || x.a.object_id)}</strong>${x.html}</div>`).join("")}</details>` : "";
    const used = acts.reduce((n, a) => n + (a.used_by || []).length, 0);
    const error = this.fcPlanError ? `<div class="error">${this.esc(this.fcPlanError)}</div>` : "";
    const changed = this.planChanges?.length ? `<p class="fcfacts">${t("planChangedTitle")}</p>` : "";
    const blocked = this.modeBlocked(plan);
    let head, body, btns;
    const drop = (label = "confirmCancel") => `<button type="button" class="btn" data-fc-plan-drop>${t(label)}</button>`;
    if (status === "dry_run") {
      head = t("fcPlanPreviewHead");
      body = `<ul class="fcplanrows">${rows}</ul>${details}${used ? `<p class="fcfacts">${this.tCount("planUses", used)}</p>` : ""}${this.planBackupCard(plan, { withControl: false })}<p class="fcfacts">${t(run.length ? "fcPlanNothingYet" : "nothingExecutable")}</p>${changed}${blocked.length ? this.modeHint(blocked) : ""}`;
      btns = `${run.length ? `<button type="button" class="btn primary" data-fc-plan-run${this.cleanupBusy || blocked.length ? " disabled" : ""}>${t("fcPlanRun")}</button>` : ""}${drop()}`;
    } else if (status === "backup" || status === "running" || (status === "executed" && !plan.verification)) {
      head = t("fcPlanRunning");
      body = `${this.planProgressBar()}<p class="fcfacts">${t(status === "backup" ? "backupRunning" : "fcPlanRunningText")}</p>`;
      btns = "";
    } else {
      const done = acts.some(a => a.result?.state === "done"), undone = !done && acts.some(a => a.result?.state === "undone");
      // Undo is offered only where something can be undone: not for a reload, a deleted statistic or a purge (as on the plan page).
      const canUndo = acts.some(a => this.undoWorks(a) && a.kind !== "reload_integration");
      const ok = done && (!plan.verification || plan.verification.ok);
      head = t(undone ? "fcPlanUndone" : ok ? (status === "partial" ? "fcPlanPartial" : "fcPlanDone") : done ? "fcPlanCheckFailed" : "fcPlanAborted");
      const stop = acts.map(a => a.result?.state === "not_run" ? t(`abort_${a.result.reason}`) : a.result?.stopped ? t(`abort_${a.result.stopped}`) : "").filter(Boolean)[0];
      const checks = plan.verification ? `<div class="checkrow">${plan.verification.checks.map(c => `<span class="pill ${c.ok ? "ok" : "red"}">${c.ok ? "✓" : "✗"} ${this.esc(t(`check_${c.check}`))}</span>`).join("")}</div>` : "";
      body = `<ul class="fcplanrows">${rows}</ul>${checks}${stop ? `<p class="fcfacts">${this.esc(stop)}</p>` : ""}${this.undoMessage && undone ? `<p class="fcfacts">${this.esc(this.undoMessage)}</p>` : ""}`;
      btns = `${canUndo ? `<button type="button" class="btn" data-fc-plan-undo><ha-icon icon="mdi:undo-variant"></ha-icon>${t("fcUndo")}</button>` : ""}<button type="button" class="btn primary" data-fc-plan-drop>${t("fcPlanOk")}</button>`;
    }
    return `<section class="panel fcplan"><div class="pad"><small class="fceyebrow">${name}</small><h3>${head}</h3>${error}${body}<div class="fcplanbtns">${btns}</div></div></section>`;
  }

  bindFcPlan(root) {
    root.querySelectorAll("[data-fc-plan]").forEach(el => el.onclick = () => this.fcPlanClick(el));
    // onclick, not addEventListener: this is bound from two places on the same page and must run once.
    root.querySelectorAll("[data-fc-plan-run]").forEach(el => el.onclick = () => this.fcPlanRun());
    root.querySelectorAll("[data-fc-plan-drop]").forEach(el => el.onclick = () => this.fcPlanDrop());
    // The same question as on the plan page: undoing runs only after a yes.
    root.querySelectorAll("[data-fc-plan-undo]").forEach(el => el.onclick = () => this.confirmAsk(this.t(this.statsStayOnUndo(this.plan) ? "undoAllKeepsStats" : "undoAskAllHint"), () => this.undoPlan(), { title: this.t("undoAskAll"), yes: this.t("undoYes"), danger: true }));
  }
}
