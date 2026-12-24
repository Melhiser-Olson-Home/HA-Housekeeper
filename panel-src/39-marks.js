// Marks: what to expect of an entity or device (offline on purpose, seasonal, a spare, keep, replaced); mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  confirmMarksRemove: "{count} Objekt-Notizen werden entfernt. Befunde, die sie ausblenden, erscheinen wieder.", confirmDecisionsRemove: "{count} Entscheidungen werden aufgehoben. Die Befunde sind danach wieder offen.",
    markTitle: "Objekt-Notiz", markHint: "Halte fest, warum das Objekt so ist, wie es ist, zum Beispiel absichtlich offline. Housekeeper meldet es dann nicht mehr als „nicht verfügbar“, eine kaputte Referenz bleibt sichtbar. Nur in Housekeeper, Home Assistant bleibt unverändert.",
  markHintUnknown: "Halte fest, warum das Objekt so ist, wie es ist, zum Beispiel ohne Wert, solange es nichts misst. Housekeeper meldet es dann nicht mehr als „unbekannt“ oder „nicht verfügbar“, eine kaputte Referenz bleibt sichtbar. Nur in Housekeeper, Home Assistant bleibt unverändert.", markForEntity: "Für die Entität", markForDevice: "Am Gerät „{name}“", markNone: "Keine Objekt-Notiz.", markSet: "Objekt-Notiz setzen", markChange: "Ändern", markClear: "Objekt-Notiz entfernen", markKind: "Art der Objekt-Notiz", markReason: "Begründung (optional)", markReview: "Erinnern in", markNever: "Nie", marksSetN: "Objekt-Notiz setzen ({n})", marksSetTitle: "Objekt-Notiz für {n} Entitäten", markShowHidden: "Die ausgeblendeten Befunde zeigen", markColKind: "Art", markColReason: "Begründung", markColReview: "Prüfen am", marksSet: "Objekt-Notiz setzen …", marksReviewN: "Prüfdatum ändern ({n})", marksKindN: "Art ändern ({n})", marksRemoveN: "Objekt-Notiz entfernen ({n})", marksReviewTitle: "Neues Prüfdatum für {n} Objekt-Notizen", marksKindTitle: "Neue Art für {n} Objekt-Notizen", markTarget: "Ersetzt durch (Objekt-ID)", markDue: "Prüfdatum erreicht: die Befunde sind wieder sichtbar.", markReviewOn: "erinnern {date}", markFailed: "Die Objekt-Notiz konnte nicht gespeichert werden: {reason}",
  "device.not_seen": "Lange nicht gesehen", not_seen: "Nicht gesehen", plain_device_not_seen_is: "Ein Gerät mit der Notiz „Nur zeitweise an“ war länger nicht da, als seine Notiz abwartet.", plain_device_not_seen_may: "Vielleicht ist es defekt oder weggeräumt. Gehört es noch dazu, warte weiter.", markLinked: "Gleiche Hardware, auch notieren", markRemoveLinked: "{n} weitere Einträge derselben Hardware tragen die gleiche Notiz.", markRemoveLinked1: "Ein weiterer Eintrag derselben Hardware trägt die gleiche Notiz.", markRemoveAll: "Alle {n} entfernen", markRemoveThis: "Nur diese", markWaitMore: "Weiter warten", fixWay_wait_more: "Weiter warten", fixWayHint_wait_more: "Das Gerät gibt es noch: Das Warten beginnt neu, die Notiz bleibt.", fixWay_mark_clear: "Objekt-Notiz entfernen", fixWayHint_mark_clear: "Das Gerät soll nicht mehr als „nur zeitweise an“ gelten; Ausfälle werden wieder gemeldet.", fcRecNotSeen: "Länger nicht da, als die Notiz abwartet. Gibt es das Gerät noch, warte weiter; sonst entferne die Notiz.", mark_expected_offline_device: "Nur zeitweise an", markKindSub_expected_offline_device: "Meist aus und läuft nur ab und zu; das ist normal.", markEntryToo: "Auch an der Integration „{name}“ notieren: Sie startet gerade nicht, das deckt die Notiz am Gerät allein nicht ab.", mark_expected_offline: "Soll offline sein", mark_seasonal: "Saisonal", mark_spare: "Reservegerät", markBulkTitle: "Objekt-Notiz setzen · {n} Objekte", markKindSub_expected_offline: "Das Objekt ist oft oder lange aus, und das ist normal.", markKindSub_seasonal: "Nur in einer Jahreszeit oder zu festen Zeiten in Betrieb.", markKindSub_spare: "Liegt bereit, wird nicht ständig gebraucht.", markKindSub_keep: "Blendet nichts aus, schützt nur vor dem Aufräumen.", markKindSub_replaced: "Ein neues Objekt übernimmt; dann folgt das Ziel.", mark_keep: "Nicht löschen", mark_replaced: "Wird ersetzt",
  markWindowKind: "Wann gilt die Objekt-Notiz", markWindowAlways: "Immer", markWindowTime: "Zu festen Zeiten", markWindowSun: "Bei Dunkelheit (Sonnenstand)", markFrom: "Von", markTo: "Bis", markGrace: "Anlaufzeit nach dem Ende", markGraceMin: "{n} Min.", markWindowTimeLine: "{from}–{to} Uhr", markWindowSunLine: "bei Dunkelheit", markGraceLine: "danach {n} Min. Anlaufzeit", markWindowSame: "Von und Bis dürfen nicht gleich sein.",
  markNoSun: "In Home Assistant gibt es keine Entität sun.sun: ohne sie gilt „Bei Dunkelheit“ nie, der Befund bleibt sichtbar.",
  markOutside: "Objekt-Notiz gilt gerade nicht: wird überwacht", markWindowHint: "Außerhalb des Zeitfensters meldet Housekeeper den Befund wieder, und ein Ausfall zählt erst ab dem Ende des Fensters plus Anlaufzeit.", reason_marked_keep: "Trägt eine Objekt-Notiz, die das Aufräumen ausschließt, oder das Label housekeeper_keep.",
  markAutoClear: "Automatisch aufheben, sobald sich das Objekt wieder meldet", markSwitchOffHint: "Dieses Gerät wird regelmäßig ein- und ausgeschaltet. Die Objekt-Notiz bleibt deshalb auch dann, wenn es sich meldet. Setze den Haken, wenn du bei diesem Gerät wieder Ausfälle sehen willst, sobald es einmal lief.", markGraceBack: "Wartezeit", markAutoClearHint: "Die Objekt-Notiz verschwindet von selbst, wenn das Objekt nach einem Ausfall wieder meldet und die Wartezeit lang durchgehend in Ordnung bleibt. Eine Objekt-Notiz, die vorab bei einem laufenden Objekt gesetzt wird, bleibt bis zum ersten Ausfall.", markAutoClearLine: "wird bei Rückmeldung aufgehoben",
});
Object.assign(TEXT.en, {
  confirmMarksRemove: "{count} object notes will be removed. Findings they hide appear again.", confirmDecisionsRemove: "{count} decisions will be removed. The findings are open again afterwards.",
    markTitle: "Object note", markHint: "Note why the object is the way it is, for example offline on purpose. Housekeeper then stops reporting it as “not available”; a broken reference stays visible. Only in Housekeeper, Home Assistant stays unchanged.",
  markHintUnknown: "Note why the object is the way it is, for example without a value while it measures nothing. Housekeeper then stops reporting it as “unknown” or “not available”; a broken reference stays visible. Only in Housekeeper, Home Assistant stays unchanged.", markForEntity: "For the entity", markForDevice: "On the device “{name}”", markNone: "No object note.", markSet: "Set an object note", markChange: "Change", markClear: "Remove object note", markKind: "Kind of object note", markReason: "Reason (optional)", markReview: "Remind in", markNever: "Never", marksSetN: "Set an object note ({n})", marksSetTitle: "Object note for {n} entities", markShowHidden: "Show the hidden findings", markColKind: "Kind", markColReason: "Reason", markColReview: "Review on", marksSet: "Set an object note …", marksReviewN: "Change review date ({n})", marksKindN: "Change kind ({n})", marksRemoveN: "Remove object note ({n})", marksReviewTitle: "New review date for {n} object notes", marksKindTitle: "New kind for {n} object notes", markTarget: "Replaced by (object ID)", markDue: "Review date reached: the findings are visible again.", markReviewOn: "remind {date}", markFailed: "The object note could not be saved: {reason}",
  "device.not_seen": "Not seen for long", not_seen: "Not seen", plain_device_not_seen_is: "A device with the note “Only on at times” has not been there for longer than its note waits.", plain_device_not_seen_may: "It may be broken or put away. If it still belongs here, keep waiting.", markLinked: "Same hardware, note as well", markRemoveLinked: "{n} more entries of the same hardware carry the same note.", markRemoveLinked1: "One more entry of the same hardware carries the same note.", markRemoveAll: "Remove all {n}", markRemoveThis: "Only this one", markWaitMore: "Keep waiting", fixWay_wait_more: "Keep waiting", fixWayHint_wait_more: "The device still exists: the wait starts again, the note stays.", fixWay_mark_clear: "Remove object note", fixWayHint_mark_clear: "The device no longer counts as “only on at times”; outages are reported again.", fcRecNotSeen: "Not there for longer than the note waits. If the device still exists, keep waiting; otherwise remove the note.", mark_expected_offline_device: "Only on at times", markKindSub_expected_offline_device: "Mostly off and only runs now and then; that is normal.", markEntryToo: "Note it on the integration “{name}” as well: it does not start right now, which a note on the device alone does not cover.", mark_expected_offline: "Should be offline", mark_seasonal: "Seasonal", mark_spare: "Spare device", markBulkTitle: "Set an object note · {n} objects", markKindSub_expected_offline: "The object is often or long off, and that is normal.", markKindSub_seasonal: "Only runs in a season or at fixed times.", markKindSub_spare: "Stands by, not needed all the time.", markKindSub_keep: "Hides nothing, only protects from the cleanup.", markKindSub_replaced: "A new object takes over; the target follows.", mark_keep: "Do not delete", mark_replaced: "Being replaced",
  markWindowKind: "When the object note applies", markWindowAlways: "Always", markWindowTime: "At fixed times", markWindowSun: "In the dark (position of the sun)", markFrom: "From", markTo: "To", markGrace: "Grace period after the end", markGraceMin: "{n} min", markWindowTimeLine: "{from}–{to}", markWindowSunLine: "in the dark", markGraceLine: "then {n} min grace", markWindowSame: "From and to must not be the same.",
  markNoSun: "Home Assistant has no entity sun.sun: without it “In the dark” never applies and the finding stays visible.",
  markOutside: "Object note does not apply right now: watched", markWindowHint: "Outside the window Housekeeper reports the finding again, and an outage counts only from the end of the window plus the grace period.", reason_marked_keep: "Carries an object note that rules out cleanup, or the label housekeeper_keep.",
  markAutoClear: "Remove automatically once the object reports again", markSwitchOffHint: "This device is switched on and off regularly. The object note therefore stays when it reports again. Tick the box if you want to see outages of this device again once it has run.", markGraceBack: "Wait", markAutoClearHint: "The object note disappears by itself when the object reports again after an outage and stays fine for the whole wait. An object note set in advance on an object that works stays until its first outage.", markAutoClearLine: "ends when it reports again",
});

