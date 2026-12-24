// FixMixin: the page "Fix" (Beheben) of one finding: understand, decide, carry out, check. A page of its own without a
// menu entry; "back" returns to the list with its selection and scroll position. It names the ways and opens the
// existing steps (plan with preview, links into Home Assistant, marks, exits); it changes nothing by itself.
// The ways that act on the object itself: they are shown as its plans; every other way has a card of its own.
const FIX_OBJECT_WAYS = ["reload", "exchange", "replace_entity", "object_actions"];
const FIX_SHOWN = 4; // the ways of a finding in view; the rest is in the menu "More ways"
const FIX_WAY_ICONS = { open_device: "mdi:open-in-new", replace_target: ACTION_LOOK.replace.icon, replace_entity: ACTION_LOOK.replace.icon, replace_action: ACTION_LOOK.replace.icon, remove_reference: "mdi:link-variant-minus", open_editor: "mdi:open-in-new", install_card: "mdi:download-outline", add_option: "mdi:playlist-plus", add_resource: "mdi:playlist-plus", choose_engine: "mdi:account-voice", enable_engine: "mdi:toggle-switch-outline", return_engine: "mdi:puzzle-plus-outline", edit_intent: "mdi:file-document-edit-outline", edit_nodered: "mdi:sitemap-outline", restore_include: "mdi:file-restore-outline", remove_include: "mdi:playlist-remove", catch_error: "mdi:shield-check-outline", fix_cause: "mdi:arrow-right", cleanup_round: "mdi:broom", disable_automation: ACTION_LOOK.disableAuto.icon, delete_automation: ACTION_LOOK.deleteAuto.icon, object_actions: "mdi:tools", wait_more: "mdi:clock-plus-outline", mark_clear: "mdi:bookmark-remove-outline", reload: ACTION_LOOK.reload.icon, exchange: ACTION_LOOK.exchange.icon, mark: ACTION_LOOK.mark.icon, open_person: "mdi:open-in-new", person_yaml: "mdi:file-edit-outline" };
const FIX_WATCH_MS = 15 * 60 * 1000, FIX_WATCH_STEP_MS = 30 * 1000;
const FIX_COMMON_WORDS = new Set(["mobile", "app", "phone", "handy", "iphone", "ipad"]);
class FixMixin {
  // "Fix all n": the page of a missing target; its follow-ups are the places that name it. One of them stands for the page:
  // one Housekeeper can rewrite, so the way to replace is offered (a dashboard in a YAML file or a popup is not).
  openFixAll(causeId) {
    const below = (this.data?.findings || []).filter(f => this.causeKeys(causeId).has(f.key));
    const rep = ["automation.", "script."].map(kind => below.find(f => f.rule_id.startsWith(kind))).find(Boolean) || below.find(f => f.evidence?.[0]?.rewritable) || below[0];
    if (rep) this.openFix(rep.key, causeId);
  }

  fixAllFindings() { return this.fixAll ? (this.data?.findings || []).filter(f => this.causeKeys(this.fixAll).has(f.key)) : []; }

  // The forms of the page Fix close when it is left, so none of them turns up under a row elsewhere.
  fixFormsClose() { this.decide = null; this.markForm = null; this.excForm = null; this.bulk = null; this.fixMany = false; }

  // Saved on the page for one finding: back to where it was opened from (the list, the page of an object, the card of the cleanup).
  fixOneDone() {
    if (this.view === "fix" && !this.fixMany && !this.selected) this.viewBack();
  }

  // Opened from a card of the cleanup, the page sorts in like the card: its days, its reasons and its history.
  fixDays(kind) { return this.fixFc ? this.fcStatusDays(kind) : this.defaultDays(kind); }
  fixReason(kind, reason) { return this.fixFc && (!reason || [this.fcReason("keep"), this.fcReason("snooze")].includes(reason)) ? this.fcReason(kind) : reason; }

  // ``back``: the way back to a finding this page showed before (it lays no new way back).
  openFix(key, all = "", { back = false } = {}) {
    // From one finding to another on this page (its cause, say): "back" leads to the one before, with its picks.
    if (!back && this.view === "fix" && !this.fixMany && !this.selected && this.fixKey && key !== this.fixKey) {
      this.viewTrail.push({ view: "fix", fixKey: this.fixKey, fixAll: this.fixAll, fixSel: new Set(this.findSel), scroll: this.rememberScroll() });
    }
    this.noteJump("fix");
    // The page decides on its own selection; the one of the list waits for the way back.
    // The picks of the list wait until the page is left; the picks of one Fix page do not ride along to the next.
    if (this.view !== "fix") { this._findSelBack = this.findSel; this.fixFc = this.fcWizOn() && !this.selected; }
    this.findSel = new Set();
    this.fixAll = all;
    this.view = "fix"; this.fixKey = key; this.fixWays = null; this.fixWaysFailed = false; this.fixFailure = null; this.fixCheckedFrom = null; this.fixLive = null; this.fixWatchUntil = 0; this.stopFixWatch(); this.selected = null; this.pages = {}; this.fixIdNew = null;
    this.fixStep = 1; this.fixMax = 1; this.fixPreselect = Boolean(all); this.fixPick = "";
    this.fcPlanKey = ""; this.fcPlanReq = null; this.fcPlanError = "";
    this.decide = null; this.markForm = null; this.excForm = null; this.bulk = null; this.fixMany = false;  // the entries of the page open their own forms
    this.render();
    // What opened the page is gone with the old one: the focus starts at the heading of the step.
    const head = this.shadowRoot?.querySelector?.(".fixcard h3");
    head?.setAttribute("tabindex", "-1"); head?.focus({ preventScroll: true });
    this.loadFixWays(key);
  }

  // The page shows one step at a time; a step can be reached once it has been before or the one before it is done.
  fixGo(step) {
    this.fixStep = step; this.fixMax = Math.max(this.fixMax || 1, step);
    if (this.view === "fix") this.render();
  }

  // A way Housekeeper runs itself: its plan is judged in the page, in step 3.
  fixPlan(requests) {
    const f = this.data?.findings?.find(x => x.key === this.fixKey);
    return f ? this.fcPlanStart(this.findingKey(f), requests) : null;
  }

  // The ways of a finding show on the page "Fix" and on the card of the cleanup, whose stages 1 and 3 stay on the list.
  fixShown() { return ["fix", "firstcleanup"].includes(this.view) || this.fcWizOn(); }

  async loadFixWays(key) {
    try {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/fix_ways", finding_key: key });
      if (this.fixKey === key) { this.fixWays = this.fixWaysFit(reply?.ways || []); this.fixWaysFailed = false; if (this.view === "fix") await this.fixSortPreselect(); if (this.fixShown()) this.render(); }
    } catch (_) { if (this.fixKey === key) { this.fixWays = []; this.fixWaysFailed = true; if (this.fixShown()) this.render(); } }
    const finding = this.data?.findings?.find(x => x.key === key);
    if (finding?.topic === "failing_automations") await this.loadFixFailure(key);
  }

  // The last failed run of an automation; when the question itself fails, "catch the error" says so and offers it again.
  async loadFixFailure(key) {
    try {
      const info = await this._hass.callWS({ type: "ha_housekeeper/failure_info", finding_key: key });
      if (this.fixKey === key) { this.fixFailure = info || {}; if (this.fixShown()) this.render(); }
    } catch (_) { if (this.fixKey === key) { this.fixFailure = { failed: true }; if (this.fixShown()) this.render(); } }
  }

  // A step on a way is "in work": the finding stays open but is marked, and goes back after a week without a step.
  async fixWork(active) {
    const f = this.data?.findings?.find(x => x.key === this.fixKey);
    if (!f) return;
    try {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/work_set", finding_key: f.key, active });
      f.in_work = reply?.in_work || undefined; f.work_expired = reply?.work_expired || undefined;
      this._rev++;
      if (this.view === "fix") this.render();
    } catch (_) { /* a note of progress is a convenience */ }
  }

  // Step 1: what is wrong, since when, what it affects, how sure Housekeeper is.
  fixUnderstand(f) {
    const cause = f.cause_id ? this.causeById(f.cause_id) : this.causeList().find(c => c.finding_key === f.key);
    const own = cause && cause.finding_key === f.key, since = f.first_detected_at || f.first_seen_at;
    const pattern = (f.confidence_notes || []).find(n => n.code === "pattern");
    const all = this.fixAllFindings(), allCause = this.fixAll ? this.causeById(this.fixAll) : null;
    const kinds = ["automation", "script", "dashboard", "config_entry", "nodered_flow"].map(k => [k, all.filter(x => x.rule_id.startsWith(`${k}.`)).length]).filter(([, n]) => n).map(([k, n]) => this.tCount(`fixAllKind_${k}`, n)).join(", ");
    const [R, A, B, G, M] = ["alert-circle-outline:red", "progress-wrench:amber", "clock-outline:blue", "eye-off-outline:green", "link-variant:blue"];
    const certainty = f.confidence_level ? this.esc(this.certaintyText(f).replace(/^[^.]*\d+\s*%\.\s*/, "")) : "";
    const object = this.findObject(this.findingKey(f)), settings = this.settingsGone(f), gone = settings || this.trackerGone(f);
    const outage = OUTAGE_RULES.includes(f.rule_id) && Boolean(since), lead = !allCause && object;
    const span = since ? this.spanText(Math.max(0, (Date.now() - Date.parse(since)) / 3600000)) : "";
    // The question names the object once, as the link to its page (a placeholder stands for it until the name is set in).
    const question = f.rule_id === "device.down" && object && since ? this.t("fixDownQuestion", { name: "\u0001", span }) : "";
    if (lead) {
      // The object and one line of chips lead; what asks for a step of its own (work in progress, the cause, a pattern) is a chip too,
      // the last failure and its hint one line each below them.
      const work = f.in_work ? this.t("fixWorkSince", { date: this.formatDate(f.in_work.started_at) }) : f.work_expired ? this.t("workExpired", { date: this.formatDate(f.work_expired.started_at) }) : "";
      const extra = [
        cause && !own ? this.fixChip("link-variant", `${this.t("causeLabel")}: ${this.t(`cause_${cause.kind}`, { name: cause.name })}`) : "",
        pattern ? this.fixChip("chart-timeline-variant", this.t("fixPatternAt", { hour: pattern.hour }), "warn") : "",
      ].join("");
      const line = (icon, label, body) => `<p class="fixline"><ha-icon icon="mdi:${icon}"></ha-icon><span><b>${label}:</b> ${body}</span></p>`;
      // Where it stands (work in progress, due again) is a quiet line, not a chip: the chips say what is wrong.
      const lines = [
        work ? line("progress-wrench", this.t("freshInwork"), this.esc(work)).replace('class="fixline"', 'class="fixline status warn"') : "",
        f.resurfaced ? line("restore", this.t("dueLabel"), this.esc(this.dueLine(f))).replace('class="fixline"', 'class="fixline status warn"') : "",
        this.fixFailure?.failure ? line("alert-circle-outline", this.t("fixLastFailure"), this.esc(this.fixFailureText(this.fixFailure.failure))) : "",
        this.fixFailure?.hint ? line("lightbulb-on-outline", this.t("fixFailureHint"), `${this.esc(this.t("fixFailureHintText", { entity: this.fixFailure.hint.entity_id }))} <button type="button" class="link" data-fix-open="${this.esc(this.fixFailure.hint.finding_key)}">${this.t("fixToFinding")}</button>`) : "",
        f.rule_id === "config_entry.missing_attribute" ? line("eye-outline", this.t("fixAttrSeen"), this.fixAttrSeen(f)) : "",
        ...(this.looseGone(f) ? this.looseLines(f, this.looseGone(f), line) : []),
        ...(object.mqtt && ["device.mqtt_silent", "device.down"].includes(f.rule_id) ? this.mqttRows(object).map(([label, value, icon]) => line(icon, label, icon === "broadcast" && f.rule_id === "device.mqtt_silent" ? `${value}<small class="factnote">${this.esc(this.t("plain_device_mqtt_silent_may"))}</small>` : value)) : []),
        ...(this.choiceGone(f) ? this.choiceLines(f, line) : []),
        ...(this.cardGone(f) ? this.cardGoneLines(this.cardGone(f), line) : []),
        gone ? line({ renamed: "rename-outline", missing: "clock-outline" }[gone.gone] || "delete-outline", this.goneLabel(gone), this.esc(this.settingsFate(gone))) : "",
        settings ? line("map-marker-outline", this.t("settingsPlace"), this.esc((this.findTech() ? settings.locations || [settings.location] : this.settingsSpots(f, settings)).join("; "))) : "",
      ].join("");
      return this.fixHead(f, object, this.fixChips(f, object, { since, outage, cause, own, asked: Boolean(question), quiet: true }) + extra, question, lines);
    }
    const rows = [
      allCause ? [this.t("fixWhat"), this.esc(this.t(`cause_${allCause.kind}`, { name: allCause.name })), R] : null,
      allCause ? [this.t("fixAffects"), this.esc(`${this.tCount("fixAllPlaces", all.length)}${kinds ? ` (${kinds})` : ""}`), M] : null,
      allCause ? null : [this.t("fixWhat"), this.esc(this.findingTitle(f)), R],
      f.in_work ? [this.t("freshInwork"), this.esc(this.t("fixWorkSince", { date: this.formatDate(f.in_work.started_at) })), A] : f.work_expired ? [this.t("freshInwork"), this.esc(this.t("workExpired", { date: this.formatDate(f.work_expired.started_at) })), A] : null,
      since ? [this.t("sortSince"), this.esc(outage ? `${this.formatDate(since)} · ${this.t("outageFor", { span })}` : this.formatDate(since)), B] : null,
      f.impact ? [this.t(outage ? "ratingUrgency" : "sortImpact"), `${this.esc(this.impactLine(f))}${outage ? `<small class="factnote">${this.t("sortCertainty")}: ${Math.round((f.confidence || 0) * 100)} %</small>` : ""}`, G] : null,
      cause && !own && !allCause ? [this.t("causeLabel"), this.esc(this.t(`cause_${cause.kind}`, { name: cause.name })), M] : null,
      cause && own && cause.kind === "device_down" ? [this.t("fixAffects"), this.esc(this.causeDeviceLine(cause)), M] : cause && own && cause.total_followers ? [this.t("fixAffects"), this.esc(this.tCount("fixFollowers", cause.total_followers)), M] : null,
      this.fixFailure?.failure ? [this.t("fixLastFailure"), this.esc(this.fixFailureText(this.fixFailure.failure)), A] : null,
      this.fixFailure?.hint ? [this.t("fixFailureHint"), `${this.esc(this.t("fixFailureHintText", { entity: this.fixFailure.hint.entity_id }))} <button type="button" class="btn quiet" data-fix-open="${this.esc(this.fixFailure.hint.finding_key)}">${this.t("fixToFinding")}</button>`, "lightbulb-on-outline:blue"] : null,
      pattern ? [this.t("fixPattern"), this.esc(this.t("fixPatternAt", { hour: pattern.hour })), "chart-timeline-variant:amber"] : null,
      f.rule_id === "config_entry.missing_attribute" ? [this.t("fixAttrSeen"), this.fixAttrSeen(f), "eye-outline:blue"] : null,
      f.confidence_level && !outage ? [this.t("sortCertainty"), `<strong>${Math.round(f.confidence * 100)} %</strong>${certainty ? `<small class="factnote">${certainty}</small>` : ""}`, "shield-check-outline:green"] : null,
    ].filter(Boolean);
    const head = question ? `<p class="fixquestion"><b>${this.esc(question).replace("\u0001", this.esc(object.name || object.object_id))}</b></p>` : "";
    return `${head}<div class="fcinfo hasrec fixinfo" role="group">${rows.map(([label, value, look]) => { const [icon, tone] = look.split(":"); return `<div class="fcirow static"><span class="fcii fcii-${tone}"><ha-icon icon="mdi:${icon}"></ha-icon></span><span>${label}</span><span>${value}</span><i></i></div>`; }).join("")}</div>`;
  }