class MarksMixin {
  // "21:00–06:00 Uhr, then 30 min grace" or "in the dark, …" for a mark with a window.
  windowLine(mark) {
    const w = mark.window;
    if (!w) return "";
    const what = w.mode === "sun" ? this.t("markWindowSunLine") : this.t("markWindowTimeLine", { from: w.from, to: w.to });
    return mark.grace ? `${what}, ${this.t("markGraceLine", { n: mark.grace })}` : what;
  }

  // On a device "should be offline" reads "only on at times"; an integration, an app or an entity keeps the general words.
  // ``type`` is given where a form knows it; for a stored note the device that carries it is looked up.
  markName(mark, type) {
    const onDevice = type ? type === "device" : (this.data?.objects || []).some(o => o.object_type === "device" && o.mark && o.mark.at === mark.at);
    return this.t(mark.kind === "expected_offline" && onDevice ? "mark_expected_offline_device" : `mark_${mark.kind}`);
  }

  markLine(mark) {
    const until = mark.until ? ` · ${this.t("markReviewOn", { date: this.formatDay(mark.until) })}` : "";
    const window = mark.window ? ` · ${this.windowLine(mark)}` : "";
    const auto = mark.auto_clear ? ` · ${this.t("markAutoClearLine")}` : "";
    return `${this.markName(mark)}${window}${auto}${until}${mark.reason ? ` · ${mark.reason}` : ""}${mark.target ? ` → ${mark.target}` : ""}${mark.via === "mcp" ? ` · ${this.t("viaMcp")}` : ""}`;
  }