  // What the entity of a template has shown so far, and the attribute that never came; says when the hint starts to count.
  fixAttrSeen(f) {
    const ev = (f.evidence || [])[0] || {};
    const seen = (ev.seen || []).map(name => `<span class="tag">${this.esc(name)}</span>`).join("");
    const missing = (ev.attributes || []).map(name => `<span class="pill red">${this.esc(name)}</span>`).join("");
    const note = this.t("fixAttrSeenNote", { entity: f.affected_object, since: ev.since ? this.formatDate(ev.since) : "" });
    const wait = f.waiting && ev.counts_from ? ` ${this.t("fixAttrWaiting", { date: this.formatDate(ev.counts_from) })}` : "";
    return `<span class="exptags">${seen}${missing}</span><small class="factnote">${this.esc(note + wait)}</small>`;
  }

  // One chip of the head: an icon and a short text; a longer explanation is its tooltip, which focus and a long press
  // show too, and a screen reader reads with the chip.
  fixChip(icon, text, cls = "", title = "") {
    const tip = title ? ` tabindex="0" data-tip="${this.esc(title)}" data-tip-plain="1"` : "";
    return `<span class="fixchip ${cls}"${tip}><ha-icon icon="mdi:${icon}"></ha-icon>${this.esc(text)}${title ? `<small class="sr-only">. ${this.esc(title)}</small>` : ""}</span>`;
  }

  // The chips of the head: what is wrong (how long idle, how long down), what it affects, impact, how sure.
  // ``asked``: a question above them says how long it is down already, so the first chip does not say it again.
  fixChips(f, object, { since, outage, cause, own, asked = false, quiet = false }) {
    const chip = (...args) => this.fixChip(...args);
    const unneeded = this.findingTopic(f) === "unneeded", span = since ? this.spanText(Math.max(0, (Date.now() - Date.parse(since)) / 3600000)) : "";
    const first = unneeded
      ? chip("clock-outline", f.rule_id === "automation.stale" && object.last_triggered ? this.tCount("fixIdleDays", this.daysSince(object.last_triggered)) : f.rule_id === "automation.never_triggered" ? this.t("fixNeverTriggered") : this.findingTitle(f), "warn")
      : chip("alert-circle-outline", outage && !asked ? `${this.findingTitle(f)} · ${this.t("outageFor", { span })}` : this.findingTitle(f), "bad", outage && f.confidence_level ? this.t("fixSure", { n: Math.round(f.confidence * 100) }) : "");
    const when = !unneeded && !outage && since ? chip("clock-outline", this.t("fixChipSince", { date: this.formatDate(since) })) : "";
    const affects = cause && own && cause.kind === "device_down" ? this.causeDeviceLine(cause) : cause && own && cause.total_followers ? this.tCount("fixFollowers", cause.total_followers) : "";
    // Impact as its level alone, quiet; the facts behind it are the tooltip.
    const impact = f.impact ? chip("eye-off-outline", this.impactLine(f, false) || this.impactLine(f), "hint", this.impactLine(f)) : "";
    // How the certainty comes about is a hint on the chip, not a chip of its own.
    const hint = f.confidence_level && !outage ? this.certaintyText(f).replace(/^[^.]*\d+\s*%\.\s*/, "") : "";
    const sure = f.confidence_level && !outage ? chip("shield-check-outline", this.t("fixSure", { n: Math.round(f.confidence * 100) }), "", hint) : "";
    // A card that calls a missing action: which tab and card, and how many places of the dashboard call it.
    const call = f.rule_id === "dashboard.missing_service" ? f.evidence?.[0] : null;
    const where = call?.place ? chip("view-dashboard-outline", this.placeParts(call.place).join(" · ")) : "";
    const calls = call?.calls > 1 ? chip("link-variant", this.tCount("fixCalls", call.calls)) : "";
    // A finding due again: a chip in amber, the whole line (what was decided, since when, why it is back) as its tooltip.
    const kind = f.due_info?.kind ? this.t(`decideKind_${f.due_info.kind}`) : "";
    const due = f.resurfaced && !quiet ? chip("restore", kind ? this.t("dueChip", { kind }) : this.t("dueLabel"), "due", `${this.t("dueLabel")}: ${this.dueLine(f)}`) : "";
    return [first, when, where, calls, affects ? chip("link-variant", affects) : "", impact, sure, due].join("");
  }

  // The object and the chips below it, instead of a row for each fact: one band at the top of the card.
  // With a question (a device that is down) the name is the link inside the question; a long id (device, entry) is only a hint on the name.
  fixHead(f, object, chips, question = "", lines = "") {
    const plainId = !["config_entry", "device", ...LOOSE_TYPES].includes(object.object_type);
    const name = LOOSE_TYPES.includes(object.object_type) ? this.esc(object.name) : `<button type="button" class="link" data-object="${this.esc(this.findingKey(f))}"${plainId ? "" : ` title="${this.esc(`${object.object_type} · ${object.object_id}`)}"`}>${this.esc(object.name || object.object_id)}</button>`;
    const id = plainId ? `<small>${this.esc(object.object_id)}</small>` : "";
    const top = question ? this.esc(question).replace("\u0001", name) : `${name}${id}`;
    return `<div class="fixhead"><span class="fcii fcii-blue"><ha-icon icon="mdi:puzzle-outline"></ha-icon></span><div><b class="fixheadq">${top}</b><div class="fixchips">${chips}</div>${lines}</div></div>`;
  }

  fixFailureText(failure) {
    return [failure.at ? this.formatDate(failure.at) : "", failure.step ? this.t("fixFailureStep", { step: failure.step }) : "", failure.error || ""].filter(Boolean).join(" · ");
  }

  // The registered actions of the same domain, the ones with the most words of the missing name first. One is called
  // similar only where it stands out: by a word that says something, or as the only one sharing any word. The words
  // every phone has say nothing about whose it is.
  fixActionOptions(missing) {
    const [domain, name] = missing.split("."), words = new Set(name.split("_"));
    const shared = other => other.split("_").filter(word => words.has(word));
    const telling = other => shared(other).filter(word => !FIX_COMMON_WORDS.has(word)).length;
    const sorted = Object.keys(this._hass?.services?.[domain] || {}).filter(other => other !== name)
      .sort((a, b) => telling(b) - telling(a) || shared(b).length - shared(a).length || a.localeCompare(b));
    const [first, second] = sorted;
    const clear = Boolean(first) && (telling(first) > (second ? telling(second) : 0) || (shared(first).length > 0 && !(second && shared(second).length)));
    return sorted.map((other, i) => ({ object_id: `${domain}.${other}`, similar: clear && i === 0, name: clear && i === 0 ? this.t("fixActionSimilar", { name: `${domain}.${other}` }) : `${domain}.${other}` }));
  }

  // An automation or script that is dead because of an outage below it, as the card and the page Fix treat it.
  fixDead(f) { return Boolean(f.cause_id) && FIX_DEAD_RULES.includes(f.rule_id); }

  // A finding whose answer is in the editor or in a way of the object itself, not in an outage of its own.
  fixEditable(f) { return f.classification === "broken_reference" || f.topic === "failing_automations" || this.fixDead(f); }

  // For a dead one the cause comes first, where it has a finding to go to that is not off on purpose, quiet, watched or hidden; else the editor (the same rule as fix_ways.py).
  fixDeadWay(f) {
    const head = (this.data?.findings || []).find(x => x.key === this.causeById(f.cause_id)?.finding_key);
    return head && !["switch_off", "quiet_outage", "long_off", "watching", "ignored"].some(k => head[k]) ? "fix_cause" : "open_editor";
  }

  // What a "replace the target" way can switch to: the registered actions of the domain, or the other objects of the kind.
  fixReplaceOptions(w) {
    return w.target_kind === "action" ? this.fixActionOptions(w.target) : (this.data?.objects || []).filter(o => o.object_type === w.target_kind && o.object_id !== w.target);
  }

  // A way to replace the target where there is nothing to replace it by leads nowhere: it is not recommended, the editor is.
  fixWaysFit(ways) {
    const empty = w => w.way === "replace_target" && w.target_kind && !this.fixReplaceOptions(w).length;
    if (!ways.some(empty)) return ways;
    const list = ways.map(w => (empty(w) ? { ...w, recommended: false } : w));
    return list.some(w => w.recommended) ? list : list.map(w => (w.way === "open_editor" ? { ...w, recommended: true } : w));
  }

  // The choice of a "replace the target" way: the select of what it can switch to, and the button that plans the switch.
  fixReplacePick(w, name) {
    const options = this.fixReplaceOptions(w);
    if (!options.length) return { none: `<small class="factnote">${this.t(w.target_kind === "action" ? "fixActionNone" : "fixReplaceNone")}</small>`, select: "", button: "" };
    // What was picked stays picked when the page draws anew (the quick look, a scan).
    const chosen = this.fixIdNew?.[w.target] || "";
    const select = `<select data-fix-id-new="${this.esc(w.target)}" aria-label="${this.esc(this.t("fixReplaceWith"))}">${w.target_kind === "action" && !options[0].similar ? `<option value="">${this.esc(this.t("rwCallChoose"))}</option>` : ""}${options.map(o => `<option value="${this.esc(o.object_id)}"${o.object_id === chosen ? " selected" : ""}>${this.esc(o.name || o.object_id)}</option>`).join("")}</select>`;
    return { none: "", select, button: `<button type="button" class="btn" data-fix-id-replace="${this.esc(w.target)}" data-fix-id-kind="${this.esc(w.target_kind)}"><ha-icon icon="mdi:swap-horizontal"></ha-icon>${name}</button>` };
  }

  // What starts a way: the button (or the note why there is none), its name and the slug of its texts.
  // ``opts.queue``: the plans of the way are marked for the end of the stage (the cleanup).
  fixWayAction(w, f, opts = {}) {
    const key = this.findingKey(f), object = this.findObject(key);
    let action = "";
    // Replacing a called action is the way "replace the target" with a name and a sentence of its own.
    const gone = w.way === "open_integration" ? this.settingsGone(f) : null;
    const card = this.cardWay(w, f);
    const slug = card ? card.slug : w.way === "replace_target" && w.target_kind === "action" ? "replace_action" : w.way === "replace_target" && this.trackerGone(f) ? "replace_tracker" : gone ? "open_settings" : w.way;
    const hint = card ? card.hint : this.goneNewId(gone) ? this.t("fixWayHint_open_settings_new", { id: this.goneNewId(gone) }) : this.t(`fixWayHint_${slug}`);
    const name = this.t(`fixWay_${slug}`), planName = opts.queue ? this.t("fcQueueBtn", { label: name }) : name;
    if (w.kind === "link") action = `<button type="button" class="btn" data-ha-path="${this.esc(card?.path || w.path)}"><ha-icon icon="mdi:open-in-new"></ha-icon>${card ? card.label : gone ? this.t("settingsOpen") : name}</button>`;
    else if (w.way === "catch_error") {
      const step = this.fixFailure?.failure?.step;
      action = this.fixFailure?.failed ? `<small class="factnote">${this.t("fixCatchLoadFailed")}</small><button type="button" class="btn small" data-fix-failure-retry>${this.t("actRetry")}</button>`
        : !step ? `<small class="factnote">${this.t("fixCatchNoStep")}</small>` : w.enabled
        ? `<button type="button" class="btn" data-fix-catch="${this.esc(step)}"><ha-icon icon="mdi:shield-check-outline"></ha-icon>${name}</button>`
        : `<button type="button" class="btn" data-fix-refactor-on><ha-icon icon="mdi:toggle-switch-outline"></ha-icon>${this.t("fixRefactorOn")}</button>`;
    } else if (w.way === "fix_cause") {
      const cause = f.cause_id ? this.causeById(f.cause_id) : null;
      if (cause?.finding_key) action = `<button type="button" class="btn" data-fix-open="${this.esc(cause.finding_key)}"><ha-icon icon="mdi:arrow-right"></ha-icon>${name}</button>`;
    } else if (w.way === "cleanup_round") action = `<button type="button" class="btn" data-fix-round><ha-icon icon="mdi:broom"></ha-icon>${name}</button>`;
    else if (w.way === "replace_target" && w.target_kind) {
      const pick = this.fixReplacePick(w, name);
      action = pick.select ? `<span class="fixpick">${pick.select}${pick.button}</span>` : pick.none;
    } else if (w.way === "replace_target") action = `<button type="button" class="btn" data-fix-replace="${this.esc(w.target)}" data-fix-new="${this.esc(w.suggestion || "")}"><ha-icon icon="mdi:swap-horizontal"></ha-icon>${name}</button>`;
    else if (w.way === "remove_reference" && this.fixAll) action = w.enabled
      ? `<button type="button" class="btn" data-fix-remove-all="${this.esc(w.target)}"><ha-icon icon="mdi:link-variant-minus"></ha-icon>${this.tCount("fixRemoveAll", this.fixAllFindings().filter(x => x.rule_id.startsWith("automation.")).length)}</button>`
      : `<button type="button" class="btn" data-fix-refactor-on><ha-icon icon="mdi:toggle-switch-outline"></ha-icon>${this.t("fixRefactorOn")}</button>`;
    else if (w.way === "remove_reference") action = w.enabled
      ? `<button type="button" class="btn" data-fix-remove="${this.esc(w.target)}"><ha-icon icon="mdi:link-variant-minus"></ha-icon>${name}</button>`
      : `<button type="button" class="btn" data-fix-refactor-on><ha-icon icon="mdi:toggle-switch-outline"></ha-icon>${this.t("fixRefactorOn")}</button>`;
    else if (w.way === "open_editor" && object && this.haPath(object)) action = `<button type="button" class="btn" data-ha-path="${this.esc(this.haPath(object))}"><ha-icon icon="mdi:open-in-new"></ha-icon>${card ? card.label : name}</button>`;
    else if (w.way === "disable_automation" && object) action = `<button type="button" class="btn" data-fc-plan="${this.esc(JSON.stringify({ kind: "disable_entity", object_id: object.object_id }))}" data-key="${this.esc(key)}" data-label="${this.esc(name)}"${this.planBusy ? " disabled" : ""}><ha-icon icon="mdi:cancel"></ha-icon>${planName}</button>`;
    else if (w.way === "delete_automation" && object) action = `<button type="button" class="btn dangersoft" data-fc-plan="${this.esc(JSON.stringify({ kind: "delete_automation", object_id: object.object_id }))}" data-key="${this.esc(key)}" data-label="${this.esc(name)}"${this.planBusy ? " disabled" : ""}><ha-icon icon="mdi:delete-outline"></ha-icon>${planName}</button>`;
    else if (w.way === "wait_more" && object?.mark) action = `<button type="button" class="btn" data-mark-wait="${this.esc(key)}"><ha-icon icon="${FIX_WAY_ICONS.wait_more}"></ha-icon>${name}</button>`;
    else if (w.way === "mark_clear" && object?.mark) action = `<button type="button" class="btn" data-mark-clear="${this.esc(key)}"><ha-icon icon="${FIX_WAY_ICONS.mark_clear}"></ha-icon>${name}</button>`;
    // On the page Fix the note is the field "objects" of the dialog below the ways, as in the menu of a row.
    else if (w.way === "mark" && object && MARK_TYPES.includes(object.object_type)) action = `<button type="button" class="btn" ${this.view === "fix" && f?.key ? this.dsegAttrs([f.key], "object", "note") : `data-watch-mark="${this.esc(key)}"`}><ha-icon icon="${FSEL_ICONS.mark}"></ha-icon>${name}</button>`;
    else if (w.kind === "panel" && object) action = `<button type="button" class="btn" data-fix-object="${this.esc(key)}"><ha-icon icon="mdi:tools"></ha-icon>${name}</button>`;
    return { action, name, slug, hint };
  }

  // One way as a card: its name, what it does, and the button that starts it; the recommended one is marked.
  // ``opts.queue``: the plans of the way are marked for the end of the stage (the cleanup); ``opts.badge`` false leaves the "recommended" badge out.
  fixWayCard(w, f, list = false, opts = {}) {
    const { action, name, hint } = this.fixWayAction(w, f, opts);
    const badge = opts.badge ?? w.recommended;
    // A way with a button says what it does once, on the button; the explanation stands beside it. One without (wait, restart) keeps its name as the title.
    // In the cleanup every way is one row: icon, what it does, and the button; only the recommended button is filled.
    if (list) {
      if (!action) return `<div class="fcway"><span class="fcii fcii-mute"><ha-icon icon="mdi:information-outline"></ha-icon></span><span class="fctxt"><strong>${this.esc(name)}${badge ? ` <span class="pill ok">${this.t("fixRecommended")}</span>` : ""}</strong><small>${this.esc(hint)}</small></span></div>`;
      const icon = FIX_WAY_ICONS[w.way] || "mdi:wrench-outline";
      return this.fixRow(icon, hint, action.replace('class="btn', w.recommended ? 'class="btn primary' : 'class="btn'), w.recommended, badge);
    }
    const pill = w.recommended ? `<span class="pill ok">${this.t("fixRecommended")}</span> ` : "";
    const text = action ? `${pill}<span class="fixwayhint">${this.esc(hint)}</span>` : `<strong>${this.esc(name)}${pill ? ` ${pill.trim()}` : ""}</strong><small>${this.esc(hint)}</small>`;
    return `<div class="row fixway"><span class="row-text">${text}</span>${action}</div>`;
  }

  // One way as a row of the list: icon, the sentence that says what it does (with the badge when it is the recommended one), the button.
  fixRow(icon, hint, button, recommended, badge = recommended) {
    const id = `fxh${(this._fxh = (this._fxh || 0) + 1)}`; // the button is described by its sentence, for a screen reader
    return `<div class="fcway"><span class="fcii fcii-${recommended ? "blue" : "mute"}"><ha-icon icon="${this.esc(icon)}"></ha-icon></span><span class="fctxt"><span class="fcwayhint" id="${id}">${badge ? `<span class="pill ok">${this.t("fixRecommended")}</span> ` : ""}${this.esc(hint)}</span></span>${button.includes("aria-describedby") ? button : button.replace("<button ", `<button aria-describedby="${id}" `)}</div>`;
  }

  // The reason of the recommendation, as one line under the sentence of the way; a row without a sentence stays as it is.
  fixWhy(html, text) { return text ? this.fixLine(html, "fixwhy", this.t("fixWhy", { text })) : html; }

  // One line under the sentence of a row: the row of a way with a button ends its sentence with two spans, the row of a title with a small text with a small one.
  fixLine(html, cls, text) {
    const span = html.indexOf("</span></span>"), small = html.indexOf("</small></span>");
    if (small >= 0 && (span < 0 || small < span)) return `${html.slice(0, small)}</small><span class="${cls}">${this.esc(text)}</span></span>${html.slice(small + 15)}`;
    return span < 0 ? html : `${html.slice(0, span)}</span><span class="${cls}">${this.esc(text)}</span></span>${html.slice(span + 14)}`;
  }

  // A way that opens Home Assistant says so under its sentence, as in the cleanup.
  fixNewTab(html, w, f) {
    if (!["open_editor", "open_integration", "open_device", "open_person", "reauth", "start_app", "install_card", "add_resource", "choose_engine", "enable_engine", "return_engine", "add_option"].includes(w.way)) return html;
    return this.fixLine(html, "fcleaves", this.t(w.way === "open_editor" && f.topic === "broken_references" ? "fcNewTabHintCheck" : "fcNewTabHint"));
  }

  // The first sentence of a text, for a row that has room for one line; the whole text stands beside it once the row is picked.
  fixShort(text) { return (String(text || "").split(/(?<=[^\s.]{3}[.!?])\s+|(?<=[。！？])/)[0] || "").replace(/[.。]$/, ""); }

  // One way of the finding as an entry of the choice: the row (icon, name, its first sentence), the details beside it
  // (what it does, a select it needs) and the button of the foot that starts it.
  fixWayEntry(w, f) {
    const found = this.fixWayAction(w, f), { name, slug, hint } = found;
    let body = "", action = found.action;
    if (w.way === "replace_target" && w.target_kind) {
      const pick = this.fixReplacePick(w, name);
      body = pick.select ? `<label class="mfield fixpick"><span>${this.t("fixReplaceWith")}</span>${pick.select}</label>` : pick.none;
      action = pick.button;
    } else if (action && !action.startsWith("<button")) { body = action; action = ""; }
    if (slug === "open_settings") body = this.settingsBody(f, this.settingsGone(f));
    if (["restore_include", "remove_include", "edit_intent"].includes(slug)) body = this.looseBody(slug, f, this.looseGone(f));
    if (slug === "edit_nodered") body = this.noderedFixBody(f);
    if (slug === "add_resource") body = this.cardResourceBody(this.cardGone(f));
    if (slug === "person_yaml") body = this.trackerBody(f, this.trackerGone(f));
    // A way that is only advice (wait, restart) is done by the person: its button leads to the check.
    if (!action && w.kind === "info") action = `<button type="button" class="btn" data-fix-self-done><ha-icon icon="mdi:check"></ha-icon>${this.t("fixFootDone")}</button>`;
    const effect = /data-fix-self-done/.test(action) ? "check" : /data-fc-plan|data-fix-id-replace|data-fix-remove|data-fix-catch/.test(action) ? "preview" : /data-ha-path/.test(action) ? "tab" : /data-fix-object|data-fix-replace|data-fix-round|data-fix-open/.test(action) ? "page" : "";
    return { id: `way:${slug}`, way: w.way, rec: Boolean(w.recommended), icon: FIX_WAY_ICONS[w.way] || (w.kind === "info" ? "mdi:information-outline" : "mdi:wrench-outline"), name, hint, body, action, effect, off: FC_PLAN_WAYS.includes(w.way) && this.fcReadOnly(), leaves: ["open_editor", "open_integration", "open_device", "open_person", "reauth", "start_app", "install_card", "add_resource", "choose_engine", "enable_engine", "return_engine", "add_option"].includes(w.way) ? this.t(w.way === "open_editor" && f.topic === "broken_references" ? "fcNewTabHintCheck" : "fcNewTabHint") : "" };
  }

  // A step the object itself offers (a plan with its preview, the auto-pause) as an entry of the choice.
  fixItemEntry(it, key, rec) {
    const action = it.plan
      ? `<button type="button" class="btn" data-fc-plan="${this.esc(JSON.stringify(it.plan))}" data-key="${this.esc(key)}"${this.planBusy ? " disabled" : ""}>${it.label}</button>`
      : `<button type="button" class="btn" ${it.attr}${it.ap && this.fcReadOnly() ? " disabled" : ""}>${it.label}</button>`;
    // Switching off an entity that is used, or that a helper builds, says what that means, as on the card of the cleanup.
    const off = it.plan?.kind === "disable_entity" && key.startsWith("entity:") && (this.fcUsers(key).length || this.fcHelperOf(this.findObject(key)));
    return { id: `obj:${it.attr}`, rec, icon: it.icon, name: it.label, hint: off ? this.fcWayOffText(key) : this.t(it.hint), body: "", action, effect: it.plan ? "preview" : "", off: Boolean(it.plan || it.ap) && this.fcReadOnly() };
  }

  // Step 1, the choice: every answer of both groups as one row of one radio group, the details of the picked one beside them,
  // and the foot with what it does and the button that does it. The ways of the object, the round and the check after a repair
  // by hand go into the menu "More ways" where more than four would stand.
  fixDecide(f) {
    const ways = this.fixWays, key = this.findingKey(f), object = this.findObject(key);
    const shown = ways && this.fixAll ? ways.filter(w => ["replace_target", "remove_reference"].includes(w.way)) : ways;
    const error = this.fcPlanError && !this.fcPlanKey ? `<div class="error">${this.esc(this.fcPlanError)}</div>` : "";
    const sorted0 = ws => [...ws].sort((a, b) => Number(b.recommended) - Number(a.recommended));
    let rec = null, asked = "", recLine = "", note = "", lead = null, whyText = "";
    const entries = [], menu = [];
    // "Sort it out" holds what changes only Housekeeper: later, fine as is, the note, "unknown is normal", false alarm (W5).
    // A finding the person decided keeps the same entries to change it; one hidden by a note, a rule or a label is changed there.
    const sorting = !this.fixAll && (!f.ignored || f.ignored_by === "user"), sortEntries = sorting ? this.fixSortEntries(f, object, shown) : [];
    if (shown === null) note = `<p class="factnote">${this.t("loading")}</p>`;
    else {
      // The round is a tool for many objects: next to an automation's own steps it is an entry of the menu, not a row.
      const roundLink = f.topic === "unneeded" && shown.some(w => ["disable_automation", "delete_automation"].includes(w.way)) && shown.some(w => w.way === "cleanup_round");
      const list = sorted0(shown).filter(w => !(roundLink && w.way === "cleanup_round"));
      const items = object && !this.fixAll ? this.fixItems(object, key).items : [];
      const own = items.filter(it => it.plan && !(list.some(w => w.way === "disable_automation") && it.plan.kind === "disable_entity"));
      // What the cleanup recommends for the same finding is what this page recommends: one rule (fcRecCard), two places.
      rec = object ? this.fcRecCard(f, key) : null; asked = ["mark", "editor", "later", "limit", "check", "unknown", "look"].includes(rec?.act) ? rec.act : "fix";
      // The reason of a plain "fix" is written for broken references and outages; for anything else the page says none.
      const whyOk = !["limit", "check"].includes(asked) && (asked !== "fix" || f.topic === "broken_references" || this.choiceGone(f) || OUTAGE_RULES.includes(f.rule_id));
      const pick = w => (asked === "mark" ? w.way === "mark" : asked === "editor" ? w.way === "open_editor" : asked === "fix" ? Boolean(w.recommended) && rec?.way !== "pause" : false);
      // A possible duplicate with a working twin: replacing it is the answer, ahead of the general round.
      const twinItem = own.find(it => it.plan?.kind === "replace_references");
      const twin = asked === "fix" && twinItem && (f.rule_id === "entity.possible_duplicate" || rec?.way === "merge") ? twinItem : null;
      const objectRec = twin || (rec?.way === "pause" ? items.find(it => it.ap) : null) || (asked === "fix" && list.some(w => FIX_OBJECT_WAYS.includes(w.way) && w.recommended) ? own[0] : null) || null;
      // The auto-pause is a way of its own, as in the cleanup: a source that is down is spared for a while.
      items.filter(it => it.ap).forEach(it => entries.push(this.fixItemEntry(it, key, objectRec?.attr === it.attr)));
      own.forEach(it => entries.push(this.fixItemEntry(it, key, objectRec?.attr === it.attr)));
      // An outage Housekeeper cannot repair (or a silent entity) is looked at by the person: the same questions as in the cleanup, the page of the integration and the look afterwards.
      const fixable = Boolean(object && this.fcFixable(f, key)), lookTile = Boolean(object && !this.fixAll && OUTAGE_RULES.includes(f.rule_id) && (!fixable || this.fcEntityOutage(f, key)));
      for (const w of list) {
        if (FIX_OBJECT_WAYS.includes(w.way) && object) continue;
        if (lookTile && !fixable && FC_CHECK_WAYS.includes(w.way)) continue;
        if (sorting && w.way === "mark") continue;  // the note is an entry of "Sort it out"
        const entry = this.fixWayEntry({ ...w, recommended: pick(w) && !twin }, f);
        // A round that is not the answer is a tool for many objects: an entry of the menu.
        if (w.way === "cleanup_round" && !entry.rec) menu.push({ icon: entry.icon, name: entry.name, hint: entry.hint, attrs: "data-fix-round" });
        else entries.push(entry);
      }
      // A sensor that reports rarely on purpose: a longer limit, the same form as in the cleanup.
      if (f.rule_id === "entity.stale" && object && !this.fixAll && (f.evidence?.[0]?.idle_hours || 0) < 8760) {
        // It changes only Housekeeper and is saved at once: it stands under "Sort it out", with the limit the cleanup suggests.
        entries.push({ id: "stale", own: true, rec: asked === "limit", icon: "mdi:timer-cog-outline", name: this.t("fcStaleHead"), hint: asked === "limit" && rec?.body ? rec.body : this.t("fcStaleSub"),
          body: this.fcStaleForm(f, null, "fixwayform"),
          action: `<button type="submit" form="fixwayform" class="btn"${this.busy ? " disabled" : ""}>${this.t("staleSet")}</button>`, effect: "" });
      }
      if (lookTile) entries.push({ id: "check", rec: asked === "check", icon: "mdi:magnify", name: this.t("fcCheckHead"), hint: asked === "check" && rec?.body ? rec.body : this.t("fcCheckSub"), body: this.fcCheckBody(f, shown, object),
        action: `<button type="button" class="btn" data-fix-self-done><ha-icon icon="mdi:check"></ha-icon>${this.t("fixFootDone")}</button>`, effect: "check" });
      // Unknown while the device delivers other values: the rule for exactly that, as in the cleanup.
      if (!sorting && f.rule_id === "entity.state_unknown" && object && !this.fixAll && this.excTargetOf(object)) entries.push({ id: "unknown", own: true, rec: asked === "unknown", icon: FSEL_ICONS.exc, name: this.t("unknownNormal"), hint: this.t("fcUnknownHint"), body: "", action: `<button type="button" class="btn" ${this.dsegAttrs([f.key], "object", "unknown")}>${this.t("excUnknownFor")}</button>`, effect: "" });
      // The rest of the object's actions has a page of its own: an entry of the menu.
      if (object && !this.looseGone(f) && !this.fixAll && (items.length > items.filter(it => it.plan || it.ap).length || !items.length)) menu.push({ icon: "mdi:tools", name: this.t("fixOpenActions"), hint: this.t("fixMoreActionsHint"), attrs: `data-fix-object="${this.esc(key)}"` });
      // The reason stands with the recommended way; an answer that is no way here (later, look yourself) stands as a line above the choice.
      lead = entries.find(e => e.rec);
      if (lead && whyOk && rec?.body && !["stale", "check"].includes(lead.id)) whyText = rec.body;
      else if (!lead && rec?.body && asked !== "fix" && !this.fixSortRec(asked, sortEntries)) recLine = `<p class="fixwhy fixrecline"><b>${this.esc(this.t("fcRecLabel"))}: ${this.esc(rec.head)}</b> ${this.esc(rec.body)}</p>`;
      // After a reference was repaired by hand, Housekeeper looks again: an entry of the menu, which stays whatever the list does.
      if (!this.fixAll && f.topic === "broken_references" && !this.byHandGone(f)) menu.push({ icon: "mdi:check", name: this.t("fcRecheckBtn"), hint: this.t("fcRecheckAsk"), attrs: "data-fix-self-done" });
      if (roundLink && !this.fixAll) menu.push({ icon: "mdi:broom", name: this.t("fixRoundLink"), hint: this.t("fixRoundMore"), attrs: "data-fix-round" });
      if (!entries.length) note = this.fixWaysFailed ? `<p class="factnote">${this.t("fixWaysFailed")}</p><button type="button" class="btn small" data-fix-ways-retry>${this.t("actRetry")}</button>` : `<p class="factnote">${this.t("fixNoWays")}</p>`;
    }
    // Why Housekeeper leaves a call of a dashboard to the person.
    const byHand = f.rule_id === "dashboard.missing_service" ? f.evidence?.[0]?.by_hand : "";
    if (byHand && shown && !(this.fixAll && f.evidence[0].rewritable)) note += `<p class="factnote">${this.t(`fixByHand_${byHand}`)}</p>`;
    // A way that is only advice (wait, restart, start the app) sets no "in work" mark: the check after it stays reachable all the same.
    if (!this.fixAll && !f.ignored && (f.in_work || (ways || []).some(w => w.kind === "info")) && f.topic !== "broken_references") menu.push({ icon: "mdi:check", name: this.t("fixSelfDone"), hint: this.t("fixCheckHint"), attrs: "data-fix-self-done" });
    // Decided already: say so with the way back; changing the decision is picking another entry.
    const decided = f.ignored && !this.fixAll ? `<div class="fixexits">${this.notice("info", this.t("fixDecided", { what: f.mark ? this.markLine(f.mark) : this.decisionLabel(f) }), { cls: "decided", extra: this.decidedButtons(f).replace(/<button[^>]*data-decide-open[^>]*>.*?<\/button>/, "") })}</div>` : "";
    // A finding due again without the head of its object says what was decided before and since when, above the choice.
    const due = f.resurfaced && !this.fixAll && !object ? this.notice("warn", `${this.t("dueLabel")}: ${this.dueLine(f)}`) : "";
    const sortRec = f.ignored ? "" : this.fixSortRec(asked, sortEntries);
    // The group with the recommendation comes first; without one, sorting it out does.
    return `${error}${decided}${due}${recLine}${this.fixChoice(f, { sort: sorting ? sortEntries : null, sortRec, recBody: f.ignored ? "" : rec?.body || "", ways: entries, menu, note, why: whyText, fixFirst: Boolean(lead && !lead.own) })}`;
  }