  // The fields "when does the note apply" and "end by itself", shared by the form of one object and the one of a selection;
  // p is the prefix of their data attributes ("mark" or "bulk"), f holds wmode, from, to, grace and autoClear.
  markWhen(f, p) {
    const field = (label, body) => `<label class="mfield"><span>${this.t(label)}</span>${body}</label>`;
    const modes = ["", "time", "sun"].map(m => `<label class="chip${(f.wmode || "") === m ? " active" : ""}"><input type="radio" class="sr-only" name="${p}-wmode" value="${m}" data-${p}-wmode ${(f.wmode || "") === m ? "checked" : ""}>${this.t(m === "time" ? "markWindowTime" : m === "sun" ? "markWindowSun" : "markWindowAlways")}</label>`).join("");
    const graces = [0, 15, 30, 60, 120].map(n => `<option value="${n}" ${Number(f.grace ?? 30) === n ? "selected" : ""}>${this.t("markGraceMin", { n })}</option>`).join("");
    const keep = f.kind === "keep", windowed = !keep && f.wmode, auto = !keep && f.autoClear;
    const noSun = f.wmode === "sun" && this._hass?.states && !this._hass.states["sun.sun"];
    const window = (keep ? "" : `<div class="mfield wide"><span>${this.t("markWindowKind")}</span><div class="chips bare" role="radiogroup">${modes}</div></div>`)
      + (windowed && f.wmode === "time" ? field("markFrom", `<input type="time" data-${p}-from value="${this.esc(f.from || "21:00")}">`) + field("markTo", `<input type="time" data-${p}-to value="${this.esc(f.to || "06:00")}">`) : "")
      + (windowed ? field("markGrace", `<select data-${p}-grace>${graces}</select>`) : "");
    const autoBox = keep || f.wmode ? "" : `<div class="mrow"><label class="nw"><input type="checkbox" data-${p}-auto ${f.autoClear ? "checked" : ""}> ${this.t("markAutoClear")}</label></div>`;
    const graceBack = auto ? `<div class="mrow">${field("markGraceBack", `<select data-${p}-grace>${graces}</select>`)}</div>` : "";
    const stays = !f.autoClear && !keep && !f.wmode;
    const why = stays && f.switchOff ? "markSwitchOffHint" : stays && f.key && this.markLasting(f.kind, f.key) ? "markStaysHint" : "";
    const hints = `${why ? `<small class="factnote">${this.t(why)}</small>` : ""}${auto ? `<small class="factnote">${this.t("markAutoClearHint")}</small>` : ""}${windowed ? `<small class="factnote">${this.t("markWindowHint")}</small>` : ""}${noSun ? this.notice("err", this.t("markNoSun")) : ""}`;
    return { window, autoBox, graceBack, hints, windowed, auto };
  }

  // The kinds of a mark as tiles with what each one does; one radio per kind carries the attribute that the handlers look for.
  markKindTiles(kinds, current, attr, name, type = "", lead = "", label = this.t("markKind")) {
    const icons = { expected_offline: "mdi:power-plug-off-outline", seasonal: "mdi:snowflake", spare: "mdi:package-variant-closed", keep: "mdi:shield-check-outline", replaced: "mdi:swap-horizontal" };
    const sub = k => this.t(k === "expected_offline" && type === "device" ? "markKindSub_expected_offline_device" : `markKindSub_${k}`);
    // What a kind does is also its tooltip: the card of the tour has no room for it under the name.
    const tile = k => `<label class="statusopt green${current === k ? " on" : ""}" title="${this.esc(sub(k))}"><input type="radio" name="${name}" value="${k}" ${attr} ${current === k ? "checked" : ""}><i class="stico"><ha-icon icon="${icons[k]}"></ha-icon></i><span><b>${this.markName({ kind: k }, type || "other")}</b><small>${sub(k)}</small></span></label>`;
    return `<div class="mfield"><span>${this.esc(label)}</span><div class="statusopts markkinds" role="radiogroup" aria-label="${this.esc(label)}">${lead}${kinds.map(tile).join("")}</div></div>`;
  }

  // The same kinds as one row of chips, what the picked one does below it: the details beside the list of the page Fix have no room for tiles.
  markKindChips(kinds, current, attr, name, type = "", label = this.t("markKind")) {
    const icons = { expected_offline: "mdi:power-plug-off-outline", seasonal: "mdi:snowflake", spare: "mdi:package-variant-closed", keep: "mdi:shield-check-outline", replaced: "mdi:swap-horizontal" };
    const sub = k => this.t(k === "expected_offline" && type === "device" ? "markKindSub_expected_offline_device" : `markKindSub_${k}`);
    const chip = k => `<label class="chip${current === k ? " active" : ""}" title="${this.esc(sub(k))}"><input type="radio" class="sr-only" name="${name}" value="${k}" ${attr} ${current === k ? "checked" : ""}><ha-icon icon="${icons[k]}"></ha-icon>${this.markName({ kind: k }, type || "other")}</label>`;
    return `<div class="mfield markkindchips"><span>${this.esc(label)}</span><div class="chips bare" role="radiogroup" aria-label="${this.esc(label)}">${kinds.map(chip).join("")}</div>${kinds.includes(current) ? `<small class="factnote">${sub(current)}</small>` : ""}</div>`;
  }

  // What the folded settings of the pane hold now, as one line on their summary.
  markMoreLine(f, key) {
    const when = f.kind === "keep" ? "" : f.wmode === "time" ? this.t("markWindowTimeLine", { from: f.from || "21:00", to: f.to || "06:00" }) : f.wmode === "sun" ? this.t("markWindowSunLine") : this.t("markMoreAlways");
    const days = `${this.t("markReview")}: ${Number(f.days) ? this.t("decideDays", { n: Number(f.days) }) : this.t("markNever")}`;
    const unseen = this.markLasting(f.kind, key) && !f.wmode ? (Number(f.unseen) ? this.t("markUnseenShort", { days: this.t("decideDays", { n: Number(f.unseen) }) }) : this.t("markUnseenShortNever")) : "";
    const back = f.kind === "keep" || f.wmode ? "" : f.autoClear ? this.t("markAutoClearLine") : this.t("markStaysLine");
    return [when, days, unseen, back].filter(Boolean).join(" · ");
  }

  // After how long without the device Housekeeper asks about it: only where it watches for that (see markLasting).
  markUnseenRow(f, key) {
    if (!this.markLasting(f.kind, key) || f.wmode) return "";
    const choices = [...new Set([30, 90, 180, 365, Number(f.unseen)])].filter(Boolean).sort((a, b) => a - b);
    const options = [...choices, 0].map(n => `<option value="${n}" ${Number(f.unseen) === n ? "selected" : ""}>${n ? this.t("decideDays", { n }) : this.t("markUnseenNever")}</option>`).join("");
    return `<div class="mrow"><label class="mfield"><span>${this.t("markUnseenAsk")}</span><select data-mark-unseen>${options}</select></label></div>`;
  }