  // The entries of "Sort it out": each one says what it does, and its fields open below it when it is picked.
  fixSortEntries(f, object, ways) {
    const tone = k => ({ k, icon: STATUS_TONES[k].icon, tone: STATUS_TONES[k].tone || "", name: this.t(`decideKind_${k}`), sub: this.t(`decideKindHint_${k}`) });
    const note = Boolean(object && MARK_TYPES.includes(object.object_type) && (ways || []).some(w => w.way === "mark"));
    const down = f.rule_id === "device.down";
    const unknown = Boolean(f.rule_id === "entity.state_unknown" && object && this.excTargetOf(object));
    // Due again after "fine as is": keeping it so once more is one click, with the reason it had.
    const keepOn = f.resurfaced && f.due_info?.kind === "keep" ? { k: "keepon", icon: "mdi:check", tone: "green", name: this.t("dueKeepOn"), sub: this.t("dueKeepOnSub") } : null;
    return [
      // As on the card of the cleanup: for a device that is down, "fine as is" is said by the object note, which also covers what follows.
      keepOn, tone("snooze"), down && note ? null : tone("keep"),
      // A device that is down: the row says briefly what the note covers, the details are headed "Object note" and say what it does.
      note ? { k: "note", icon: FSEL_ICONS.mark, tone: "", name: this.t(down ? "fixSortNoteDown" : "fixWay_mark"), sub: down ? this.t("fixKeepMoved", { name: this.t("fcNoteTitle") }) : this.t("fixWayHint_mark"), ...(down ? { short: this.t("fixNoteDownShort"), paneName: this.t("markTitle"), ...this.fixNoteDownHint() } : {}) } : null,
      unknown ? { k: "unknown", icon: FSEL_ICONS.exc, tone: "green", name: this.t("unknownNormal"), sub: this.t("fcUnknownHint") } : null,
      tone("ignore"),
    ].filter(Boolean);
  }

  // What the note of a device that is down does: it hides its outages, unless the kind picked is "do not delete", which hides
  // nothing (its chip says so; the head then says nothing at all rather than the opposite).
  fixNoteDownHint() {
    return this.markForm?.kind === "keep" ? { paneHint: "", noHint: true } : { paneHint: this.t("fixNoteDownPane") };
  }

  // The entry of "Sort it out" that the recommendation of the page names, where there is one.
  fixSortRec(asked, entries) {
    const k = { later: "snooze", mark: "note", unknown: "unknown" }[asked];
    return k && entries.some(e => e.k === k) ? k : "";
  }

  // Which entry is open: the form of this finding, the note of its object, or a rule from its dialog (all of this kind under "fine as is").
  fixSortOn(f) {
    if (this.decide?.key === f.key) return this.decide.kind;
    const m = this.markForm;
    if (m && (m.at || m.key) === this.findingKey(f)) return "note";
    const r = this.excForm;
    if (r?.here && r.from !== "bulk" && (r.keys || []).includes(f.key)) return r.field === "kind" ? "keep" : "unknown";
    return "";
  }

  // The fields of the open entry: the status with its reason and time, the note, or the rule.
  fixSortBody(f, on) {
    if (this.decide?.key === f.key) {
      const all = on === "keep" && this.decisionFields([f.key]).kind ? `<p class="fixsortall"><button type="button" class="link" ${this.dsegAttrs([f.key], "kind")}>${this.t("fixSortAllKind")}</button></p>` : "";
      return this.decideForm(f, { fix: true, extra: all });
    }
    if (on === "note") return this.markFormHtml(this.markForm, this.markForm.key, "", { pane: true });
    return this.fixRuleForm(f);
  }

  // The choice of step 1. ``sort``: the entries of "Sort it out" (null where the finding is changed elsewhere), ``ways``: the
  // entries of "Fix" (one with ``own`` changes only Housekeeper and stands under "Sort it out"), ``menu``: what only the menu "More ways" holds (it acts at once), ``note``: a line under the ways.
  // The picked entry is the open form of "Sort it out", else the way picked last, else the recommended way.
  fixChoice(f, { sort = null, sortRec = "", recBody = "", ways = [], menu = [], note = "", why = "", fixFirst = false }) {
    const on = this.fixSortOn(f), sorts = (sort || []).map(e => ({ id: `sort:${e.k}`, k: e.k, rec: e.k === sortRec, icon: e.icon, tone: e.tone, name: this.esc(e.name), hint: e.k === sortRec && recBody ? recBody : e.sub, short: e.short ?? this.fixShort(e.sub), paneName: e.paneName ? this.esc(e.paneName) : "", paneHint: e.k === sortRec && recBody ? "" : e.paneHint || "", noHint: Boolean(e.noHint) && !(e.k === sortRec && recBody) }));
    const lead = ways.find(e => e.rec);
    // Without anything to sort out (the page for all places of a missing target) the first way is picked.
    const picked = on ? `sort:${on}` : [...sorts, ...ways].some(e => e.id === this.fixPick) ? this.fixPick : lead && !sortRec ? lead.id : !sort?.length && ways.length ? [...ways].sort((a, b) => Number(b.rec) - Number(a.rec))[0].id : "";
    // Four ways stay in view, the recommended one first; the rest goes into the menu, unless it is the one picked from there.
    const fixList = ways.filter(e => !e.own).sort((a, b) => Number(b.rec) - Number(a.rec)), own = ways.filter(e => e.own);
    const visible = fixList.slice(0, FIX_SHOWN), over = fixList.slice(FIX_SHOWN).filter(e => e.id !== picked);
    if (over.length < fixList.length - FIX_SHOWN) visible.push(fixList.find(e => e.id === picked));
    const more = [...over.map(e => ({ icon: e.icon, name: e.name, hint: e.hint, attrs: `data-fix-way="${this.esc(e.id)}"` })), ...menu];
    const rows = list => list.map(e => ({ ...e, attr: e.k ? `data-fix-sort="${e.k}"` : `data-fix-way="${this.esc(e.id)}"` }));
    const sortRows = rows([...own.filter(e => e.rec), ...sorts, ...own.filter(e => !e.rec)]), wayRows = rows(visible);
    const sortPart = sortRows.length ? { id: "fxg-sort", name: this.t("fixGroupSort"), sub: this.t("fixGroupSortSub"), rows: sortRows } : null;
    const fixPart = { id: "fxg-fix", name: this.t("fixGroupFix"), sub: this.t("fixGroupFixShort"), rows: wayRows, more, note, always: !own.length || Boolean(note) };
    const groups = (fixFirst ? [fixPart, sortPart] : [sortPart, fixPart]).filter(Boolean);
    // The details of the picked entry: its name, what it does, why it is recommended; then its fields. The buttons go to the foot.
    const sel = [...sortRows, ...wayRows].find(e => e.id === picked) || (on ? { id: picked, k: on, icon: on === "note" ? FSEL_ICONS.mark : STATUS_TONES[on]?.icon || FSEL_ICONS.exc, tone: STATUS_TONES[on]?.tone || "", name: this.esc(on === "note" ? this.t("fixWay_mark") : on === "unknown" ? this.t("unknownNormal") : this.t(`decideKind_${on}`)), hint: "" } : null);
    // What is saved at once has no steps: the head of the page shows them only for a way that goes on, or once one was begun.
    this._fixNoSteps = (this.fixMax || 1) < 2 && (!sel || Boolean(sel.k || sel.own)) ? "idle" : "";
    let body = "", foot = "";
    if (sel?.k === "keepon") foot = `<div class="fixfoot"><span class="fcprogress"></span><button type="button" class="btn quiet" data-action="view-back">${this.t("cancelRun")}</button><button type="button" class="btn primary" data-fix-keepon>${this.t("dueKeepOn")}</button></div>`;
    else if (sel?.k) {
      this._effLine = true;
      try { body = this.fixSortBody(f, on); } finally { this._effLine = false; }
      this._fixFoot = "";
      body = this.fixFootTake(body);
      foot = this._fixFoot;
    } else if (sel) {
      body = sel.body || "";
      const effect = sel.effect === "preview" ? this.t("fixEffPreview") : sel.effect === "tab" ? sel.leaves || this.t("fcNewTabHint") : sel.effect === "page" ? this.t("fixEffPage") : sel.effect === "check" ? this.t("fixEffCheck") : "";
      foot = `<div class="fixfoot">${effect ? `<p class="effectline"><span>${this.esc(effect)}</span></p>` : '<span class="fcprogress"></span>'}<button type="button" class="btn quiet" data-action="view-back">${this.t("cancelRun")}</button>${sel.action ? this.fixFootBtn(sel.action, sel.effect === "preview" ? this.t("fixFootPreview", { way: this.fixLabel(sel.action) }) : this.fixLabel(sel.action)) : ""}</div>`;
    }
    const lines = sel && !sel.k ? [sel.id === lead?.id && why ? `<span class="fixwhy">${this.esc(this.t("fixWhy", { text: why }))}</span>` : "", sel.leaves && sel.effect !== "tab" ? `<span class="fcleaves">${this.esc(sel.leaves)}</span>` : "", sel.off ? `<span class="fcoff">${this.t("fcOffRow")}</span>` : ""].join("") : "";
    return `${this.choiceGrid({ groups, picked, sel, pane: () => (sel ? `${this.fixPaneHead(sel, lines)}${body}` : `<p class="factnote">${this.t("fixPaneEmpty")}</p>`) })}${foot}`;
  }

  // The head of the details of the picked answer: its icon, name, what it does, and the lines under it (why, a new tab).
  fixPaneHead(sel, lines = "") {
    const tone = sel.tone || (sel.rec ? "blue" : "");
    return `<div class="panehead"><i class="stico${tone ? ` ${tone}` : ""}"><ha-icon icon="${this.esc(sel.icon)}"></ha-icon></i><div><b id="fxpane">${sel.paneName || sel.name}</b>${sel.rec ? ` <span class="pill ok">${this.t("fixRecommended")}</span>` : ""}${!sel.noHint && (sel.paneHint || sel.hint) ? `<p>${this.esc(sel.paneHint || sel.hint)}</p>` : ""}${lines}</div></div>`;
  }

  // The list of answers with the details of the picked one beside it, shared by the page Fix and the cards of the cleanup:
  // one radio group in groups, each row its icon, name and first sentence; what does not fit is in the menu "More ways".
  // ``groups``: [{ id, name, sub, rows, more, note, always }], a row { id, attr, icon, tone, name (html), rec, short, hint },
  // an entry of the menu { icon, name, hint, attrs }. ``pane()`` gives the details; it runs after the rows, which know their place.
  // ``ask``: the question above the list, ``askSr`` keeps it for a screen reader only.
  choiceGrid({ groups, picked, sel = null, pane, ask = this.t("fixStepDecide"), askSr = false, name = "fix-pick" }) {
    let order = 0;
    const ord = () => ` style="order:${(order += 2)}"`;
    const plain = html => String(html).replace(/<[^>]*>/g, "");
    const row = e => {
      const isOn = picked === e.id, short = e.short ?? this.fixShort(e.hint);
      e.order = order + 2;
      return `<label class="fixopt${isOn ? " on" : ""}"${ord()} title="${this.esc(plain(e.hint))}"><input type="radio" name="${name}" value="${this.esc(e.id)}" ${e.attr}${isOn ? " checked" : ""}><span class="fcii fcii-${e.tone || (e.rec ? "blue" : "mute")}"><ha-icon icon="${this.esc(e.icon)}"></ha-icon></span><span class="t"><b>${e.name}</b>${e.rec ? ` <span class="pill ok">${this.t("fixRecommended")}</span>` : ""}${short ? ` <i>${this.esc(short)}</i>` : ""}</span></label>`;
    };
    // What does not fit stays in the list, folded: "More ways" opens below its row, each way one line like the rows above (its
    // whole sentence in the tooltip). A way that deletes stands last, after a line. One other way alone is shown as it is.
    const gone = m => /^mdi:(delete|delete-outline|trash-can|trash-can-outline)$/.test(m.icon || "");
    const moreItem = m => `<button type="button" class="fixfolditem${gone(m) ? " danger" : ""}" ${m.attrs} title="${this.esc(plain(m.hint))}"><span class="fcii fcii-${gone(m) ? "red" : "mute"}"><ha-icon icon="${this.esc(m.icon)}"></ha-icon></span><span class="t"><b>${m.name}</b>${m.hint ? ` <i>${this.esc(this.fixShort(plain(m.hint)))}</i>` : ""}</span></button>`;
    const menuRow = (more, gid) => {
      if (!more?.length) return "";
      if (more.length === 1) return `<div class="fixfoldlist one"${ord()}>${moreItem(more[0])}</div>`;
      const keep = more.filter(m => !gone(m)), drop = more.filter(gone), id = `${gid}|${more.map(m => m.attrs).join("|")}`;
      const items = `${keep.map(moreItem).join("")}${keep.length && drop.length ? '<hr class="fixfoldsep">' : ""}${drop.map(moreItem).join("")}`;
      return `<details class="fixfold" data-fix-more="${this.esc(id)}"${this.fixMoreOpen === id ? " open" : ""}${ord()}><summary class="fixopt more" title="${this.esc(this.t("fixMoreWays"))}"><span class="fcii fcii-mute"><ha-icon icon="mdi:dots-horizontal"></ha-icon></span><span class="t">${this.t("fixMoreWays")} <i>· ${this.formatNumber(more.length)}</i></span><ha-icon class="fixfoldchev" icon="mdi:chevron-down"></ha-icon></summary><div class="fixfoldlist">${items}</div></details>`;
    };
    const lists = groups.filter(g => g.always || g.rows.length || g.more?.length).map(g => {
      const top = `<div class="fixgrp"${ord()}><b class="eb" id="${g.id}">${g.name}</b><small>${g.sub}</small></div>`;
      return `<div class="fixgrpbox" role="group" aria-labelledby="${g.id}">${top}${g.rows.map(row).join("")}${menuRow(g.more, g.id)}${g.note ? `<div class="fixnote"${ord()}>${g.note}</div>` : ""}</div>`;
    });
    sel ||= groups.flatMap(g => g.rows).find(e => e.id === picked) || null;
    // In one column (a phone) the details stand right below the picked row: the order of the grid puts them there.
    const paneOrder = sel?.order ? sel.order + 1 : order + 1;
    const html = pane(sel);
    return `<div class="fixgrid"><div class="fixopts" role="group" aria-labelledby="fxq"><h4 class="fixq${askSr ? " sr-only" : ""}" id="fxq" style="order:1">${ask}</h4>${lists.join("")}</div><div class="fixpane" aria-live="polite"${sel ? ' aria-labelledby="fxpane"' : ""} style="order:${paneOrder}">${html}</div></div>`;
  }

  // The text of a button without its icon: the name the foot gives it.
  fixLabel(button) { return button.replace(/^<button[^>]*>/, "").replace(/<\/button>\s*$/, "").replace(/<ha-icon[^>]*><\/ha-icon>/g, "").trim(); }