  // The form to set or change a mark: labelled fields in two rows (what and why, then when it applies and when to review).
  // ``opts.pane``: the form stands beside the list of the page Fix (see markPaneForm).
  markFormHtml(f, key, lead = "", opts = {}) {
    const type = key.split(":")[0], home = f.at || key, dev = this.markDeviceOf(home);
    // The kinds the object takes, and a kind it carries already or was opened with; for an entity the kinds of what is off stand at its device.
    const allowed = this.markKindsOf(home);
    if (!f.at && f.kind && !allowed.includes(f.kind)) allowed.push(f.kind);
    const devName = dev ? this.findObject(dev)?.name || dev.slice(7) : "";
    const tiles = opts.pane ? (kinds, cur, attr, name, t, ld, label) => this.markKindChips(kinds, cur, attr, name, t, label) : this.markKindTiles.bind(this);
    const kindTiles = dev
      ? `${tiles(allowed, f.at ? "" : f.kind, "data-mark-kind", "mark-kind", home.split(":")[0], lead, this.t("markForEntity"))}${tiles(MARK_DEVICE_KINDS, f.at ? f.kind : "", `data-mark-devkind="${this.esc(dev)}"`, "mark-devkind", "device", "", this.t("markForDevice", { name: devName }))}`
      : tiles(allowed, f.kind, "data-mark-kind", "mark-kind", type, lead, this.t("markKind"));
    const days = [0, 30, 90, 180, 365].map(n => `<option value="${n}" ${Number(f.days) === n ? "selected" : ""}>${this.t("markReview")}: ${n ? this.t("decideDays", { n }) : this.t("markNever")}</option>`).join("");
    const when = this.markWhen(f, "mark");
    const details = `<div class="statusrow">${f.kind === "replaced" ? `<input data-mark-target maxlength="255" autocomplete="off" value="${this.esc(f.target)}" aria-label="${this.esc(this.t("markTarget"))}" placeholder="${this.esc(this.t("markTarget"))}">` : ""}<input data-mark-reason maxlength="200" autocomplete="off" value="${this.esc(f.reason)}" aria-label="${this.esc(this.t("markReason"))}" placeholder="${this.esc(this.t("markReason"))}"><select data-mark-days aria-label="${this.esc(this.t("markReview"))}" title="${this.esc(this.t("markReview"))}">${days}</select></div>`;
    this.ensurePolicies();
    const broken = (this.policies?.rules || []).filter(rule => rule.enabled).flatMap(rule => rule.items).filter(i => !i.ignored && `${i.object_type}:${i.object_id}` === key).length;
    const rules = broken ? this.notice("warn", this.t("polNoteHint", { n: this.formatNumber(broken) }), { cls: "decided", extra: `<button type="button" class="btn" data-polex-object="${this.esc(key)}">${this.t("polNoteGo")}</button>` }) : "";
    if (opts.pane) return this.markPaneForm(f, key, kindTiles, when, rules);
    return `<form class="pad markform" data-mark-form="${this.esc(key)}">${rules}${kindTiles}<div class="mrow">${when.window}</div>${details}${when.autoBox}${when.graceBack}${this.markUnseenRow(f, key)}
        ${when.hints}
        ${f.entry && !["keep", "replaced"].includes(f.kind) ? `<div class="mrow"><label><input type="checkbox" data-mark-entry ${f.entry.on ? "checked" : ""}> ${this.esc(this.t("markEntryToo", { name: f.entry.name }))}</label></div>` : ""}
        ${f.linked?.length && !["keep", "replaced"].includes(f.kind) ? `<div class="mfield"><span>${this.t("markLinked")}</span>${f.linked.map(t => `<div class="mrow"><label><input type="checkbox" data-mark-linked="${this.esc(t.id)}" ${t.on ? "checked" : ""}> ${this.esc(t.name)} <small class="muted">${this.esc(t.about)}</small></label></div>`).join("")}</div>` : ""}
        ${this.coverHint(this.data.findings.filter(x => this.findingKey(x) === key), ["user", "label", "rule"])}
        ${this.markEffectLine(f, false, this.markState(f.at || key))}
        ${f.error ? `${this.notice("err", f.error)}` : ""}
        <div class="mbtns"><button type="button" class="btn quiet" data-mark-cancel>${this.t("cancelRun")}</button><button type="submit" class="btn primary">${this.t("saveOptions")}</button></div></form>`;
  }

  // The form beside the list of the page Fix: the kind, the reason in a row of its own, and what rarely changes (when it applies,
  // reminders, what happens when it reports again) folded, its values on the summary line. Open stays open while the form lives.
  markPaneForm(f, key, kindTiles, when, rules) {
    const field = (label, body) => `<label class="mfield"><span>${label}</span>${body}</label>`;
    const target = f.kind === "replaced" ? field(this.esc(this.t("markTarget")), `<input data-mark-target maxlength="255" autocomplete="off" value="${this.esc(f.target)}">`) : "";
    const reason = field(this.esc(this.t("markReason")), `<input data-mark-reason maxlength="200" autocomplete="off" value="${this.esc(f.reason)}" placeholder="${this.esc(this.t("markReasonPh"))}">`);
    const days = [0, 30, 90, 180, 365].map(n => `<option value="${n}" ${Number(f.days) === n ? "selected" : ""}>${n ? this.t("decideDays", { n }) : this.t("markNever")}</option>`).join("");
    const review = field(this.esc(this.t("markReview")), `<select data-mark-days>${days}</select>`);
    const back = when.autoBox ? `<div class="mfield"><span>${this.t("markBackLabel")}</span>${when.autoBox}</div>` : "";
    // The label of the box says when; the hint under it needs only one sentence.
    const hints = when.hints.replace(this.t("markSwitchOffHint"), this.t("markSwitchOffShort")).replace(this.t("markStaysHint"), this.t("markStaysShort"));
    const more = `<details class="markmore" data-mark-more${f.more ? " open" : ""}><summary><b>${this.t("markMore")}</b><span>${this.esc(this.markMoreLine(f, key))}</span></summary><div class="markmorebody">${when.window}${review}${this.markUnseenRow(f, key)}${back}${when.graceBack}${hints}</div></details>`;
    return `<form class="pad markform markpane" data-mark-form="${this.esc(key)}">${rules}${kindTiles}${target}${reason}${more}
        ${f.entry && !["keep", "replaced"].includes(f.kind) ? `<div class="mrow"><label><input type="checkbox" data-mark-entry ${f.entry.on ? "checked" : ""}> ${this.esc(this.t("markEntryToo", { name: f.entry.name }))}</label></div>` : ""}
        ${f.linked?.length && !["keep", "replaced"].includes(f.kind) ? `<div class="mfield"><span>${this.t("markLinked")}</span>${f.linked.map(t => `<div class="mrow"><label><input type="checkbox" data-mark-linked="${this.esc(t.id)}" ${t.on ? "checked" : ""}> ${this.esc(t.name)} <small class="muted">${this.esc(t.about)}</small></label></div>`).join("")}</div>` : ""}
        ${this.coverHint(this.data.findings.filter(x => this.findingKey(x) === key), ["user", "label", "rule"])}
        ${this.markEffectLine(f, false, this.markState(f.at || key))}
        ${f.error ? `${this.notice("err", f.error)}` : ""}
        <div class="mbtns"><button type="button" class="btn quiet" data-mark-cancel>${this.t("cancelRun")}</button><button type="submit" class="btn primary">${this.t("saveOptions")}</button></div></form>`;
  }