  // The button of a way as the main button of the foot: the same attributes, filled, and a label that says what happens.
  fixFootBtn(button, label) {
    const open = button.match(/^<button[^>]*>/)?.[0] || "<button type=\"button\">", icon = button.match(/<ha-icon[^>]*><\/ha-icon>/)?.[0] || "";
    const cls = /class="[^"]*dangersoft/.test(open) ? "btn dangersoft" : "btn primary";
    return `${open.replace(/class="[^"]*"/, `class="${cls}"`)}${icon}${label}</button>`;
  }

  // Takes the row of buttons out of a form and keeps it for the foot; the submit button names the form it belongs to.
  // The line of what it does goes along to the foot, beside the buttons. A form of the status says on its button what
  // it saves (the kind and for how long), the note says that it is the note.
  fixFootTake(html) {
    const btns = html.match(/<div class="mbtns">(?:(?!<div)[\s\S])*?type="submit"[\s\S]*?<\/div>/);
    if (!btns || !/^<form /.test(html.trim())) return html;
    let row = btns[0].replace('type="submit"', 'type="submit" form="fixsortform"');
    const d = this.decide;
    if (d && /data-decide-form/.test(html)) {
      const n = Number(d.days) || (d.kind === "snooze" ? 30 : 0);
      const label = `${this.t(`decideKind_${d.kind}`)} · ${n ? this.t("decideDays", { n }) : this.t("decideForever")}`;
      row = row.replace(/(type="submit" form="fixsortform"[^>]*>)[^<]*/, `$1${this.esc(label)}`);
    } else if (/data-mark-form/.test(html)) row = row.replace(/(type="submit" form="fixsortform"[^>]*>)[^<]*/, `$1${this.esc(this.t("fixFootNote"))}`);
    const effect = html.match(/<p class="effectline">[\s\S]*?<\/p>/)?.[0] || "";
    this._fixFoot = row.replace('<div class="mbtns">', `<div class="fixfoot">${effect || '<span class="fcprogress"></span>'}`);
    return html.replace(btns[0], "").replace(effect, "").replace(/^(\s*)<form /, '$1<form id="fixsortform" ');
  }

  // The entries as one choice; the open one has its fields right below it. ``attr`` and ``name`` keep two lists on one page apart.
  fixSortTiles(entries, { on = "", rec: recK = "", recBody = "", body = "", attr = "data-fix-sort", name = "fix-sort" } = {}) {
    const tile = e => `<label class="statusopt${e.tone ? ` ${e.tone}` : ""}${on === e.k ? " on" : ""}"><input type="radio" name="${name}" value="${e.k}" ${attr}="${e.k}" ${on === e.k ? "checked" : ""}><i class="stico"><ha-icon icon="${e.icon}"></ha-icon></i><span><b>${this.esc(e.name)}${recK === e.k ? ` <span class="pill ok">${this.t("fixRecommended")}</span>` : ""}</b><small>${this.esc(recK === e.k && recBody ? recBody : e.sub)}</small></span></label>${on === e.k ? body : ""}`;
    const sorted = [...entries].sort((a, b) => Number(b.k === recK) - Number(a.k === recK));
    // A form opened from elsewhere for an entry the page does not show stands below the list.
    return `<div class="fixsorts">${sorted.map(tile).join("")}</div>${on && !entries.some(e => e.k === on) ? body : ""}`;
  }

  // Picking an entry opens its fields; the reason typed so far comes along.
  async fixSortPick(k) {
    if (this.fixMany) return this.fixManyPick(k);
    const f = this.data?.findings?.find(x => x.key === this.fixKey);
    if (!f || this.fixSortOn(f) === k && (this.decide || k !== "keep")) return;
    this.fixPick = "";
    // "Still fine as is" is picked like the others (arrow keys only pick); it is saved by its button in the foot.
    if (k === "keepon") { this.fixPick = "sort:keepon"; this.decide = null; this.markForm = null; this.excForm = null; this.render(); return; }
    if (["keep", "snooze", "ignore"].includes(k)) {
      if (this.decide?.key === f.key) return this.decideKindSet(k);
      // A finding due again brings the reason it had.
      // The reason of the decision before is shown in the empty field, not taken over: saved again, it would be stale.
      const reason = this.markForm?.reason || this.excForm?.note || "", before = f.resurfaced ? f.due_info?.reason || "" : "";
      this.markForm = null; this.excForm = null;
      this.openDecide(f.key, k);
      if ((reason || before) && this.decide) { if (reason) this.decide.reason = reason; if (before) this.decide.before = before; this.render(); }
      return;
    }
    await this.switchDecision("object", [f.key], "row", k);
  }

  // Picking a way shows its details and puts its button into the foot; an open form of "Sort it out" closes.
  fixWayPick(id) {
    if (this.fixPick === id && !this.decide && !this.markForm && !this.excForm) return;
    this.fixPick = id; this.decide = null; this.markForm = null; this.excForm = null;
    this.render();
  }

  // The three steps as small pills in the head of the page; a step reached once can be gone back to. The page says before
  // whether there are any (``_fixNoSteps``): "idle" keeps their room, so that picking another answer moves nothing.
  fixSteps() {
    if (this._fixNoSteps === "gone") return "";
    const cur = Math.min(this.fixStep || 1, this.fixMax || 1), max = this.fixMax || 1;
    const items = ["fixStepUnderstand", "fixStepRun", "fixStepCheck"].map((name, i) => {
      const n = i + 1, label = this.t(name);
      return `${i ? '<li class="sep" aria-hidden="true"></li>' : ""}<li><button type="button" class="fixstep${n === cur ? " on" : n < cur ? " past" : ""}" data-fix-step="${n}" aria-label="${this.esc(`${this.t("stepNOfM", { n, total: 3 })} · ${label}`)}"${n === cur ? ' aria-current="step"' : ""}${n > max ? " disabled" : ""}><b aria-hidden="true">${n < cur ? "✓" : n}</b><span>${this.esc(label)}</span></button></li>`;
    });
    return `<ol class="fixsteps${this._fixNoSteps === "idle" ? " idle" : ""}" aria-label="${this.esc(this.t(this.fixMany ? "fixTitleN" : "fixTitle"))}">${items.join("")}</ol>`;
  }

  // W3: the recommendation is picked when the page opens, where it is an entry of "Sort it out"; the focus stays at the heading.
  async fixSortPreselect() {
    const f = this.data?.findings?.find(x => x.key === this.fixKey);
    if (!f || f.ignored || this.fixAll || this.decide || this.markForm || this.excForm) return;
    const key = this.findingKey(f), object = this.findObject(key);
    const k = object ? this.fixSortRec(this.fcRecCard(f, key)?.act, this.fixSortEntries(f, object, this.fixWays)) : "";
    if (!k) return;
    await this.fixSortPick(k);
    this.shadowRoot?.querySelector?.(".fixcard h3")?.focus?.({ preventScroll: true });
  }

  // The page for the selection: the same three steps; the picks are the head, and only what they all share is offered.
  // ``opts.label``: the label of a row or of the head of an object opens its form right away.
  // ``opts.back``: picks of the list that are not the ones of this page (a card of the cleanup); they come back, saved or not.
  openFixMany(opts = {}) {
    if (!this.findSel.size) return;
    this.noteJump("fix");
    if (opts.back) this._findSelBack = opts.back;
    else if (this.view !== "fix") this._findSelBack = new Set(this.findSel);
    if (this.view !== "fix") this.fixFc = this.fcWizOn() && !this.selected;
    this._fixManyOwn = !opts.back;
    this.view = "fix"; this.fixMany = true; this.fixKey = ""; this.fixAll = ""; this.fixWays = []; this.fixWaysFailed = false; this.fixFailure = null; this.fixCheckedFrom = null; this.fixLive = null; this.fixWatchUntil = 0; this.stopFixWatch(); this.selected = null; this.pages = {};
    this.fixStep = 1; this.fixMax = 1; this.fixPreselect = false; this.fixPick = "";
    this.fcPlanKey = ""; this.fcPlanReq = null; this.fcPlanError = "";
    this.decide = null; this.markForm = null; this.excForm = null; this._pickedOpen = undefined;
    this.bulk = opts.label ? { kind: "label", reason: "", days: 30, markKind: "", error: "", from: "fix" } : null;
    this.render();
    const head = this.shadowRoot?.querySelector?.(".fixcard h3");
    head?.setAttribute("tabindex", "-1"); head?.focus({ preventScroll: true });
    return this.fixManyPreselect();
  }

  // Saved on the page for the selection: back to the list, whose selection is done with (picks from elsewhere stay).
  fixManyDone() {
    if (this.view !== "fix" || !this.fixMany) return;
    if (this._fixManyOwn) this._findSelBack = new Set();
    this.viewBack();
  }

  // "Sort it out" for the picks (the page for the selection, and the picks below a cause): only what fits all of them.
  fixManyEntries() {
    const list = [...this.findSel].map(k => this.findingByKey(k)).filter(Boolean), status = this.statusKeys().length, marks = new Set(this.markTargets().values()).size;
    const tone = k => ({ k, icon: STATUS_TONES[k].icon, tone: STATUS_TONES[k].tone || "", name: this.t(`decideKind_${k}`), sub: this.t(`decideKindHint_${k}`) });
    return [
      status ? tone("snooze") : null, status ? tone("keep") : null,
      marks ? { k: "note", icon: FSEL_ICONS.mark, tone: "", name: this.t("fixWay_mark"), sub: this.t(marks === 1 ? "actMarkSub1" : "actMarkSub", { n: this.formatNumber(marks) }) } : null,
      list.length && this.unknownRuleFits(list) ? { k: "unknown", icon: FSEL_ICONS.exc, tone: "green", name: this.t("unknownNormal"), sub: this.t("fcUnknownHint") } : null,
      status ? tone("ignore") : null,
    ].filter(Boolean);
  }

  // W3 for several: "unknown is normal" where it fits all, else what the cleanup recommends for every one of them alike.
  fixManyRec(entries) {
    if (entries.some(e => e.k === "unknown")) return "unknown";
    const list = [...this.findSel].map(k => this.findingByKey(k)).filter(Boolean);
    if (!list.length || list.length > 50) return "";
    const acts = new Set(list.map(f => (this.findObject(this.findingKey(f)) ? this.fcRecCard(f, this.findingKey(f))?.act || "" : "")));
    return acts.size === 1 ? this.fixSortRec([...acts][0], entries) : "";
  }

  fixManyOn() {
    const b = this.bulk, r = this.excForm;
    if (b?.kind === "status") return b.state;
    if (b?.kind === "mark") return "note";
    if (r?.here && r.from === "bulk") return r.field === "kind" ? "keep" : "unknown";
    return "";
  }

  fixManyBody(on) {
    if (this.bulk?.kind === "status") {
      const keys = [...this.findSel], all = on === "keep" && this.decisionFields(keys).kind ? `<p class="fixsortall"><button type="button" class="link" ${this.dsegAttrs(keys, "kind", "", "bulk")}>${this.t("fixSortAllKind")}</button></p>` : "";
      return this.bulkForm({ fix: true, extra: all });
    }
    if (on === "note") return this.bulkForm({ fix: true });
    return this.excForm ? `<div class="pad">${this.excFormHtml(this.excForm)}</div>` : "";
  }

  fixManySort(attr = "data-fix-sort", name = "fix-sort") {
    const entries = this.fixManyEntries(), on = this.fixManyOn();
    return { entries, html: this.fixSortTiles(entries, { on, rec: this.fixManyRec(entries), body: on ? `<div class="fixsortform">${this.fixManyBody(on)}</div>` : "", attr, name }) };
  }

  async fixManyPick(k) {
    const keys = [...this.findSel];
    if (!keys.length || this.fixManyOn() === k && (this.bulk || k !== "keep")) return;
    if (["keep", "snooze", "ignore"].includes(k)) {
      if (this.bulk?.kind === "status") { const b = this.bulk; b.state = k; b.error = ""; b.days = this.fixDays(k); b.reason = this.fixReason(k, b.reason); this.render(); return; }
      await this.switchDecision("finding", keys, "bulk");
      if (this.bulk) { this.bulk.state = k; this.bulk.days = this.fixDays(k); this.bulk.reason = this.fixReason(k, this.bulk.reason); this.render(); }
      return;
    }
    await this.switchDecision("object", keys, "bulk", k);
  }

  async fixManyPreselect() {
    if (this.bulk || this.excForm) return;
    const k = this.fixManyRec(this.fixManyEntries());
    if (!k) return;
    await this.fixManyPick(k);
    this.shadowRoot?.querySelector?.(".fixcard h3")?.focus?.({ preventScroll: true });
  }

  // "Fix" for several: the plans every pick of a kind shares, each as one row with its preview in the page; a label as its form.
  fixManyWays() {
    const picked = this.pickedFindings(), uniq = list => [...new Set(list)];
    const downs = uniq(picked.filter(f => this.stepsOf(f).disable).map(f => f.object_id));
    const deletable = uniq(picked.filter(f => this.deletableAutomation(f)).map(f => f.object_id));
    const removable = uniq(picked.filter(f => this.stepsOf(f).remove).map(f => f.object_id));
    const labels = picked.filter(f => LABEL_TYPES.includes(this.findObject(this.findingKey(f))?.object_type) && f.classification !== "broken_reference").length;
    const btn = (kind, ids, label, cls = "btn") => `<button type="button" class="${cls}" data-fix-many-plan="${kind}" data-ids="${this.esc(JSON.stringify(ids))}"${this.planBusy ? " disabled" : ""}>${this.esc(`${this.t(label)} (${this.formatNumber(ids.length)})`)}</button>`;
    // A sensor that reports rarely on purpose: one longer limit for all silent sensors among the picks.
    const stale = picked.filter(f => f.rule_id === "entity.stale" && (f.evidence?.[0]?.idle_hours || 0) < 8760);
    const silent = uniq(stale.map(f => f.object_id)), silentHours = this.staleSuggestion(stale).hours;
    const limitForm = `<form class="polform" data-fix-many-stale data-ids="${this.esc(JSON.stringify(silent))}"><span class="unitfield"><input type="number" min="1" max="8760" data-fix-many-stale-hours value="${silentHours}" aria-label="${this.esc(this.t("staleHours"))}"><span>${this.t("staleHours")}</span></span><button type="submit" class="btn primary"${this.busy ? " disabled" : ""}>${this.esc(`${this.t("staleSet")} (${this.formatNumber(silent.length)})`)}</button></form>`;
    const rows = [
      silent.length ? this.fixRow("mdi:timer-cog-outline", this.t("fcStaleSub"), limitForm, false) : "",
      downs.length ? this.fixRow("mdi:cancel", this.t("fixManyDisableHint"), btn("disable_entity", downs, "actDisable"), false) : "",
      deletable.length ? this.fixRow("mdi:delete-outline", this.t("fixWayHint_delete_automation"), btn("delete_automation", deletable, "autoDelete", "btn dangersoft"), false) : "",
      removable.length ? this.fixRow("mdi:delete-outline", this.t("fixManyRemoveHint"), btn("remove_entity", removable, "actRemove", "btn dangersoft"), false) : "",
      labels ? this.fixRow(FSEL_ICONS.label, this.t("fixManyLabelHint"), `<button type="button" class="btn" data-fix-many-label>${this.esc(`${this.t("fselLabel")} (${this.formatNumber(labels)})`)}</button>`, false) : "",
    ].filter(Boolean);
    const label = this.bulk?.kind === "label" ? this.bulkForm({ fix: true }) : "";
    return rows.length ? `<div class="fixlist">${rows.join("")}</div>${label}` : `<p class="factnote">${this.t("fixManyNoWays")}</p>`;
  }

  // The steps for several: what they are and what should happen, the plan, and a new scan that says how many are left.
  fixManyView() {
    const keys = [...this.findSel], planOpen = Boolean(this.fcPlanKey && this.plan);
    const step = (n, title, body) => `<section class="panel fccard fixcard"><div class="pad"><small class="fceyebrow">${this.t("fixStepOf", { n })}</small><h3>${this.t(title)}</h3><div class="fixbody">${body}</div></div></section>`;
    const back = `<div class="pad"><button class="btn" data-action="view-back">${this.viewBackLabel()}</button></div>`;
    // Only before anything ran: a plan that removed all of them empties the picks, and the page goes on to check.
    if (!keys.length && !planOpen && (this.fixMax || 1) < 2) return `<div class="stack">${step(1, "fixStepUnderstand", this.notice("info", this.t("fixManyNone")))}${back}</div>`;
    const cur = Math.min(this.fixStep || 1, this.fixMax || 1);
    const nav = back1 => `<div class="panel fcfoot"><button type="button" class="btn" data-fix-step="${back1}"><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("fixBack")}</button><span class="fcprogress"></span></div>`;
    let body;
    if (cur === 1) {
      const rows = this.pickedFindingRows(keys);
      const head = this.pickedBlock(rows, "pickedFindings", "data-bulk-drop", this.tCount("pickedOfObjects", new Set(rows.map(r => r.name)).size));
      const group = (name, html) => `<div class="fixgroup"><div class="fixgrouphead"><b>${this.t(name)}</b><small>${this.t(`${name}Sub`)}</small></div>${html}</div>`;
      const sort = this.fixManySort(), error = this.fcPlanError && !this.fcPlanKey ? `<div class="error">${this.esc(this.fcPlanError)}</div>` : "";
      body = step(1, "fixStepUnderstand", `${head}<h4 class="fixsub">${this.t("fixStepDecide")}</h4>${error}${sort.entries.length || this.fixManyOn() ? group("fixGroupSort", sort.html) : ""}${group("fixGroupFix", this.fixManyWays())}`);
    } else if (cur === 2) body = planOpen ? this.fcPlanBlock() : `${step(2, "fixStepRun", `<p class="factnote">${this.t("fixRunNone")}</p>`)}${nav(1)}`;
    else {
      const scanned = this.fixCheckedFrom && this.data?.meta?.scanned_at !== this.fixCheckedFrom;
      const left = keys.filter(k => this.data?.findings?.some(f => f.key === k && !f.ignored)).length;
      const verdict = !scanned ? "" : left ? this.notice("warn", this.tCount("fixManyLeft", left)) : this.notice("info", this.t("fixManyGone"));
      body = `${step(3, "fixStepCheck", `<p class="factnote">${this.t("fixManyCheckHint")}</p><div class="mbtns"><button type="button" class="btn primary" data-fix-check ${this.busy ? "disabled" : ""}><ha-icon icon="mdi:magnify-scan"></ha-icon>${this.t("fixCheckNow")}</button></div>${verdict}`)}${nav(1)}`;
    }
    return `<div class="stack">${body}</div>`;
  }

  // A rule opened from the dialog of this finding ("unknown is normal here", all of this kind) stands below the ways, like the status and the note.
  fixRuleForm(f) {
    const r = this.excForm;
    return r?.here && this.exc && (r.keys || []).includes(f.key) ? `<div class="pad">${this.excFormHtml(r)}</div>` : "";
  }

  // For a cause with several findings below it: pick which to include, then one way for all.
  fixCollect(f) {
    const cause = f.cause_id ? this.causeById(f.cause_id) : this.causeList().find(c => c.finding_key === f.key);
    if (!cause) return "";
    const below = this.data.findings.filter(x => !x.ignored && (this.fixAll || x.key !== f.key) && this.causeKeys(cause.id).has(x.key));
    if (below.length < 2) return "";
    if (this.fixPreselect) { this.fixPreselect = false; below.forEach(x => this.findSel.add(x.key)); }
    const rows = below.map(x => `<label class="row"><input type="checkbox" data-fix-pick="${this.esc(x.key)}" ${this.findSel.has(x.key) ? "checked" : ""}><span class="row-text"><strong ${this.objLinkAttrs(this.objLinkKey("", this.findingKey(x)))}>${this.esc(this.findObject(this.findingKey(x))?.name || x.object_id)}</strong><small>${this.esc(this.findingTitle(x))}</small></span></label>`).join("");
    const picked = below.filter(x => this.findSel.has(x.key)).length;
    return `<section class="panel"><div class="panelhead"><div><h2>${this.t("fixCollectTitle")}</h2><p>${picked ? this.t("fixPickCount", { picked, total: below.length }) : this.t("fixPickNone")}</p></div></div>${rows}
      <div class="fixpickbar"><button type="button" class="btn quiet" data-fix-pick-all="${this.esc(JSON.stringify(below.map(x => x.key)))}">${this.t("fixPickAll")}</button></div>${picked ? `<div class="pad fixcollectsort"><div class="fixgrouphead"><b>${this.t("fixGroupSort")}</b><small>${this.t("fixGroupSortSub")}</small></div>${this.fixManySort("data-fix-collect-sort", "fix-collect").html}</div>` : ""}</section>`;
  }

  // Step 4: a quick look at the object for 15 minutes, then the next regular scan decides; a whole new scan is the second button.
  fixCheck(f) {
    const scanned = this.fixCheckedFrom && this.data?.meta?.scanned_at !== this.fixCheckedFrom;
    const live = this.fixLive, watching = this.fixWatchUntil && Date.now() < this.fixWatchUntil;
    let verdict = "";
    if (scanned) verdict = f ? this.notice("warn", this.t("fixStillOpen")) : this.notice("info", this.t("fixDone"));
    else if (live) verdict = live.result === "fixed" ? this.notice("info", this.t("fixLooksFixed")) : live.result === "open" ? this.notice("warn", this.t("fixLiveOpen", { detail: live.detail || "" })) : live.result === "error" ? this.notice("warn", this.t("fixLiveError")) : this.notice("info", this.t("fixLiveUnknown"));
    const watch = watching ? `<p class="factnote">${this.t("fixWatching")}</p>` : "";
    return `<p class="factnote">${this.t("fixCheckHint")}</p><div class="mbtns"><button type="button" class="btn primary" data-fix-look><ha-icon icon="mdi:magnify"></ha-icon>${this.t("fixLookNow")}</button><button type="button" class="btn" data-fix-check ${this.busy ? "disabled" : ""}><ha-icon icon="mdi:magnify-scan"></ha-icon>${this.t("fixCheckNow")}</button>${f?.in_work ? `<button type="button" class="btn quiet" data-fix-work-off>${this.t("fixWorkOff")}</button>` : ""}</div>${watch}${verdict}`;
  }

  // The quick look: asks the backend for the live state now, and again every 30 seconds for 15 minutes while the page is open.
  async fixLook() {
    const key = this.fixKey, asked = this._fixAsked = (this._fixAsked || 0) + 1;
    let live;
    try {
      live = await this._hass.callWS({ type: "ha_housekeeper/fix_check", finding_key: key });
    } catch (_) { live = { result: "error", detail: "" }; }
    // A late answer is dropped: it is about another finding, or a newer one has already arrived.
    if (this.fixKey !== key || asked < (this._fixAnswered || 0)) return;
    this._fixAnswered = asked; this.fixLive = live;
    if (this.fixWatchShown(key)) this.render();
  }

  // The look only draws while its step is in view: elsewhere a new drawing would undo picks and fields not yet saved.
  fixWatchShown(key = this.fixKey) { return this.view === "fix" && this.fixKey === key && this.fixStep === 3 && !this.selected; }

  startFixWatch() {
    this.stopFixWatch();
    if (this.fixMany) return;  // several findings have the new scan, not the quick look
    this.fixWatchUntil = Date.now() + FIX_WATCH_MS;
    this._fixTimer = window.setInterval(() => {
      if (this.view !== "fix" || Date.now() >= this.fixWatchUntil || this.fixLive?.result === "fixed") { this.stopFixWatch(); if (this.fixWatchShown()) this.render(); return; }
      this.fixLook();
    }, FIX_WATCH_STEP_MS);
    this.fixLook();
  }

  stopFixWatch() { if (this._fixTimer) window.clearInterval(this._fixTimer); this._fixTimer = null; }

  fixView() {
    const f = this.data?.findings?.find(x => x.key === this.fixKey);
    const step = (n, title, body) => `<section class="panel fccard fixcard"><div class="pad"><small class="fceyebrow">${this.t("fixStepOf", { n })}</small><h3>${this.t(title)}</h3><div class="fixbody">${body}</div></div></section>`;
    this._fixNoSteps = "";
    this.fcPlanOwn();
    if (this.fixMany) return this.fixManyView();
    // The plan of this page outlives its finding: once it has fixed it, the result and "undo" stay until the plan is closed.
    if (!f && this.fcPlanKey && this.plan) return `<div class="stack">${this.fcPlanBlock()}</div>`;
    // Gone while the check ran: its result. Gone otherwise (a scan): only that, without a step nobody took.
    if (!f && this.fixStep !== 3) {
      this._fixNoSteps = "gone";
      return `<div class="stack"><section class="panel fccard fixcard"><div class="pad"><div class="fixbody">${this.notice("info", this.t("fixGone"))}</div></div></section><div class="pad"><button class="btn" data-action="view-back">${this.viewBackLabel()}</button></div></div>`;
    }
    if (!f) return `<div class="stack">${step(3, "fixStepCheck", `${this.fixCheckedFrom ? this.notice("info", this.t("fixDone")) : this.notice("info", this.t("fixGone"))}`)}<div class="pad"><button class="btn" data-action="view-back">${this.viewBackLabel()}</button></div></div>`;
    const cur = Math.min(this.fixStep || 1, this.fixMax || 1), planOpen = Boolean(this.fcPlanKey && this.plan);
    const nav = (back, next) => !back && !next ? "" : `<div class="panel fcfoot"><button type="button" class="btn" ${back ? `data-fix-step="${back}"` : "disabled"}><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("fixBack")}</button><span class="fcprogress"></span>${next ? `<button type="button" class="btn primary" data-fix-step="${next}">${this.t("fixNext")}</button>` : ""}</div>`;
    let body;
    // Step 1 is one card: the band of the object at the top, the choice with its details, the foot with the button.
    // Its heading is there for a screen reader and the focus; the steps in the head of the page say it for the eye.
    if (cur === 1) {
      const facts = this.fixUnderstand(f);
      body = `<section class="panel fixcard fixone"><h3 class="sr-only">${this.t("fixStepUnderstand")}</h3>${facts.startsWith('<div class="fixhead">') ? facts : `<div class="pad fixfacts">${facts}</div>`}${this.fixDecide(f)}</section>${this.fixCollect(f)}`;
    }
    else if (cur === 2) body = planOpen ? this.fcPlanBlock() : `${step(2, "fixStepRun", `<p class="factnote">${this.t("fixRunNone")}</p>`)}${nav(1, 0)}`;
    else body = `${step(3, "fixStepCheck", this.fixCheck(f))}${nav(1, 0)}`;
    return `<div class="stack">${body}</div>`;
  }

  bindFix(root) {
    this.bindFcPlan(root);
    root.querySelectorAll("[data-fix-step]").forEach(el => el.onclick = () => this.fixGo(Number(el.dataset.fixStep)));
    root.querySelectorAll("[data-fix-failure-retry]").forEach(el => el.onclick = () => { this.fixFailure = null; this.render(); this.loadFixFailure(this.fixKey); });
    root.querySelectorAll("[data-fix-ways-retry]").forEach(el => el.onclick = () => { this.fixWaysFailed = false; this.fixWays = null; this.render(); this.loadFixWays(this.fixKey); });
    root.querySelectorAll("[data-fix-self-done]").forEach(el => el.onclick = () => { this.fixGo(3); this.startFixWatch(); });
    root.querySelectorAll("[data-fix-open]").forEach(el => el.onclick = ev => { ev.stopPropagation(); el.closest("details")?.removeAttribute("open"); this.openFix(el.dataset.fixOpen); });
    root.querySelectorAll("[data-fix-object]").forEach(el => el.onclick = () => { const obj = this.findObject(el.dataset.fixObject); if (obj) { this._pendingTab = "actions"; this.openObject(obj); } });
    root.querySelectorAll("[data-fix-replace]").forEach(el => el.onclick = () => this.startCleanup("replace_references", () => { this.replOld = el.dataset.fixReplace; this.replNew = el.dataset.fixNew || ""; }));
    root.querySelectorAll("[data-fix-id-new]").forEach(el => el.onchange = () => { this.fixIdNew = { ...(this.fixIdNew || {}), [el.dataset.fixIdNew]: el.value }; });
    root.querySelectorAll("[data-fix-id-replace]").forEach(el => el.onclick = async () => {
      // The select stands in the details of the way, the button in the foot of the card.
      const target = (el.closest(".fixpick") || root).querySelector("[data-fix-id-new]")?.value;
      if (!target) return this.toast(this.t("fixPickFirst"), true);
      await this.fixPlan([{ kind: "replace_references", object_id: el.dataset.fixIdReplace, target, target_kind: el.dataset.fixIdKind }]);
    });
    root.querySelectorAll("[data-fix-catch]").forEach(el => el.onclick = async () => {
      const f = this.data?.findings?.find(x => x.key === this.fixKey);
      if (f) await this.fixPlan([{ kind: "refactor_automation", object_id: f.object_id, fix: "continue_on_error", values: { path: el.dataset.fixCatch } }]);
    });
    root.querySelectorAll("[data-fix-round]").forEach(el => el.onclick = () => this.openRound());
    root.querySelectorAll("[data-fix-remove]").forEach(el => el.onclick = async () => {
      const f = this.data?.findings?.find(x => x.key === this.fixKey);
      if (f) await this.fixPlan([{ kind: "refactor_automation", object_id: f.object_id, fix: "remove_reference", values: { reference: el.dataset.fixRemove } }]);
    });
    root.querySelectorAll("[data-fix-all]").forEach(el => el.onclick = ev => { ev.stopPropagation(); el.closest("details")?.removeAttribute("open"); this.openFixAll(el.dataset.fixAll); });
    root.querySelectorAll("[data-fix-remove-all]").forEach(el => el.onclick = async () => {
      const requests = this.fixAllFindings().filter(x => x.rule_id.startsWith("automation.")).map(x => ({ kind: "refactor_automation", object_id: x.object_id, fix: "remove_reference", values: { reference: el.dataset.fixRemoveAll } }));
      if (requests.length) await this.fixPlan(requests);
    });
    root.querySelectorAll("[data-fix-refactor-on]").forEach(el => el.onclick = () => this.confirmAsk(this.t("fixRefactorOnAsk"), () => this.onlyOnce("refactorOn", async () => {
      try { await this._hass.callWS({ type: "ha_housekeeper/refactor_set", enabled: true }); this.loadFixWays(this.fixKey); }
      catch (err) { this.failed(err); }
    }), { yes: this.t("fixRefactorOnYes"), danger: false }));
    root.querySelectorAll("[data-fix-pick]").forEach(el => el.onchange = () => { if (el.checked) this.findSel.add(el.dataset.fixPick); else this.findSel.delete(el.dataset.fixPick); this.render(); });
    root.querySelectorAll("[data-fix-pick-all]").forEach(el => el.onclick = () => { JSON.parse(el.dataset.fixPickAll).forEach(k => this.findSel.add(k)); this.render(); });
    root.querySelectorAll("[data-fix-sort]").forEach(el => el.onclick = () => this.fixSortPick(el.dataset.fixSort));
    root.querySelectorAll("[data-fix-keepon]").forEach(el => el.onclick = () => this.onlyOnce("fixKeepOn", async () => {
      const key = this.fixKey;
      await this.keepOn(key);
      if (this.findingByKey(key)?.ignored || !this.findingByKey(key)) this.fixOneDone();
    }));
    root.querySelectorAll("[data-fix-way]").forEach(el => el.onclick = () => this.fixWayPick(el.dataset.fixWay));
    root.querySelectorAll("[data-fix-more]").forEach(el => el.ontoggle = () => { this.fixMoreOpen = el.open ? el.dataset.fixMore : ""; });
    // A card of the cleanup with several findings opens the page for them; the picks of the list wait for the way back.
    root.querySelectorAll("[data-fix-many-keys]").forEach(el => el.onclick = ev => { ev.stopPropagation(); const back = this.findSel; this.findSel = new Set(JSON.parse(el.dataset.fixManyKeys || "[]")); this.openFixMany({ back }); });
    root.querySelectorAll("[data-fix-collect-sort]").forEach(el => el.onclick = () => this.fixManyPick(el.dataset.fixCollectSort));
    root.querySelectorAll("[data-fix-many]").forEach(el => el.onclick = ev => { ev.stopPropagation(); el.closest("details")?.removeAttribute("open"); this.openFixMany(); });
    root.querySelectorAll("[data-fix-many-plan]").forEach(el => el.onclick = () => this.fcPlanStart("many", this.capIds(JSON.parse(el.dataset.ids || "[]")).map(object_id => ({ kind: el.dataset.fixManyPlan, object_id }))));
    root.querySelectorAll("[data-fix-many-stale]").forEach(form => form.onsubmit = ev => { ev.preventDefault(); this.fixManyStaleSet(JSON.parse(form.dataset.ids || "[]"), Math.round(Number(form.querySelector("[data-fix-many-stale-hours]").value))); });
    root.querySelectorAll("[data-fix-many-label]").forEach(el => el.onclick = () => { this.excForm = null; this.bulk = { kind: "label", reason: "", days: 30, markKind: "", error: "", from: "fix" }; this.render(); });
    root.querySelectorAll("[data-fix-work-off]").forEach(el => el.onclick = () => this.fixWork(false));
    root.querySelectorAll("[data-ha-path],[data-fix-replace],[data-fix-id-replace],[data-fix-remove],[data-fix-remove-all],[data-fix-catch],[data-fix-object],[data-fix-round],[data-fix-look],[data-fix-check],[data-fc-plan],[data-ap-send]").forEach(el => { if (this.view === "fix") el.addEventListener("click", () => this.fixWork(true)); });
    root.querySelectorAll("[data-fix-look]").forEach(el => el.onclick = () => this.startFixWatch());
    root.querySelectorAll("[data-fix-check]").forEach(el => el.onclick = () => { this.fixCheckedFrom = this.data?.meta?.scanned_at || ""; this.load(true); });
  }
}
Object.assign(TEXT.de, {
  fixRefactorOnAsk: "Der Umbau von Automationen ist noch experimentell. Er ändert nur auf einen bestätigten Plan hin und lässt sich rückgängig machen, gilt aber für alle Automationen. Einschalten?", fixRefactorOnYes: "Einschalten",
  fixNext: "Weiter", fixStepOf: "Schritt {n} von 3", fixMoreActionsHint: "Weitere Aktionen dieses Objekts, etwa austauschen oder Werte reparieren.", fixSelfDone: "Selbst erledigt: nachprüfen", fixRunNone: "Hier läuft noch nichts. Wähle bei „Was soll passieren?“ einen Weg: was Housekeeper selbst ausführen kann, zeigt sich zuerst als Vorschau, und erst dein Klick ändert etwas.", fixPickCount: "{picked} von {total} gewählt, dann ein Weg für alle.", fixPickNone: "Wähle mindestens eine Stelle, dann ein Weg für alle.",
  fixAllOpen: "Alle {n} beheben", fixAllPlaces: "{n} Stellen verweisen darauf", fixAllKind_automation: "{n} Automationen", fixAllKind_automation1: "1 Automation", fixAllKind_script: "{n} Skripte", fixAllKind_script1: "1 Skript", fixAllKind_dashboard: "{n} Dashboard-Stellen", fixAllKind_dashboard1: "1 Dashboard-Stelle", fixAllPlaces1: "1 Stelle verweist darauf", fixRemoveAll1: "Aus 1 Automation entfernen", fixRemoveAll: "Aus {n} Automationen entfernen",
  fix: "Behandeln", fixTitle: "Befund behandeln", fixTitleN: "Befunde behandeln", fixSubtitle: "Verstehen und entscheiden, ausführen, nachprüfen.", fixBack: "Zurück", fixRowOpen: "Behandeln …", fixRowSub: "Zeigt die Wege, die zu diesem Befund passen", fixRowSubDelete: "Zeigt die Wege, z. B. Deaktivieren oder Löschen (erst Vorschau)",
  fixStepUnderstand: "Verstehen und entscheiden", fixStepDecide: "Was soll passieren?", fixStepRun: "Ausführen", fixStepCheck: "Nachprüfen",
  fixIdleDays: "Seit {n} Tagen nicht ausgelöst", fixIdleDays1: "Seit 1 Tag nicht ausgelöst", fixNeverTriggered: "Noch nie ausgelöst", fixSure: "{n} % sicher",
  fixRoundMore: "Mehr Objekte aufräumen?", fixRoundLink: "Alles Überflüssige durchgehen (Aufräum-Runde)",
  fixWhat: "Was los ist", fixObject: "Objekt", fixFollowers: "{n} abhängige Entitäten", fixFollowers1: "1 abhängige Entität", fixAffects: "Betroffen", fixPattern: "Muster", fixPatternAt: "Fällt immer gegen {hour} Uhr aus", fixRecommended: "empfohlen", fixNoWays: "Für diese Art von Befund gibt es noch keine geführten Wege. Du kannst ihn entscheiden oder das Objekt öffnen.", fixWaysFailed: "Die Wege konnten nicht geladen werden.", fixLiveError: "Die Prüfung ist fehlgeschlagen. Versuche es noch einmal.",
  fixOpenActions: "Alle Aktionen des Objekts", fixCollectTitle: "Gesammelt beheben", fixPickAll: "Alle wählen",
  fixCheckHint: "Housekeeper schaut sich das Objekt jetzt an und danach 15 Minuten lang alle 30 Sekunden, solange diese Seite offen ist. Entscheiden tut erst der nächste reguläre Scan; der Befund bleibt bis dahin „In Arbeit“.", fixLookNow: "Jetzt ansehen", fixCheckNow: "Ganz neu scannen", fixLooksFixed: "Sieht behoben aus. Vorläufig: der nächste reguläre Scan entscheidet.", fixLiveOpen: "Noch nicht behoben ({detail}).", fixLiveUnknown: "Für diese Art von Befund lässt sich das nicht auf einen Blick sagen; der nächste Scan zeigt es.", fixWatching: "Schaut 15 Minuten lang nach, solange diese Seite offen ist.", fixDone: "Behoben: der Befund ist im neuen Scan nicht mehr da.", fixStillOpen: "Bleibt offen: der Befund ist im neuen Scan noch da. Prüfe, ob der gewählte Weg schon durchgelaufen ist, oder warte auf den nächsten Scan.", fixGone: "Der Befund ist nicht mehr da.",
  fixWay_wait: "Abwarten", fixWayHint_wait: "Die Integration versucht es von selbst noch einmal.",
  fixWay_restart_or_update: "Home Assistant neu starten oder aktualisieren", fixWayHint_restart_or_update: "Eine Migration oder das Entladen ist hängen geblieben; meist hilft ein Neustart oder ein Update der Integration.",
  fixWay_open_integration: "Integration ansehen", fixWayHint_open_integration: "Die Integrationsseite zeigt den Fehler und bietet dort „Neu laden“ an.",
  fixWay_reauth: "Neu anmelden", fixWayHint_reauth: "Die Zugangsdaten gelten nicht mehr. Die Integrationsseite führt durch die Anmeldung.",
  fixWay_mark: "Objekt-Notiz setzen", fixWayHint_mark: "Für das Objekt, auch künftig: Housekeeper meldet es dann nicht mehr und fragt später noch einmal nach. Die Notiz gilt für das Objekt, bei einem Gerät auch für seine Entitäten.", fixKeepMoved: "„{name}“ deckt bei einem Ausfall das Gerät und seine Entitäten ab.", fixWhy: "Warum: {text}", fixDownQuestion: "{name} ist seit {span} aus. Ist das so gewollt?",
  fixWay_exchange: "Gerät austauschen", fixWayHint_exchange: "Für ein ersetztes Gerät: Automationen und Szenen auf das neue Gerät umstellen.",
  fixWay_replace_entity: "Entität ersetzen", fixWayHint_replace_entity: "Alle Stellen, die diese Entität nutzen, auf eine andere umstellen.",
  fixWay_disable_automation: "Automation deaktivieren", fixWayHint_disable_automation: "Schaltet die Automation aus; sie bleibt erhalten und lässt sich wieder einschalten. Mit Vorschau, Bestätigung und Rückgängig.",
  fixWay_delete_automation: "Automation löschen", fixWayHint_delete_automation: "Entfernt die Automation. Du siehst zuerst eine Vorschau; gelöscht wird erst, wenn du bestätigst.", 
  fixWay_object_actions: "Alle Aktionen des Objekts", fixWayHint_object_actions: "Die Aktionen des Objekts: deaktivieren, entfernen, austauschen, jeweils mit Vorschau.",
  fixWay_replace_target: "Ziel ersetzen", fixWayHint_replace_target: "Alle Stellen, die das fehlende Ziel nennen, auf ein vorhandenes umstellen: bei einer Entität mit einem ähnlichen Vorschlag, bei Bereich, Etage und Label nach deiner Wahl (nur dort, wo der Schlüssel dafür steht). Die Vorschau zeigt jede Stelle.",
  fixWay_open_editor: "Im Editor öffnen", fixWayHint_open_editor: "Die Stelle in Home Assistant selbst anpassen.", fixReplaceWith: "Ersetzen durch", fixReplaceNone: "Es gibt kein anderes Ziel dieser Art, auf das sich umstellen ließe.",
  fixWay_remove_reference: "Verweis entfernen", fixWayHint_remove_reference: "Nimmt das fehlende Ziel nur aus Ziellisten der Aktionen heraus, in denen weitere Ziele stehen bleiben. Trigger, Bedingungen und Ziele, die allein stehen, fasst Housekeeper nie an; dort bleibt der Editor. Mit Vorschau, Prüfung, Backup und Rückgängig.", fixRefactorOn: "Verbessern einschalten (experimentell)",
  fixWorkSince: "angefangen am {date}", fixWorkOff: "Nicht mehr bearbeiten",
  fixLastFailure: "Letzter Fehler", fixFailureStep: "bei {step}", fixFailureHint: "Hinweis", fixFailureHintText: "Der Fehlertext nennt {entity}, und die ist ausgefallen. Eine sichere Zuordnung ist das nicht.", fixToFinding: "Zum Befund",
  fixWay_fix_cause: "Erst die Ursache beheben", fixWayHint_fix_cause: "Das Objekt scheitert, weil etwas darunter ausgefallen ist. Ist die Ursache behoben, läuft es von selbst wieder.",
  fixWay_catch_error: "Fehler abfangen", fixWayHint_catch_error: "Setzt „bei Fehler weitermachen“ nur an der einen Aktion, die zuletzt gescheitert ist, nie für die ganze Automation. Der Fehler erscheint danach nicht mehr in den Läufen, und der Rest läuft weiter. Mit Vorschau, Prüfung, Backup und Rückgängig.", fixCatchNoStep: "Dafür braucht es einen letzten Fehler im Ablaufprotokoll von Home Assistant; der ist gerade nicht da.", fixCatchLoadFailed: "Der letzte Lauf ließ sich gerade nicht abfragen.",
  fixGroupSort: "Einordnen", fixGroupSortSub: "ändert nur Housekeeper", fixGroupFix: "Beheben", fixGroupFixSub: "ändert Home Assistant; was Housekeeper selbst ausführt, erst als Vorschau",
  fcAllWays: "Anders vorgehen", fcAllWaysText: "Auf einer Seite einordnen oder beheben, mit Vorschau. Von dort führt „Zurück“ wieder zur Bereinigung.",
  fixSortNoteDown: "Ist oft aus: Objekt-Notiz", fixNoteDownShort: "Gilt für Gerät und Entitäten", fixNoteDownPane: "Housekeeper meldet Ausfälle dieses Geräts und seiner Entitäten nicht mehr.", fixSortAllKind: "Für alle dieser Art …",
  fixManyDisableHint: "Schaltet die Objekte aus; sie bleiben erhalten und lassen sich wieder einschalten. Zuerst eine Vorschau.", fixManyRemoveHint: "Entfernt die Objekte aus Home Assistant. Zuerst eine Vorschau; entfernt wird erst, wenn du bestätigst.", fixManyLabelHint: "Setzt ein Label an die Objekte; ändert Home Assistant, mit Vorschau.", fixManyNoWays: "Für diese Auswahl gibt es keinen gemeinsamen Weg. Öffne einen Befund einzeln, um seine Wege zu sehen.", fixManyNone: "Es ist kein Befund mehr gewählt.",
  fixManyCheckHint: "Ein neuer Scan zeigt, welche der gewählten Befunde noch da sind.", fixManyLeft: "{n} der gewählten Befunde sind im neuen Scan noch da.", fixManyLeft1: "1 der gewählten Befunde ist im neuen Scan noch da.", fixManyGone: "Behoben: keiner der gewählten Befunde ist im neuen Scan noch da.", fselEditPage: "Behandeln …",
  fixWay_start_app: "App starten", fixWayHint_start_app: "Die App ist gestoppt, ihre Integration hängt vermutlich daran. In Home Assistant unter Einstellungen → Apps starten.",
});
Object.assign(TEXT.en, {
  fixRefactorOnAsk: "Rebuilding automations is still experimental. It changes something only after a confirmed plan and can be undone, but it applies to all automations. Switch it on?", fixRefactorOnYes: "Switch on",
  fixNext: "Next", fixStepOf: "Step {n} of 3", fixMoreActionsHint: "More actions of this object, such as exchanging it or repairing values.", fixSelfDone: "Did it myself: check", fixRunNone: "Nothing runs here yet. Choose a way under “What should happen?”: what Housekeeper can run itself shows as a preview first, and only your click changes anything.", fixPickCount: "{picked} of {total} chosen, then one way for all.", fixPickNone: "Choose at least one place, then one way for all.",
  fixAllOpen: "Fix all {n}", fixAllPlaces: "{n} places refer to it", fixAllKind_automation: "{n} automations", fixAllKind_automation1: "1 automation", fixAllKind_script: "{n} scripts", fixAllKind_script1: "1 script", fixAllKind_dashboard: "{n} dashboard places", fixAllKind_dashboard1: "1 dashboard place", fixAllPlaces1: "1 place refers to it", fixRemoveAll1: "Remove from 1 automation", fixRemoveAll: "Remove from {n} automations",
  fix: "Handle", fixTitle: "Handle finding", fixTitleN: "Handle findings", fixSubtitle: "Understand and decide, carry out, check.", fixBack: "Back", fixRowOpen: "Handle …", fixRowSub: "Shows the ways that fit this finding", fixRowSubDelete: "Shows the ways, e.g. disable or delete (preview first)",
  fixStepUnderstand: "Understand and decide", fixStepDecide: "What should happen?", fixStepRun: "Carry out", fixStepCheck: "Check",
  fixIdleDays: "Not triggered for {n} days", fixIdleDays1: "Not triggered for 1 day", fixNeverTriggered: "Never triggered", fixSure: "{n} % sure",
  fixRoundMore: "Clean up more objects?", fixRoundLink: "Go through everything unneeded (cleanup round)",
  fixWhat: "What is wrong", fixObject: "Object", fixFollowers: "{n} dependent entities", fixFollowers1: "1 dependent entity", fixAffects: "Affects", fixPattern: "Pattern", fixPatternAt: "Always fails around {hour}:00", fixRecommended: "recommended", fixNoWays: "There are no guided ways for this kind of finding yet. You can decide it or open the object.", fixWaysFailed: "The ways could not be loaded.", fixLiveError: "The check failed. Try again.",
  fixOpenActions: "All actions of this object", fixCollectTitle: "Fix together", fixPickAll: "Pick all",
  fixCheckHint: "Housekeeper looks at the object now and then every 30 seconds for 15 minutes while this page is open. Only the next regular scan decides; until then the finding stays “In work”.", fixLookNow: "Look now", fixCheckNow: "Scan everything again", fixLooksFixed: "Looks fixed. Provisional: the next regular scan decides.", fixLiveOpen: "Not fixed yet ({detail}).", fixLiveUnknown: "For this kind of finding that cannot be told at a glance; the next scan shows it.", fixWatching: "Looks for 15 minutes while this page is open.", fixDone: "Fixed: the finding is gone in the new scan.", fixStillOpen: "Still open: the finding is still there in the new scan. Check whether the chosen way has finished, or wait for the next scan.", fixGone: "The finding is gone.",
  fixWay_wait: "Wait", fixWayHint_wait: "The integration tries again by itself.",
  fixWay_restart_or_update: "Restart or update Home Assistant", fixWayHint_restart_or_update: "A migration or an unload got stuck; a restart or an update of the integration usually helps.",
  fixWay_open_integration: "Look at the integration", fixWayHint_open_integration: "The integration page shows the error and offers “Reload” there.",
  fixWay_reauth: "Log in again", fixWayHint_reauth: "The credentials no longer work. The integration page leads through the login.",
  fixWay_mark: "Set an object note", fixWayHint_mark: "For the object, from now on: Housekeeper then stops reporting it and asks again later. The note covers the object, for a device its entities too.", fixKeepMoved: "“{name}” covers the device and its entities for an outage.", fixWhy: "Why: {text}", fixDownQuestion: "{name} has been down for {span}. Is that intended?",
  fixWay_exchange: "Exchange the device", fixWayHint_exchange: "For a replaced device: move automations and scenes to the new device.",
  fixWay_replace_entity: "Replace the entity", fixWayHint_replace_entity: "Move every place that uses this entity to another one.",
  fixWay_disable_automation: "Disable the automation", fixWayHint_disable_automation: "Switches the automation off; it is kept and can be switched on again. With preview, confirmation and undo.",
  fixWay_delete_automation: "Delete the automation", fixWayHint_delete_automation: "Removes the automation. You see a preview first; nothing is deleted until you confirm.", 
  fixWay_object_actions: "All actions of this object", fixWayHint_object_actions: "The actions of the object: disable, remove, exchange, each with a preview.",
  fixWay_replace_target: "Replace the target", fixWayHint_replace_target: "Move every place that names the missing target to an existing one: for an entity with a similar one proposed, for an area, floor or label as you choose (only where the key for it stands). The preview shows each place.",
  fixWay_open_editor: "Open in the editor", fixWayHint_open_editor: "Adjust the place in Home Assistant yourself.", fixReplaceWith: "Replace with", fixReplaceNone: "There is no other target of this kind to move to.",
  fixWay_remove_reference: "Remove the reference", fixWayHint_remove_reference: "Takes the missing target only out of target lists of the actions in which other targets stay. Housekeeper never touches triggers, conditions or a target that stands alone; the editor is for those. With preview, check, backup and undo.", fixRefactorOn: "Turn on Improve (experimental)",
  fixWorkSince: "started on {date}", fixWorkOff: "Stop working on it",
  fixLastFailure: "Last failure", fixFailureStep: "at {step}", fixFailureHint: "Hint", fixFailureHintText: "The error text names {entity}, and that is down. It is no safe attribution.", fixToFinding: "Go to the finding",
  fixWay_fix_cause: "Fix the cause first", fixWayHint_fix_cause: "It fails because something below it is down. Once the cause is fixed, it runs again by itself.",
  fixWay_catch_error: "Catch the error", fixWayHint_catch_error: "Sets “continue on error” only on the one action that failed last, never for the whole automation. Afterwards the error no longer shows in the runs, and the rest keeps running. With preview, check, backup and undo.", fixCatchNoStep: "This needs a last failure in Home Assistant's trace buffer; there is none right now.", fixCatchLoadFailed: "The last run could not be read just now.",
  fixGroupSort: "Sort it out", fixGroupSortSub: "changes only Housekeeper", fixGroupFix: "Fix", fixGroupFixSub: "changes Home Assistant; what Housekeeper runs itself shows a preview first",
  fcAllWays: "Another way", fcAllWaysText: "Sort it out or fix it on one page, with a preview. From there “Back” leads to the cleanup again.",
  fixSortNoteDown: "Often off: object note", fixNoteDownShort: "Covers the device and its entities", fixNoteDownPane: "Housekeeper no longer reports outages of this device and its entities.", fixSortAllKind: "For all of this kind …",
  fixManyDisableHint: "Switches the objects off; they are kept and can be switched on again. A preview first.", fixManyRemoveHint: "Removes the objects from Home Assistant. A preview first; nothing is removed until you confirm.", fixManyLabelHint: "Adds a label to the objects; changes Home Assistant, with a preview.", fixManyNoWays: "There is no shared way for this selection. Open a finding on its own to see its ways.", fixManyNone: "No finding is picked any more.",
  fixManyCheckHint: "A new scan shows which of the picked findings are still there.", fixManyLeft: "{n} of the picked findings are still there in the new scan.", fixManyLeft1: "1 of the picked findings is still there in the new scan.", fixManyGone: "Fixed: none of the picked findings is still there in the new scan.", fselEditPage: "Handle …",
  fixWay_start_app: "Start the app", fixWayHint_start_app: "The app is stopped, its integration probably hangs on it. Start it in Home Assistant under Settings → Apps.",
});
Object.assign(TEXT.de, {
  fixWay_replace_action: "Aktion ersetzen",
  fixWayHint_replace_action: "Alle Stellen, die die fehlende Aktion aufrufen, auf eine vorhandene umstellen. Die Vorschau zeigt jede Stelle.",
  fixActionNone: "Es gibt keine andere Aktion dieser Domain, auf die sich umstellen ließe.",
  fixActionSimilar: "{name} (ähnlich)",
  reason_action_missing: "Die neue Aktion gibt es nicht.",
  reason_action_same: "Alte und neue Aktion sind identisch.",
  reason_action_domain: "Alte und neue Aktion gehören zu verschiedenen Domains.",
  reason_action_data: "Was die Aktion mitschickt (data), bleibt unverändert; die neue Aktion kann andere Felder erwarten.",
});
Object.assign(TEXT.en, {
  fixWay_replace_action: "Replace the action",
  fixWayHint_replace_action: "Move every place that calls the missing action to an existing one. The preview shows each place.",
  fixActionNone: "There is no other action of this domain to move to.",
  fixActionSimilar: "{name} (similar)",
  reason_action_missing: "The new action does not exist.",
  reason_action_same: "Old and new action are the same.",
  reason_action_domain: "Old and new action belong to different domains.",
  reason_action_data: "What the call sends (data) stays as it is; the new action may expect other fields.",
});
Object.assign(TEXT.de, {
  fixCalls: "{n} Stellen im Dashboard",
  fixByHand_yaml: "Dieses Dashboard steht in einer YAML-Datei. Housekeeper schreibt es nicht um.",
  fixByHand_popup: "Aufrufe in mitgeschickten Daten, etwa in einem Popup, schreibt Housekeeper nicht um. Passe sie im Editor an.",
});
Object.assign(TEXT.en, {
  fixCalls: "{n} places in the dashboard",
  fixByHand_yaml: "This dashboard lives in a YAML file. Housekeeper does not rewrite it.",
  fixByHand_popup: "Housekeeper does not rewrite calls inside the data that is sent, in a popup for example. Adjust them in the editor.",
});
Object.assign(TEXT.de, {
  fixMoreWays: "Weitere Wege", fixFootPreview: "Vorschau: {way}", fixFootDone: "Erledigt – nachprüfen", fixFootNote: "Objekt-Notiz speichern",
  fixEffPreview: "Erst eine Vorschau; geändert wird erst, wenn du bestätigst.", fixEffPage: "Öffnet eine eigene Seite; „Zurück“ führt wieder hierher.", fixEffCheck: "Danach schaut Housekeeper nach, ob es behoben ist.",
  dueChip: "Wieder fällig: {kind}", fixPaneEmpty: "Wähle eine Antwort, dann stehen hier ihre Einzelheiten.", fixGroupFixShort: "in Home Assistant, erst Vorschau",
});
Object.assign(TEXT.en, {
  fixMoreWays: "More ways", fixFootPreview: "Preview: {way}", fixFootDone: "Done – check", fixFootNote: "Save object note",
  fixEffPreview: "A preview first; nothing changes until you confirm.", fixEffPage: "Opens a page of its own; “Back” leads here again.", fixEffCheck: "Afterwards Housekeeper looks whether it is fixed.",
  dueChip: "Due again: {kind}", fixPaneEmpty: "Choose an answer, and its details show here.", fixGroupFixShort: "in Home Assistant, preview first",
});