  markCard(item) {
    if (!MARK_TYPES.includes(item.object_type)) return "";
    const f = this.markForm, key = this.objectKey(item), mark = item.mark;
    const head = `<div class="panelhead"><div><h2>${this.t("markTitle")}</h2><p>${this.t(this.markState(key) === "unknown" ? "markHintUnknown" : "markHint")}</p></div></div>`;
    if (f && (f.at || f.key) === key) return `<section class="panel">${head}${this.markFormHtml(f, key)}</section>`;
    const body = mark
      ? `<div class="row"><span class="tile ${item.mark_due ? "warn" : "mute"}"><ha-icon icon="mdi:bookmark-outline"></ha-icon></span><span class="row-text"><strong>${this.esc(this.markName(mark))}</strong><small>${this.esc(this.markLine(mark))}${item.mark_due ? ` · ${this.t("markDue")}` : ""}</small></span><button class="btn" data-mark-open="${this.esc(key)}">${this.t("markChange")}</button>${this.rowMenuHtml([["mdi:bookmark-remove-outline", "markClear", `data-mark-clear="${this.esc(key)}"`]])}</div>`
      : `<div class="pad"><p class="factnote">${this.t("markNone")}</p><button class="btn" data-mark-open="${this.esc(key)}"><ha-icon icon="mdi:bookmark-plus-outline"></ha-icon>${this.t("markSet")}</button></div>`;
    return `<section class="panel">${head}${body}</section>`;
  }

  // The same as rows of the tab "Actions": the mark with its buttons, or the form below its title while it is edited.
  markRows(item) {
    if (!MARK_TYPES.includes(item.object_type)) return [];
    const f = this.markForm, key = this.objectKey(item), mark = item.mark;
    if (f && (f.at || f.key) === key) return [this.actRow(this.t("markTitle"), this.t(this.markState(key) === "unknown" ? "markHintUnknown" : "markHint"), ""), `<div class="actblock">${this.markFormHtml(f, key)}</div>`];
    if (!mark) return [...this.oftenRows(item), this.actRow(this.t("markTitle"), `${this.t("markNone")} ${this.t("markHint")}`, `<button class="btn" data-mark-open="${this.esc(key)}"><ha-icon icon="mdi:bookmark-plus-outline"></ha-icon>${this.t("markSet")}</button>`)];
    return [this.actRow(`${this.esc(this.t("markTitle"))}: ${this.esc(this.markName(mark))}`, `${this.esc(this.markLine(mark))}${item.mark_due ? ` · ${this.t("markDue")}` : ""}`, `<button class="btn" data-mark-open="${this.esc(key)}">${this.t("markChange")}</button>${this.rowMenuHtml([["mdi:bookmark-remove-outline", "markClear", `data-mark-clear="${this.esc(key)}"`]])}`)];
  }

  // The form opens where the button is (under the row of the finding); only where no row can hold it, the page of the object does.
  async openMarkHere(key) {
    const obj = this.findObject(key);
    if (!obj) return;
    let typed = "";
    if (this.decide && this.findingKey(this.data.findings.find(x => x.key === this.decide.key) || {}) === key) { typed = this.decide.reason; this.decide = null; }
    this.openMark(key, typed);
    const form = this.shadowRoot?.querySelector?.("[data-mark-form]");
    if (form) { form.scrollIntoView?.({ block: "nearest" }); return; }
    this._pendingTab = "actions"; await this.openObject(obj); this.openMark(key, typed);
  }

  // "Only on at times" on a device is meant to last: no review date, and it does not end when the device is back.
  markLasting(kind, key) { return kind === "expected_offline" && key.startsWith("device:"); }

  // The values of a new note follow its kind until the person sets them; a device people switch off keeps any note.
  markDefaults(f) {
    if (!f.fresh) return;
    const stays = f.switchOff || this.markLasting(f.kind, f.key);
    if (!f.setDays) f.days = stays ? 0 : MARK_DAYS;
    if (!f.setAuto) f.autoClear = !stays && !f.wmode;
  }

  // The kinds of a note an object takes (E4): an entity only "do not delete" and "being replaced", as what is off, seasonal or
  // a spare is said of its device; an integration or an app no protection from the cleanup; a device all of them.
  markKindsOf(key) {
    const type = String(key).split(":")[0];
    return ["config_entry", "app"].includes(type) ? [...MARK_DEVICE_KINDS] : type === "entity" ? ["keep", "replaced"] : [...MARK_DEVICE_KINDS, "keep", "replaced"];
  }

  // The device a note of an entity can go to instead: one that exists and carries no note yet.
  markDeviceOf(key) {
    if (!String(key).startsWith("entity:")) return "";
    const id = this.findObject(key)?.device_id, device = id && this.findObject(`device:${id}`);
    return device && !device.mark ? `device:${id}` : "";
  }

  // The kinds several objects all take (E3); "being replaced" needs a target of its own and is left to one object.
  markKindsHere(targets) {
    const lists = [...new Set(targets.values())].map(k => this.markKindsOf(k).filter(x => x !== "replaced"));
    return lists.length ? lists.reduce((a, b) => a.filter(x => b.includes(x))) : [];
  }

  // What the open findings of an object say: "unknown" when all that a note would quiet is a missing value, else "unavailable".
  markState(key) {
    const quiet = (this.data?.findings || []).filter(f => !f.ignored && this.findingKey(f) === key && this.markQuiet(f));
    return quiet.length && quiet.every(f => f.classification === "unknown") ? "unknown" : "unavailable";
  }

  // Another kind in the form that belongs to another object (an entity or its device): the form moves there and keeps what was typed.
  // at is the object the form stands under; "" when it is the object itself.
  markMove(key, kind, at = "") {
    const old = this.markForm;
    if (!old) return;
    this.openMark(key, old.reason, at, false);
    const f = this.markForm;
    if (!f) return;
    f.keys = old.keys; f.kind = kind; this.markDefaults(f);
    this.render();
  }

  // ``prefer``: a new note for an entity that is out while its device delivers nothing either opens on the device, "Only at
  // times on" chosen, since "do not delete" on the entity would hide nothing; the entity stays one click away.
  // ``quiet``: the form is set up while the page is drawn (the recommended answer of a card of the cleanup), so nothing is drawn or focused.
  openMark(key, typed = "", at = "", prefer = true, quiet = false) {
    if (prefer && !at && String(key).startsWith("entity:")) {
      const entity = this.findObject(key), device = this.markDeviceOf(key);
      const out = (this.data?.findings || []).some(f => !f.ignored && this.findingKey(f) === key && this.markQuiet(f));
      if (entity && !entity.mark && device && out && !this.fcDeviceDelivers(entity)) { at = key; key = device; }
    }
    const item = this.findObject(key), mark = item?.mark;
    // A device people switch off (a TV, a computer) goes on and off all the time: its new note stays when it reports again.
    const switchOff = !mark && (this.data?.findings || []).some(f => f.switch_off && !f.ignored && (this.findingKey(f) === key || this.ownerKey(f) === key));
    this.markForm = { switchOff, key, at, kind: mark?.kind || (key.startsWith("entity:") ? "keep" : "expected_offline"), reason: mark?.reason || "", days: 0, fresh: !mark, target: mark?.target || "", error: "", wmode: mark?.window?.mode || "", from: mark?.window?.from || "21:00", to: mark?.window?.to || "06:00", grace: mark?.grace ?? 30, autoClear: Boolean(mark?.auto_clear), unseen: mark?.unseen_days ?? NOT_SEEN_DAYS };
    this.markDefaults(this.markForm);
    if (!mark && typed) this.markForm.reason = typed;
    this.markForm.entry = mark ? null : this.markEntryOf(item);
    this.markForm.linked = mark ? [] : this.markLinkedOf(item);
    if (quiet) return;
    this.render();
    // On the page Fix the note is the pane of a picked answer: the focus stays on the answers, so the arrows keep picking.
    if (this.view !== "fix") this.shadowRoot?.querySelector?.("[data-mark-kind]")?.focus?.();
  }

  // The integration of a device that does not start while the device is off: a note on the device alone leaves that
  // finding standing. Offered only for an integration that serves this one device.
  markEntryOf(item) {
    if (item?.object_type !== "device") return null;
    const devices = (this.data?.objects || []).filter(o => o.object_type === "device");
    const id = (item.config_entry_ids || []).find(e => (this.data?.findings || []).some(f => f.rule_id === "config_entry.not_loaded" && f.object_id === e && !f.ignored)
      && devices.filter(d => (d.config_entry_ids || []).includes(e)).length === 1);
    const entry = id && this.findObject(`config_entry:${id}`);
    return entry && !entry.mark ? { id, name: entry.name || id, on: true } : null;
  }

  // "Not seen for long": the note is saved as it is, which starts its wait again.
  async waitMark(key) {
    const mark = this.findObject(key)?.mark;
    if (!mark) return;
    const [object_type, ...rest] = key.split(":");
    const msg = { type: "ha_housekeeper/mark_set", object_type, object_id: rest.join(":"), kind: mark.kind, reason: mark.reason || "", restart_wait: true };
    if (mark.until) msg.days = Math.max(1, Math.ceil((Date.parse(mark.until) - Date.now()) / 864e5));
    if (mark.auto_clear) { msg.auto_clear = true; msg.grace_minutes = mark.grace; }
    try { await this._hass.callWS(msg); await this.refreshData(); } catch (err) { this.failed(err); }
    this.render();
  }

  // The other devices of the same hardware (a TV the router, DLNA and Android each bring) without a note yet.
  markLinkedOf(item) {
    if (item?.object_type !== "device") return [];
    return (item.linked || []).map(id => this.findObject(`device:${id}`)).filter(d => d && !d.mark).map(d => ({ id: d.object_id, name: d.name || d.object_id, about: this.linkedAbout(d), on: true }));
  }

  // Which integration brings a device and its network address: what tells two entries of one name apart.
  linkedAbout(device) {
    const entry = this.findObject(`config_entry:${device.config_entry_ids?.[0]}`);
    const mac = (device.connections || []).find(a => a.startsWith("mac:"));
    return [entry?.name || entry?.domain || "", mac ? mac.slice(4).toUpperCase() : ""].filter(Boolean).join(" · ");
  }

  // Removing a note that linked devices carry too asks whether it goes from all of them.
  askMarkClear(key) {
    const item = this.findObject(key), kind = item?.mark?.kind;
    const twins = item?.object_type === "device" ? (item.linked || []).map(id => `device:${id}`).filter(k => this.findObject(k)?.mark?.kind === kind) : [];
    if (!twins.length) return this.confirmAsk(this.t("confirmMarkRemoveOne"), () => this.clearMark(key), { danger: false });
    this.confirmAsk(this.tCount("markRemoveLinked", twins.length), () => this.removeMarks([key, ...twins]), { title: this.t("markClear"), yes: this.t("markRemoveAll", { n: twins.length + 1 }), alt: { label: this.t("markRemoveThis"), run: () => this.clearMark(key) }, danger: false });
  }

  // The backend refreshes its cached snapshot; the panel fetches that copy, so no new scan is needed.
  // Days an object with a hiding mark (offline on purpose, spare) has run without a gap, from MARK_QUIET_DAYS on;
  // null below that, while something of it is off, or when it is not known. A device counts from its entities: the
  // shortest run of the ones not disabled. Seasonal marks stay out: a season is long on purpose.
  markQuietDays(o) {
    if (!["expected_offline", "spare"].includes(o.mark?.kind)) return null;
    const run = since => (since ? Math.floor((Date.now() - Date.parse(since)) / 864e5) : null);
    let days;
    if (o.object_type === "device") {
      const ents = (this.data?.objects || []).filter(e => e.object_type === "entity" && e.device_id === o.object_id && e.status !== "disabled");
      if (!ents.length || ents.some(e => e.status !== "active" || !e.status_since)) return null;
      days = Math.min(...ents.map(e => run(e.status_since)));
    } else days = o.status === "active" ? run(o.status_since) : null;
    return Number.isFinite(days) && days >= MARK_QUIET_DAYS ? days : null;
  }

  async refreshData() {
    const key = this.selected ? this.objectKey(this.selected) : null, seq = (this._refreshSeq = (this._refreshSeq || 0) + 1);
    const data = await this._hass.callWS({ type: "ha_housekeeper/inventory" });
    if (seq !== this._refreshSeq) return;  // a later reload is under way: an older answer must not undo what it shows
    // The effect of each rule ("effect now") comes from the last scan; a loaded list is renewed with it.
    if (this.exc) { try { this.exc = await this._hass.callWS({ type: "ha_housekeeper/exceptions" }); } catch (_) { /* keeps the list on screen */ } }
    if (!Array.isArray(data?.findings)) return; // an answer without a scan keeps what is on screen
    this.data = data;
    this._rev++;
    this.pruneSelections();
    if (key) this.selected = this.findObject(key) || null;
  }

  async commitMark() {
    const f = this.markForm;
    if (!f || f.busy) return;  // a double click sends it once
    const [object_type, ...rest] = f.key.split(":");
    const msg = { type: "ha_housekeeper/mark_set", object_type, object_id: rest.join(":"), kind: f.kind, reason: f.reason.trim() };
    if (Number(f.days)) msg.days = Number(f.days);
    if (this.markLasting(f.kind, f.key) && !f.wmode) msg.unseen_days = Number(f.unseen);
    if (f.kind === "replaced" && f.target.trim()) msg.target = f.target.trim();
    if (f.kind !== "keep" && f.wmode) {
      if (f.wmode === "time" && f.from === f.to) { f.error = this.t("markWindowSame"); this.render(); return; }
      msg.window = f.wmode === "sun" ? { mode: "sun" } : { mode: "time", from: f.from, to: f.to };
      msg.grace_minutes = Number(f.grace);
    }
    if (f.kind !== "keep" && !f.wmode && f.autoClear) {
      msg.auto_clear = true;
      msg.grace_minutes = Number(f.grace);
    }
    f.busy = true;
    try {
      await this._hass.callWS(msg);
      // Every object that got the note, so taking it back in the cleanup clears them all.
      const set = [f.key];
      if (f.entry?.on && !["keep", "replaced"].includes(f.kind)) { await this._hass.callWS({ ...msg, object_type: "config_entry", object_id: f.entry.id }); set.push(`config_entry:${f.entry.id}`); }
      for (const twin of ["keep", "replaced"].includes(f.kind) ? [] : f.linked || []) if (twin.on) { await this._hass.callWS({ ...msg, object_id: twin.id }); set.push(`${msg.object_type}:${twin.id}`); }
      this.markForm = null;
      // On the page Fix opened from a card of the cleanup the note goes into its history as well.
      const ctx = this.fcMarkCtx || (this.view === "fix" && this.fixFc && !this.fixMany && this.fixKey ? { stage: this.fcWiz?.step, keys: [this.fixKey], name: this.findObject(f.key)?.name || f.key } : null);
      this.fcMarkCtx = null;
      // "Do not delete" hides nothing: the card stays, so the note counts no finding as answered.
      if (ctx) this.fcNotify(this.fcLogAdd({ stage: ctx.stage, key: ctx.keys[0], keys: ctx.keys, targets: set, n: f.kind === "keep" ? 0 : ctx.keys.length, action: "mark", name: ctx.name }));
      await this.refreshData();
      this.render();
      return this.fixOneDone();
    } catch (err) { f.busy = false; f.error = this.t("markFailed", { reason: this.errText(err) }); }
    this.render();
  }

  // Takes the picked notes away (asked before by the caller); one run at a time, and a reload that fails is reported.
  async removeMarks(keys) {
    if (this._marksBusy || !keys.length) return;
    this._marksBusy = true;
    try {
      await this.runBulk(keys, async key => {
        const [object_type, ...rest] = key.split(":");
        await this._hass.callWS({ type: "ha_housekeeper/mark_clear", object_type, object_id: rest.join(":") });
        this.markSel?.delete(key);
      });
      try { await this.refreshData(); } catch (err) { this.failed(err); }
    } finally { this._marksBusy = false; }
    this.render();
  }

  // Sends the picked notes again with a new review date or a new kind; everything else of a note stays as it was.
  async commitMarkBulkEdit() {
    const b = this.markBulk, sel = this.markSel;
    if (!b || !sel?.size) return;
    const kinds = this.markKindsFor(new Map([...sel].map(k => [k, k])));
    const kind = b.markKind && kinds.includes(b.markKind) ? b.markKind : kinds[0];
    const failed = await this.runBulk([...sel], async key => {
      const mark = this.findObject(key)?.mark;
      if (!mark) return;
      const [object_type, ...rest] = key.split(":");
      const to = b.kind === "kind" ? kind : mark.kind;
      const msg = { type: "ha_housekeeper/mark_set", object_type, object_id: rest.join(":"), kind: to, reason: mark.reason || "" };
      const days = b.kind === "review" ? Number(b.days) : mark.until ? Math.max(1, Math.ceil((Date.parse(mark.until) - Date.now()) / 864e5)) : 0;
      if (days) msg.days = days;
      if (to === "replaced" && mark.target) msg.target = mark.target;
      if (to !== "keep" && mark.window) { msg.window = mark.window.mode === "sun" ? { mode: "sun" } : { mode: "time", from: mark.window.from, to: mark.window.to }; msg.grace_minutes = Number(mark.grace ?? 30); }
      else if (to !== "keep" && mark.auto_clear) { msg.auto_clear = true; msg.grace_minutes = Number(mark.grace ?? 30); }
      await this._hass.callWS(msg);
    });
    await this.refreshData();
    if (!failed) this.markBulk = null;
    this.render();
  }

  // The findings a note hides: the list of findings, on its hidden ones, searched for the name of the object.
  showHiddenOf(key) {
    const object = this.findObject(key);
    this.noteJump?.("findingsNav");
    this.view = "findingsNav"; this.pages = {}; this.selected = null; this.trail = [];
    this.clearFindingFilters();
    this.findingStatus = "known";
    const st = this.lvState("findings", "impact", "desc");
    st.q = object?.name || object?.object_id || ""; this.persistLv("findings");
    this.render();
  }

  async clearMark(key) {
    const [object_type, ...rest] = key.split(":");
    try {
      await this._hass.callWS({ type: "ha_housekeeper/mark_clear", object_type, object_id: rest.join(":") });
      await this.refreshData();
    } catch (err) { this.failed(err); }
    this.render();
  }

  bindMarks(root) {
    root.querySelectorAll("[data-mark-open]").forEach(el => el.onclick = () => this.openMark(el.dataset.markOpen));
    root.querySelectorAll("[data-mark-hidden]").forEach(el => el.onclick = () => this.showHiddenOf(el.dataset.markHidden));
    root.querySelectorAll("[data-mark-wait]").forEach(el => el.onclick = () => this.waitMark(el.dataset.markWait));
    root.querySelectorAll("[data-mark-clear]").forEach(el => el.onclick = () => this.askMarkClear(el.dataset.markClear));
    root.querySelectorAll("[data-mark-cancel]").forEach(el => el.onclick = () => { this.markForm = null; this.fcMarkCtx = null; this.render(); });
    root.querySelectorAll("[data-mark-form]").forEach(form => {
      form.onsubmit = ev => { ev.preventDefault(); this.commitMark(); };
      form.querySelectorAll("[data-mark-kind]").forEach(el => el.onchange = () => { if (this.markForm.at) { this.markMove(this.markForm.at, el.value); return; } this.markForm.kind = el.value; this.markDefaults(this.markForm); this.render(); });
      form.querySelectorAll("[data-mark-devkind]").forEach(el => el.onchange = () => { const f = this.markForm; if (f.at) { f.kind = el.value; this.markDefaults(f); this.render(); return; } this.markMove(el.dataset.markDevkind, el.value, f.key); });
      form.querySelector("[data-mark-reason]").oninput = ev => { this.markForm.reason = ev.target.value; };
      form.querySelector("[data-mark-days]").onchange = ev => { this.markForm.days = Number(ev.target.value); this.markForm.setDays = true; this.render(); };
      form.querySelectorAll("[data-mark-wmode]").forEach(el => el.onchange = () => { this.markForm.wmode = el.value; if (el.value) this.markForm.autoClear = false; this.render(); });
      [["from", "from"], ["to", "to"]].forEach(([name, field]) => { const el = form.querySelector(`[data-mark-${name}]`); if (el) el.oninput = ev => { this.markForm[field] = ev.target.value; }; });
      form.querySelectorAll("[data-mark-linked]").forEach(el => el.onchange = () => { const twin = this.markForm.linked.find(t => t.id === el.dataset.markLinked); if (twin) twin.on = el.checked; });
      const entryBox = form.querySelector("[data-mark-entry]");
      if (entryBox) entryBox.onchange = ev => { this.markForm.entry.on = ev.target.checked; };
      const auto = form.querySelector("[data-mark-auto]");
      if (auto) auto.onchange = ev => { this.markForm.autoClear = ev.target.checked; this.markForm.setAuto = true; this.render(); };
      const unseen = form.querySelector("[data-mark-unseen]");
      if (unseen) unseen.onchange = ev => { this.markForm.unseen = Number(ev.target.value); };
      const more = form.querySelector("[data-mark-more]");
      // Closed, its summary line shows what was changed inside (the fields change the state without drawing).
      if (more) more.ontoggle = () => { const was = this.markForm.more; this.markForm.more = more.open; if (was && !more.open) this.render(); };
      const grace = form.querySelector("[data-mark-grace]");
      if (grace) grace.onchange = ev => { this.markForm.grace = Number(ev.target.value); };
      const target = form.querySelector("[data-mark-target]");
      if (target) target.oninput = ev => { this.markForm.target = ev.target.value; };
      form.onkeydown = ev => { if (ev.key === "Escape") { ev.preventDefault(); this.markForm = null; this.render(); } };
    });
  }
}
Object.assign(TEXT.de, { markStaysHint: "Die Objekt-Notiz bleibt auch dann, wenn das Gerät sich wieder meldet. Setze den Haken, wenn du wieder Ausfälle sehen willst, sobald es einmal lief.", markStaysMixed: "Bei Geräten bleibt „Nur zeitweise an“ ohne Prüfdatum, auch wenn sie sich wieder melden.", fcMarkQuickStays: "Die Notiz bleibt, bis du sie entfernst. Solange wird das Objekt auch beim Aufräumen nicht entfernt.", fcMarkQuickDevice: "„Nur zeitweise an“ bleibt, bis du die Notiz entfernst, die anderen Arten werden in einem Jahr neu geprüft. Solange wird das Gerät auch beim Aufräumen nicht entfernt." });
Object.assign(TEXT.en, { markStaysHint: "The object note stays when the device reports again. Tick the box if you want to see outages again once it has run.", markStaysMixed: "On devices, “Only on at times” stays without a review date, also when they report again.", fcMarkQuickStays: "The note stays until you remove it. Until then the cleanup does not remove the object either.", fcMarkQuickDevice: "“Only on at times” stays until you remove the note, the other kinds are looked at again in a year. Until then the cleanup does not remove the device either." });
Object.assign(TEXT.de, { markUnseenAsk: "Nachfragen, wenn nicht gesehen seit", markUnseenNever: "nie nachfragen", markUnseenShort: "Nachfragen nach: {days}", markUnseenShortNever: "Nachfragen: nie" });
Object.assign(TEXT.en, { markUnseenAsk: "Ask when not seen for", markUnseenNever: "never ask", markUnseenShort: "Ask after: {days}", markUnseenShortNever: "Ask: never" });
Object.assign(TEXT.de, { markMore: "Weitere Einstellungen", markMoreAlways: "Gilt immer", markStaysLine: "bleibt, wenn es sich meldet", markBackLabel: "Wenn es sich wieder meldet", markSwitchOffShort: "Ohne Haken bleibt sie, weil das Gerät ohnehin oft an- und ausgeht.", markStaysShort: "Ohne Haken bleibt die Notiz, auch wenn das Gerät wieder läuft.", markReasonPh: "z. B. nur an, wenn Gäste übernachten" });
Object.assign(TEXT.en, { markMore: "More settings", markMoreAlways: "Applies always", markStaysLine: "stays when it reports", markBackLabel: "When it reports again", markSwitchOffShort: "Without the tick it stays, as the device goes on and off often anyway.", markStaysShort: "Without the tick the note stays, also when the device runs again.", markReasonPh: "e.g. only on when guests stay over" });
