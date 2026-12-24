// CausesMixin: one note for the common cause behind many "not available" findings (see causes.py).
class CausesMixin {
  causeList() { return this.data?.causes || []; }

  // Follow-up findings of a cause stay out of the list until asked for; the export keeps them.
  // The finding of an outage itself stays when the list is not the grouped one (a status or a filter is set): there it is its own row.
  collapseFollowers(list, keepOwn = false) { return this.showFollowers ? list : list.filter(f => !f.cause_id || (keepOwn && CAUSE_OWN_RULES.includes(f.rule_id))); }

  // "In the HA log: 3 errors, last 2 hours ago" (see log_facts.py: numbers and times, never a text).
  logLine(log) {
    if (!log) return "";
    return this.t("logLine", { what: this.t(`logLevel_${log.level}`, { n: this.formatNumber(log.count) }), when: this.relTime(log.last) });
  }

  causeLine(c) {
    const used = ["automation", "script", "dashboard", "nodered_flow"].filter(k => c.consumers?.[k]).map(k => this.tCount(`causeUses_${k}`, c.consumers[k]));
    const why = c.kind === "integration_down" ? [c.state ? this.t("causeState", { state: c.state }) : "", c.error || "", this.logLine(c.log)].filter(Boolean) : [];
    const level = this.levelOf(c);
    return [...why, ...used, level && level !== "none" ? this.t(`level_${level}`) : ""].filter(Boolean).join(" · ");
  }

  // How long an integration has not been loaded and how long Housekeeper still waits: "for 2 h · Housekeeper waits until 14:00".
  outageLine(c) { return this.outageLineOf(c.finding_key && this.data.findings.find(x => x.key === c.finding_key)); }

  // A length of time in hours as "40 min", "6 h" or "9 d".
  spanText(h) { return h < 1 ? `${Math.max(1, Math.round(h * 60))} ${this.t("unitMin")}` : h < 48 ? `${Math.round(h)} ${this.t("unitHour")}` : `${Math.round(h / 24)} ${this.t("unitDay")}`; }

  // The same for the finding of an outage itself, as the detail page shows it.
  outageLineOf(f) {
    const since = f && Date.parse(f.first_detected_at);
    if (!since) return "";
    const hours = Math.max(0, (Date.now() - since) / 3600000);
    return [this.t("outageFor", { span: this.spanText(hours) }), this.waitLine(f, hours)].filter(Boolean).join(" · ");
  }

  // The staircase of an outage by duration: each level with the hours it starts at.
  outageSteps() {
    const m = this.data.meta || {};
    return [["info", 0], ["low", m.outage_low_hours ?? 1], ["medium", m.outage_medium_hours ?? 24], ["high", m.outage_high_hours ?? 168]];
  }

  // The block "Rating" of the detail page: how urgent the finding is and why, how sure the diagnosis is, and whether
  // Housekeeper still waits. Only when the object has an open finding.
  ratingBlock(item, key) {
    const finding = this.data.findings.filter(f => this.findingKey(f) === key && !f.ignored).sort((a, b) => this.impactScore(b) - this.impactScore(a))[0];
    if (!finding) return "";
    const cause = this.causeList().find(c => c.object_type === item.object_type && c.object_id === item.object_id);
    const level = this.levelOf(cause && !cause.virtual ? cause : finding) || "whenever";
    const outage = OUTAGE_RULES.includes(finding.rule_id) || Boolean(cause);
    const since = Date.parse(finding.first_detected_at);
    const hours = outage && since ? Math.max(0, (Date.now() - since) / 3600000) : null;
    const reasons = [];
    if (hours !== null) reasons.push(this.t("outageFor", { span: this.spanText(hours) }));
    (finding.impact_facts || []).filter(x => x.fact !== "outage_age").forEach(x => reasons.push(this.t(`impactFact_${x.fact}`, { n: x.n ?? "", id: x.id ?? "", why: this.t(`impactWhy_${x.why}`) })));
    if (cause) {
      if (this.causeTotal(cause)) reasons.push(this.tCount("ratingFollowers", this.causeTotal(cause)));
      ["automation", "script", "dashboard"].filter(k => cause.consumers?.[k]).forEach(k => reasons.push(this.tCount(`causeUses_${k}`, cause.consumers[k])));
    }
    // Only what is off, a scene or a helper uses it: the server names no reason then, but "nothing uses it" would be wrong.
    const users = new Set(this.edgesTo(key).filter(e => USAGE_RELATIONS.includes(e.relation)).map(e => e.source)).size;
    if (!reasons.length) reasons.push(users ? this.tCount("ratingUses", users) : this.t("ratingNoReason"));
    // The band "Next step" above holds the main button; here the way to the page "Fix" is the second one, and left out when the band leads there too.
    const band = ACTION_TYPES.includes(item.object_type) ? this.nextStepBand(item, key) : "", fixCls = band ? "btn" : "btn primary";
    const fixable = finding.key && !band.includes(`data-fix-open="${this.esc(finding.key)}"`);
    const why = this.t(`certWhy_${finding.classification}`), kind = why === `certWhy_${finding.classification}` ? "" : why;
    const wait = this.waitLine(finding, hours), next = wait ? `<i class="ratingicon"><ha-icon icon="mdi:timer-sand"></ha-icon></i><span>${this.esc(wait)}</span>` : "";
    const fixButton = labelKey => (fixable ? `<div class="mbtns"><button type="button" class="${fixCls}" data-fix-open="${this.esc(finding.key)}"><ha-icon icon="mdi:wrench-outline"></ha-icon>${this.t(labelKey)}</button></div>` : "");
    // An outage reads as one answer: how long, what it leaves behind, why it matters. How sure Housekeeper is sits behind "More".
    if (hours !== null) {
      const sentence = cause?.kind === "device_down" ? this.causeDeviceLine(cause) : reasons.slice(1).join(" · "); // escaped once, where the line is written
      const sure = Math.round((finding.confidence || 0) * 100);
      return `<div class="rating"><h3 class="ratinghead">${this.t("ratingWhat")}</h3>
        <p class="ratinglead"><b>${this.esc(this.t("outageHeadline", { span: this.spanText(hours) }))}</b> ${this.esc(sentence)}</p>
        <div class="rrow"><b>${this.t("ratingUrgency")}</b><div>${this.impactChip(level)}<div class="factnote">${this.esc(this.reachLine(finding))}</div></div></div>${next ? `<div class="rnext">${next}</div>` : ""}
        <details class="ratingmore"${sure < 80 ? " open" : ""}><summary>${this.t("ratingMore")}</summary>
          <div class="rrow"><b>${this.t("sortCertainty")}</b><div>${sure} %${kind ? ` <span class="factnote">${this.esc(kind)}</span>` : ""}<div class="factnote">${this.t("ratingCertMeaning")}</div></div></div>
          </details>${fixButton("fixRowOutage")}</div>`;
    }
    return `<div class="rating"><h3 class="ratinghead">${this.t("ratingTitle")}</h3>
      <div class="rrow"><b>${this.t("sortImpact")}</b><div>${this.impactChip(level)}<div class="factnote">${this.esc(this.reachLine(finding))}</div><div class="factnote">${reasons.map(x => this.esc(x)).join(" · ")}</div></div></div>
      <div class="rrow"><b>${this.t("sortCertainty")}</b><div>${Math.round((finding.confidence || 0) * 100)} %${kind ? ` <span class="factnote">${this.esc(kind)}</span>` : ""}<div class="factnote">${this.t("ratingCertMeaning")}</div>${finding.confidence_level ? `<div class="factnote">${this.esc(this.certaintyText(finding))}</div>` : ""}</div></div>
      ${next ? `<div class="rnext">${next}</div>` : ""}${fixButton(this.fixLabelKey(finding))}</div>`;
  }

  // The short line of a row: the counts and, for an integration, how long it has been down; reason and log are for the detail page.
  // The title of a cause: a device that is down says for how long, that is what a person wants to know first.
  causeTitle(c) {
    const f = c.finding_key && this.data.findings.find(x => x.key === c.finding_key), since = f && Date.parse(f.first_detected_at);
    if (c.kind === "device_down" && since) return this.t("cause_device_down_for", { name: c.name, span: this.spanText(Math.max(0, (Date.now() - since) / 3600000)) });
    return this.t(`cause_${c.kind}`, { name: c.name });
  }

  // The entities among the follow-ups: automations and scripts that cannot run because of the outage follow it too.
  causeEntities(c) { return Math.max(0, (c.follower_count || 0) - (c.follower_keys || []).filter(key => /^(automation|script)\./.test(key)).length); }

  // What a device that is down leaves behind, in one line: the entities that lost their value and who uses them.
  causeDeviceLine(c) {
    const used = ["automation", "script", "dashboard", "nodered_flow"].filter(k => c.consumers?.[k]).map(k => this.tCount(`causeUses_${k}`, c.consumers[k]));
    const entities = this.causeEntities(c);
    return [entities ? this.tCount("causeDeviceEntities", entities) : this.t("causeNone"), ...(used.length ? used : entities ? [this.t("causeUnused")] : [])].join(" · ");
  }

  causeShort(c) { if (c.kind === "device_down") return this.causeDeviceLine(c); return c.kind === "integration_down" ? [this.causeCounts(c), this.outageLine(c)].filter(Boolean).join(" · ") : [this.causeCounts(c), this.causeLine(c)].filter(Boolean).join(" · "); }

  // One headline per cause with the counts of what it touches; the follow-up findings sit in a fold.
  // A count with its noun; one of a kind takes the text with the suffix 1: "1 follow-up", not "1 follow-ups".
  // "1 entity" instead of "1 entities": the singular is the text under `key1`; a text without one keeps its plural.
  tCount(key, n, vars = {}) { return this.t(n === 1 && TEXT.en[`${key}1`] ? `${key}1` : key, { ...vars, n: this.formatNumber(n), count: this.formatNumber(n) }); }

  causeCounts(c) {
    if (c.kind === "service_missing") {
      const kinds = ["automation", "script", "dashboard", "config_entry"].map(k => [k, (c.follower_keys || []).filter(key => key.startsWith(`${k}.`)).length]).filter(([, n]) => n);
      return [this.tCount("causeCallers", c.follower_count), kinds.map(([k, n]) => this.tCount(`fixAllKind_${k}`, n)).join(", ")].filter(Boolean).join(": ");
    }
    if (c.virtual) return this.tCount("causeUsers", c.follower_count);
    if (c.kind === "app_down") return this.t("causeBelow", { n: this.formatNumber(c.child_ids.length) });
    if (!c.follower_count && !Object.keys(c.consumers || {}).length) return this.t("causeNone");
    const parts = [this.tCount("causeN_entity", this.causeEntities(c)), ...["automation", "script", "dashboard", "nodered_flow"].filter(k => c.consumers?.[k]).map(k => this.tCount(`causeN_${k}`, c.consumers[k]))];
    return this.t("causeCounts", { parts: parts.join(", ") });
  }

  // "3 integrations, 1 device" for the to-do row.
  outagesHint(causes) {
    // One of a kind reads in the singular: "1 integration", not "1 integrations".
    const part = (key, n) => (n ? this.t(n === 1 ? `${key}1` : key, { n }) : "");
    const n = kind => causes.filter(c => c.kind === kind).length, targets = causes.filter(c => c.virtual && c.kind !== "service_missing").length;
    return [part("outageIntegrations", n("integration_down")), part("outageDevices", n("device_down")), part("outageServices", n("service_missing")), part("outageApps", n("app_down")), part("outageTargets", targets)].filter(Boolean).join(", ");
  }


  // The causes at the top of a chain: the entries of the findings list. The ones below hang in their body.
  causeEntries() { return this.causeList().filter(c => !c.parent_id); }

  causeTotal(c) { return c.total_followers ?? c.follower_count ?? 0; }

  // One entry of the list for a cause: a row with a red counter ("12 follow-ups"); it opens into the chain below it
  // (causes and then the findings they explain), each with its own counter. A cause without any follow-up is a plain row.
  // The box that picks an outage, so it can be hidden, marked as known or snoozed with others at once.
  causeBox(c) {
    const key = c.finding_key;
    return key ? `<input type="checkbox" class="selbox" data-fsel="${this.esc(key)}" ${this.findSel.has(key) ? "checked" : ""} aria-label="${this.esc(c.name)}">` : "";
  }

  // The impact as a chip of its own at the right of a row: how much the entry matters, or how long an outage has lasted.
  // The colour of a row's symbol: that of its level, so a "When you get to it" row is not red; without a level its kind.
  levelTone(level, fallback = "") { return { now: "red", soon: "warn", whenever: "mute", watch: "blue" }[level] ?? fallback; }

  impactChip(level, full = false) {
    if (!level || level === "none") return "";
    const tone = { now: "red", soon: "warn", whenever: "mute", watch: "blue" }[level];
    return tone ? `<span class="pill ${tone}">${this.esc(this.t(`level_${level}`))}</span>` : "";
  }

  // The reason of an entry (outage, unused, broken reference): a neutral outlined chip, it only names; the colour belongs to the impact.
  kindChip(label) { return `<span class="pill kind">${this.esc(label)}</span>`; }

  // The menu at the end of a row: what can be decided about the finding, and where it applies the removal.
  // An open decision shows its form below the row. One menu for open and decided findings: only its top block differs.
  // A finding of an entity that is unneeded (not the duplicates, they are merged) can be removed by a plan.
  removableFinding(f) {
    return Boolean(f) && !f.ignored && this.findingTopic(f) === "unneeded" && f.rule_id.startsWith("entity.") && f.rule_id !== "entity.possible_duplicate";
  }

  // An automation finding the plan to delete the automation answers.
  deletableAutomation(f) {
    return Boolean(f) && !f.ignored && ["automation.never_triggered", "automation.stale", "automation.disabled_long"].includes(f.rule_id);
  }

  // An automation nothing has triggered for long: it can be switched off by a plan, the careful step before deleting it.
  staleAutomation(f) { return Boolean(f) && !f.ignored && ["automation.never_triggered", "automation.stale"].includes(f.rule_id); }

  // An entity that reports no value or is gone (unavailable, unknown, orphaned): it can be disabled by a plan or replaced by another entity.
  // One definition for the menu of a row, the selection bar and the page of the object.
  downEntityFinding(f) {
    return Boolean(f) && !f.ignored && f.rule_id.startsWith("entity.") && f.rule_id !== "entity.possible_duplicate"
      && (["entity.state_unavailable", "entity.state_unknown"].includes(f.rule_id) || ["orphaned", "unavailable"].includes(f.classification));
  }

  // The plans that answer a finding of an entity, decided in one place for the menu of a row and the page of the object:
  // an entity its integration no longer provides is removed straight away (disabling it changes nothing), another one that is down is disabled
  // (unless it is already), and any of them can be replaced. `item` is the object of the finding.
  stepsOf(f) { return this.findingSteps(f, this.findObject(this.findingKey(f))); }

  // Disabled by Housekeeper and waited long enough: the entity may be removed now.
  quarantineRipe(objectId) {
    const q = this.quarantineOf(objectId);
    return Boolean(q) && this.daysSince(q.since) >= (this.data?.meta?.quarantine_days ?? 14);
  }

  findingSteps(f, item) {
    const down = this.downEntityFinding(f), notProvided = item?.reason === "not_provided";
    const now = down && notProvided;
    // `now` is the step the page of the object puts first as the answer; the menu offers removing also for any unneeded entity
    // and for one that is down: the plan judges it (used, critical, noted as to keep) and blocks what must stay. One that is
    // down and still enabled is removed only after its quarantine; until then removing is no step, disabling is.
    const ripe = down && !notProvided && this.quarantineRipe(f.object_id);
    return { now, remove: this.removableFinding(f) || (down && notProvided) || ripe, disable: ((down && !notProvided) || this.staleAutomation(f)) && item?.status !== "disabled", replace: down };
  }

  // A reference to an entity that is gone: the entity can be replaced by another, with the first suggestion filled in when there is one.
  brokenEntityFinding(f) {
    return Boolean(f) && !f.ignored && !this.byHandGone(f) && f.classification === "broken_reference" && (f.rule_id.endsWith("_entity") || Boolean(this.trackerGone(f))) && String(f.affected_object || "").includes(".");
  }

  // What an object note does for a finding: it keeps an outage quiet (the kinds of finding marks.py hides), and for any other
  // finding it only protects the object from the cleanup ("do not delete").
  markQuiet(f) { return ["config_entry.not_loaded", "config_entry.reauth", "device.down", "app.stopped_in_use"].includes(f.rule_id) || ["unavailable", "unknown", "stale"].includes(f.classification); }

  // "Fix" only where there is something to repair; for an outage and for what is superfluous the button asks what to do.
  fixLabelKey(f) { return ["down", "unneeded"].includes(this.findingTopic(f)) ? "fixRowOutage" : "fixRowOpen"; }

  markEffect(findings) { return this.t([].concat(findings).some(f => this.markQuiet(f)) ? "markEffectQuiet" : "markEffectKeep"); }

  // Where a decided finding stands: the person's own decision (the way back and a change), or hidden by a note,
  // a rule, a setting or a label (the way to it).
  statusActions(f) {
    const key = this.esc(f.key), e = (icon, label, attr) => ({ icon, label, attr, sub: "" });
    const owner = this.markOwner(f);
    return f.ignored_by === "mark" && owner ? [e(FSEL_ICONS.mark, "hiddenMarkOpen", `data-object="${this.esc(owner)}"`), MARK_TYPES.includes(owner.split(":")[0]) ? e("mdi:bookmark-remove-outline", "fselMarkClear", `data-mark-clear="${this.esc(owner)}"`) : null].filter(Boolean)
      : f.ignored_by === "rule" && f.ignore_rule?.id ? [e(FSEL_ICONS.exc, "hiddenRuleOpen", `data-exc-goto="${this.esc(f.ignore_rule.id)}"`)]
      : f.ignored_by === "pattern" ? [e("mdi:cog-outline", "hiddenSettingOpen", 'data-jump="settings" data-jump-tab="scan"')]
      : f.ignored_by === "label" ? [{ ...e("mdi:open-in-new", "hiddenObjectOpen", `data-object="${this.esc(this.findingKey(f))}"`), sub: this.t("hiddenLabelHow") }]
      : [e("mdi:eye-outline", "showFinding", `data-ignore="${key}" data-ignore-value="0"`), e(FSEL_ICONS.status, "fselStatusChange", `data-decide-open="${key}" data-decide-preset="${f.ignore_info?.kind || "ignore"}"`)];
  }

  // The same as buttons, on a page of the object itself: no button that only opens that page.
  decidedButtons(f) {
    if (f.ignored_by === "label") return `<small class="factnote">${this.t("hiddenLabelHow")}</small>`;
    const list = this.statusActions(f).filter(a => a.label !== "hiddenObjectOpen");
    return list.length ? `<div class="fbtns">${list.map(a => `<button type="button" class="btn" ${a.attr}><ha-icon icon="${a.icon}"></ha-icon>${this.t(a.label)}</button>`).join("")}</div>` : "";
  }

  // The groups of the actions on a finding, in one fixed order for the row menu, the head of an object and the selection bar:
  // solve (a plan), decide (status, note, rule), record (label, logbook), go to. Each entry is {icon, label, attr, sub};
  // a group without an entry is left out, and the groups are told apart by a separator.
  // compact is the menu of a row: one way to the page Fix ("Edit …", fix or decide there) and "Later (30 days)" as one click.
  findingActionGroups(f, compact = false) {
    const key = this.esc(f.key);
    const e = (icon, label, attr, sub = "") => ({ icon, label, attr, sub });
    const owner = f.ignored ? this.markOwner(f) : null;
    const objectKey = this.findingKey(f), object = this.findObject(objectKey);
    const plan = this.planSub();
    const steps = this.findingSteps(f, object);
    const solve = f.ignored ? [] : [
      e("mdi:wrench-outline", this.fixLabelKey(f), `data-fix-open="${key}"`, this.t(this.deletableAutomation(f) ? "fixRowSubDelete" : "fixRowSub")),
      steps.remove ? e("mdi:delete-outline", "actRemove", `data-find-remove="${this.esc(f.object_id)}"`, plan) : null,
      this.brokenEntityFinding(f) ? e("mdi:swap-horizontal", "actReplaceThis", `data-act-replace="${this.esc(f.affected_object)}"${f.suggestions?.[0] ? ` data-repl-new="${this.esc(f.suggestions[0])}"` : ""}`, f.suggestions?.[0] ? `${f.affected_object} → ${f.suggestions[0]}` : f.affected_object) : null,
      steps.disable && !this.staleAutomation(f) ? e("mdi:cancel", "actDisable", `data-find-disable="${this.esc(f.object_id)}"`, this.downEntityFinding(f) && !this.fcReadOnly() ? this.t("actDisableThenRemove", { days: this.formatNumber(this.data?.meta?.quarantine_days ?? 14) }) : plan) : null,
      steps.replace ? e("mdi:swap-horizontal", "actReplaceThis", `data-act-replace="${this.esc(f.object_id)}"`) : null,
    ];
    // Due again: keep it so (for what was meant to be so) or push it out once more, before the usual status.
    const due = f.resurfaced && f.due_info ? [f.due_info.kind === "keep" ? e("mdi:check", "dueKeepOn", `data-due-keep="${key}"`, this.t("dueKeepOnSub")) : null, e("mdi:clock-outline", "dueLater", `data-decide-open="${key}" data-decide-preset="snooze"`, this.t("dueLaterSub"))] : [];
    const status = !f.ignored ? [e(FSEL_ICONS.status, "actHide", `data-decide-open="${key}" data-decide-preset="keep"`, this.t("actHideSub"))] : this.statusActions(f);
    // The note is a field of "Decide …"; on its own only where the finding has no way to that form (hidden by a note, a rule or a label).
    const decides = status.some(a => /data-decide-open=/.test(a.attr));
    const about = [
      !decides && object && MARK_TYPES.includes(object.object_type) && !object.mark ? e(FSEL_ICONS.mark, "actMark", `data-watch-mark="${this.esc(objectKey)}"`, [this.t("markWanted"), this.markEffect(f), object.object_type === "device" ? this.t("markOnDeviceSub", { name: object.name || object.object_id }) : ""].filter(Boolean).join(" · ")) : null,
    ];
    if (!f.ignored && f.rule_id === "device.not_seen" && object?.mark) about.push(e("mdi:clock-plus-outline", "markWaitMore", `data-mark-wait="${this.esc(objectKey)}"`), e("mdi:bookmark-remove-outline", "fselMarkClear", `data-mark-clear="${this.esc(objectKey)}"`));
    const ha = LABEL_TYPES.includes(object?.object_type) && f.classification !== "broken_reference" ? [e(FSEL_ICONS.label, "fselLabel", `data-row-label="${key}"`, this.t("changesHa"))] : [];
    const note = [e("mdi:notebook-edit-outline", "findingNote", `data-finding-note="${key}"`, this.t("findingNoteSub"))];
    // The row itself is one button, so the twin of a duplicate is opened from here.
    const go = [
      f.rule_id.startsWith("entity.") && this.canMoreInfo(f.object_id) ? e("mdi:information-outline", "openEntity", `data-more-info="${this.esc(f.object_id)}"`) : null,
      f.rule_id === "entity.possible_duplicate" && f.affected_object && this.findObject(`entity:${f.affected_object}`) ? e("mdi:open-in-new", "openTwin", `data-object="entity:${this.esc(f.affected_object)}"`) : null,
    ];
    if (compact && !f.ignored) {
      // A due finding has "Postpone again …" already; the 30 days in one click would be a second "later" beside it.
      const quick = [e("mdi:wrench-outline", "actEdit", `data-fix-open="${key}"`, this.t(this.deletableAutomation(f) ? "fixRowSubDelete" : "actEditSub")), due.length ? null : e("mdi:clock-outline", "actLater30", `data-quick-later="${key}"`, this.t("actLater30Sub"))];
      // A due finding keeps its two answers ahead of everything else: keep it so once more, or set a new time.
      const target = this.sharedTarget(f);
      if (target) quick.splice(1, 0, { ...e("mdi:wrench-outline", "fixAllOpen", `data-fix-all="${this.esc(target.id)}"`, this.problemTitle(f)), vars: { n: this.formatNumber(target.total_followers) } });
      return [due, quick, about.filter(a => a && a.label !== "actMark"), [...ha, ...note], go].map(g => g.filter(Boolean)).filter(g => g.length);
    }
    return [solve, [...due, ...status, ...about], [...ha, ...note], go].map(g => g.filter(Boolean)).filter(g => g.length);
  }

  // "Unknown is normal here": a rule narrowed to unknown, offered when every open finding given is an unknown entity
  // whose object takes a rule. With `item` it is a menu line, without it an entry of findingActionGroups.
  unknownRuleFits(list) {
    const open = list.filter(f => !f.ignored);
    return open.length > 0 && open.every(f => { const o = this.findObject(this.findingKey(f)); return f.rule_id === "entity.state_unknown" && Boolean(o && this.excTargetOf(o)); });
  }

  unknownRuleItem(list, item = null) {
    const open = list.filter(f => !f.ignored);
    if (!this.unknownRuleFits(list)) return item ? "" : null;
    const attr = `data-exc-unknown="${this.esc(open[0].key)}"${open.length > 1 ? ` data-keys="${this.esc(JSON.stringify(open.map(f => f.key)))}"` : ""}`;
    return item ? item(FSEL_ICONS.exc, "excUnknownFor", attr, this.t("excUnknownSub")) : { icon: FSEL_ICONS.exc, label: "excUnknownFor", attr, sub: this.t("excUnknownSub") };
  }

  // One entry of such a group as a line of a menu.
  actionMenuItem(a) {
    return `<button type="button" class="menuitem" ${a.attr}><ha-icon icon="${a.icon}"></ha-icon>${a.sub ? `<span>${this.t(a.label, a.vars)}<small>${this.esc(a.sub)}</small></span>` : this.t(a.label, a.vars)}</button>`;
  }

  rowMenu(f) {
    if (!f) return "";
    const groups = this.findingActionGroups(f, true).map(g => g.map(a => this.actionMenuItem(a)).join("")).join('<hr class="menusep">');
    return `<details class="rowmenu"><summary aria-label="${this.esc(this.t("rowMenu"))}"><ha-icon icon="mdi:dots-vertical"></ha-icon></summary><div class="menupop">${groups}</div></details>`;
  }

  // The object a mark that hides a finding sits on: the object itself, its device or the integration above it.
  markOwner(f) {
    const m = f.mark;
    if (!m) return "";
    const owner = (this.data?.objects || []).find(o => o.mark && o.mark.at === m.at && o.mark.kind === m.kind);
    return owner ? `${owner.object_type}:${owner.object_id}` : "";
  }

  // Why a finding is hidden, as the row says it: by its own status, a mark, an exception rule or the label.
  hiddenWhy(f) {
    const by = ["mark", "rule", "label", "pattern"].includes(f.ignored_by) ? f.ignored_by : "user";
    const text = by === "mark" ? this.markLine(f.mark) : by === "rule" ? this.findingRuleLine(f) : by === "label" ? "housekeeper_ignore" : by === "pattern" ? this.t("hiddenPatternWhy", { n: f.follows_device?.returns || 2 }) : this.decisionLabel(f);
    return `<span class="pill mute">${this.t(`hiddenBy_${by}`)}</span> ${this.esc(text)}`;
  }

  // The menu of a cause: that of its own finding, or that of its object when it has none. A device that is down completely
  // is the object of its own finding, so the mark lands on the device and covers all its entities.
  causeMenu(c, own) {
    const link = `${c.object_type}:${c.object_id}`;
    const canMark = c.kind === "device_down" && this.findObject(link) && !this.findObject(link).mark;
    if (own) return this.rowMenu(own);
    return canMark ? this.objectMenu(link) : "";
  }

  // The menu of an object that is not a finding (the watch lists such objects): the same shape as the menu of a finding row, with what applies to an object.
  // The same groups as the menu of a finding, for the head of an object: decide (all findings of the group, when it has a group), the object
  // (note, exception rule), Home Assistant (label for the findings of the group), write down, go to.
  objectMenu(key, canMark = true, open = false, group = null) {
    const k = this.esc(key), object = this.findObject(key), list = group?.list || [];
    const item = (icon, label, attr, sub = "") => this.actionMenuItem({ icon, label, attr, sub });
    const labels = list.filter(f => LABEL_TYPES.includes(this.findObject(this.findingKey(f))?.object_type) && f.classification !== "broken_reference").length;
    const pick = kind => `data-group-state="${kind}" data-group-id="${this.esc(group?.id || "")}"`;
    // Note and rule are fields of "Decide …"; an object without findings has only these ways to them.
    const groups = [
      [
        list.length ? item("mdi:wrench-outline", "actEdit", pick("status"), this.t(list.length === 1 ? "actDecideSub1" : "actDecideSub", { n: this.formatNumber(list.length) })) : "",
        canMark && !list.length ? item(FSEL_ICONS.mark, "actMark", `data-watch-mark="${k}"`, [this.t("markWanted"), list.length ? this.markEffect(list) : ""].filter(Boolean).join(" · ")) : "",
        !list.length && object && this.excTargetOf(object) ? item(FSEL_ICONS.exc, "excCreate", `data-exc-for="${k}"`, this.t("actRuleSub1")) : "",
      ],
      [labels ? item(FSEL_ICONS.label, "fselLabel", pick("label"), this.t("changesHa")) : "", item("mdi:notebook-edit-outline", "findingNote", `data-object-note="${k}"`, this.t("findingNoteSub"))],
      open && object ? [item("mdi:open-in-new", "hiddenObjectOpen", `data-object="${k}"`)] : [],
    ].map(g => g.filter(Boolean).join("")).filter(Boolean).join('<hr class="menusep">');
    return `<details class="rowmenu"><summary aria-label="${this.esc(this.t("rowMenu"))}"><ha-icon icon="mdi:dots-vertical"></ha-icon></summary><div class="menupop">${groups}</div></details>`;
  }

  rowDecide(f) {
    if (!f || this.findingsListShown()) return "";  // the list opens no form under a row: deciding happens on the page Fix
    if (this.decide && this.decide.key === f.key) return `<div class="pad">${this.decisionSegment([f.key], "finding")}${this.decideForm(f)}</div>`;
    // The note of the object opens under its first open finding, unless its own page shows the form.
    const m = this.markForm;
    const home = m?.at || m?.key, here = this.view === "fix" && this.fixKey === f.key;  // the page Fix shows it under its own finding
    if (!m || this.selected && this.objectKey(this.selected) === home || this.findingKey(f) !== home) return "";
    if (!here && (this.data.findings.find(x => this.findingKey(x) === home) || f).key !== f.key) return "";
    const keys = m.keys || this.data.findings.filter(x => this.findingKey(x) === home && (!x.ignored || x.ignored_by === "user")).map(x => x.key);
    return `<div class="pad">${this.decisionSegment(keys, "object")}</div>${this.markFormHtml(m, m.key, this.unknownTile(keys, false))}`;
  }

  causeEntry(c) {
    const total = this.causeTotal(c), link = `${c.object_type}:${c.object_id}`;
    const title = this.esc(this.causeTitle(c)), own1 = c.finding_key && this.data.findings.find(x => x.key === c.finding_key);
    const sub = [total && c.kind !== "device_down" ? this.tCount("causeExplains", total) : "", this.causeShort(c)].filter(Boolean).join(" · ");
    if (!total) return `<div class="rowwrap">${this.causeBox(c)}<button class="row rel" data-object="${this.esc(link)}">${this.tile(c.object_type, "red")}<span class="row-text"><strong>${title}</strong><small>${this.esc(sub)}</small></span>${this.kindChip(this.t("chip_outage"))}${this.impactChip(this.levelOf(c))}</button>${this.causeMenu(c, own1)}</div>${this.rowDecide(own1)}`;
    return this.fold(`cause_${c.id}`, { tone: "red", title, sub, pill: this.tCount("causeFollowers", total) }, this.causeChildren(c), false);
  }

  causeChildren(c, includeOwn = true) {
    const link = `${c.object_type}:${c.object_id}`, own1 = c.finding_key && this.data.findings.find(x => x.key === c.finding_key);
    const byId = id => this.causeList().find(x => x.id === id);
    const own = !includeOwn || c.virtual ? "" : `<div class="rowwrap">${this.causeBox(c)}<button class="row" data-object="${this.esc(link)}">${this.tile(c.object_type, "red")}<span class="row-text"><strong>${this.esc(c.name)}</strong></span>${this.kindChip(this.t("chip_outage"))}${this.impactChip(own1 ? this.levelOf(own1) : "")}</button>${this.causeMenu(c, own1)}</div>${this.rowDecide(own1)}`;
    const below = (c.child_ids || []).map(byId).filter(Boolean).map(x => this.causeEntry(x)).join("");
    const followers = (this.data.findings || []).filter(f => f.cause_id === c.id && !f.ignored && !CAUSE_OWN_RULES.includes(f.rule_id));
    const pg = this.paginate(`cause_${c.id}`, followers.map(f => this.findingRow(f)));
    const parts = `${below}${pg.rows.join("")}${pg.footer}`;
    return `${own}${parts ? `<div class="kids">${parts}</div>` : ""}`;
  }

  // The entries of the overview: by impact, a chain once at its top. A target missing at several places is one row, so it
  // does not fill the short list; missing at one, its object stands there, as in the findings list.
  findingEntries() {
    const single = c => c.virtual && c.follower_count < 2;
    const score = e => e.cause ? this.levelRank(e.cause) * 10 + (IMPACT_RANK[e.cause.impact] ?? 0) + 0.5 + Math.min(this.causeTotal(e.cause), 999) / 2000 : this.impactScore(e.finding);
    return [...this.causeEntries().filter(c => !single(c)).map(cause => ({ cause })), ...this.sortedFindings().filter(f => !f.cause_id || single(this.causeById(f.cause_id) || {})).map(finding => ({ finding }))].sort((a, b) => score(b) - score(a));
  }

  // A cause as a compact row of the overview: the counter says how many findings it explains.
  overviewCause(c) {
    // The level stands as a chip at the right, like on a finding row, not again in the text.
    const total = this.causeTotal(c), sub = [this.causeCounts(c), this.causeLine({ ...c, impact: null })].filter(Boolean).join(" · ");
    // A missing target has no page of its own: its row opens the findings filtered to it and what it explains.
    const target = c.virtual ? `data-jump="findingsNav" data-jump-cause="${this.esc(c.id)}"` : `data-object="${this.esc(`${c.object_type}:${c.object_id}`)}"`;
    const down = c.kind === "integration_down" && !c.virtual && c.object_type === "config_entry";
    const hint = down && this.apWouldPause(c.object_id) ? this.t("apWouldPause") : "", act = down && this.apPausedItem(c.object_id) ? this.apRowAction(c.object_id, "not_loaded") : "", menu = down ? this.apRowMenu(c.object_id) : "";
    const row = `<button class="row rel" ${target}>${this.tile(c.object_type, "red")}<span class="row-text"><strong>${this.esc(this.causeTitle(c))}</strong><small>${this.esc(sub)}</small>${hint ? `<small class="aphint">${this.esc(hint)}</small>` : ""}</span>${this.impactChip(this.levelOf(c))}${total && !c.virtual ? `<span class="pill red">${this.esc(this.tCount("causeFollowers", total))}</span>` : ""}</button>`;
    return `<div class="rowwrap">${row}${act ? `<span class="apact">${act}</span>` : ""}${menu || '<span class="rowmenu rowslot"></span>'}</div>`;
  }

  // A single finding as a plain row of the overview: it opens the object; deciding and selecting happen on the Findings page.
  // The overview says what the finding is in words and since when; where in a config it sits stays on the Findings page.
  overviewFinding(finding) {
    const { key, object, title } = this.findingRowContent(finding);
    const what = this.esc(object?.reason && !finding.affected_object ? this.t(object.reason) : this.findingTitle(finding));
    const since = finding.first_detected_at ? this.esc(this.t("ovFoundAt", { age: this.relTime(finding.first_detected_at) })) : "";
    const row = `<button class="row" data-object="${this.esc(key)}">${this.tile(object?.object_type || "entity", this.tone(finding.classification))}<span class="row-text"><strong>${this.esc(title)}</strong><small>${[what, since].filter(Boolean).join(" · ")}</small></span>${this.impactChip(this.levelOf(finding))}</button>`;
    return `<div class="rowwrap">${row}<span class="rowmenu rowslot"></span></div>`;
  }

  // Only in the flat view: "Follow-up of Integration Cloud" next to a finding that a cause explains.
  followOf(f) {
    if (!this.showFollowers) return "";
    const own = this.causeById(f.cause_id), c = this.isFollowUp(f) ? (CAUSE_OWN_RULES.includes(f.rule_id) ? this.causeById(own?.parent_id) : own) : null;
    return c && !c.virtual ? ` · ${this.esc(this.t("causeFollowOf", { name: c.name }))}` : "";
  }

  // The number the findings are counted by: every chain of outages once, at its top, and every finding without an outage behind it; the follow-up findings of an outage are not counted again.
  // A quiet outage (info, low) is on the findings page only: not in the overview counts, not in what is new.
  // How urgent an entry is (urgency.py): "watch" while Housekeeper still waits, otherwise now, soon or whenever.
  // A snapshot from before the urgency (until the first scan after an update) is read from its impact.
  levelOf(x) {
    if (!x) return "";
    if (x.urgency === undefined) {
      if ((OUTAGE_RULES.includes(x.rule_id) || (x.kind && !x.virtual)) && ["info", "low"].includes(x.impact)) return "watch";
      return { high: "now", medium: "soon", low: "whenever", info: "whenever" }[x.impact] || "";
    }
    // A cause is watched while its own outage is, but it carries the urgency of what hangs on it and is not watched.
    if (x.kind && x.watching && x.urgency && x.urgency !== "none") return x.urgency;
    return x.watching ? "watch" : x.urgency;
  }

  levelRank(x) { return URGENCY_RANK[this.levelOf(x)] ?? 0; }

  isQuiet(f) { return this.levelOf(f) === "watch"; }

  quietCause(c) { return !c.virtual && this.levelOf(c) === "watch"; }

  // A finding of the view "Quiet": a quiet outage, or a quiet follow-up of a chain whose top cause is quiet. One that
  // is due again or in work asks for attention and stays open.
  isQuietFinding(f) {
    if (f.ignored || f.resurfaced || this.inWork(f)) return false;
    if (this.isQuiet(f)) return true;
    if (f.urgency !== undefined) return false; // each finding knows whether it is watched; the chain is read only for old snapshots
    let c = f.cause_id ? this.causeById(f.cause_id) : null;
    for (let n = 0; c?.parent_id && n < 20; n++) c = this.causeById(c.parent_id);
    return Boolean(c && this.quietCause(c));
  }

  quietCount() { return this.data.findings.filter(f => this.isQuietFinding(f)).length; }

  // A quiet entry its integration no longer provides: decided once, on the tab "No longer provided" of the cleanup.
  isLeftover(f) { return !f.ignored && !f.resurfaced && f.rule_id === "entity.not_provided" && ["info", "low"].includes(f.impact) && !this.inWork(f); }

  leftoverCount() { return this.data.findings.filter(f => this.isLeftover(f)).length; }

  // Open, but shown in a place of its own and not under "Open".
  isAside(f) { return this.isQuietFinding(f) || this.isLeftover(f); }

  openFindings() { return this.data.findings.filter(f => !f.ignored && !this.isAside(f)); }

  // Why a finding is quiet, said in its row.
  quietWhy(f) { return f.watch_until ? this.watchUntilText(f.watch_until) : this.t("quietWhyFollow"); }

  // How long Housekeeper waits; once the time is past, the scan that rates it is just due.
  watchUntilText(at) { return Date.parse(at) <= Date.now() ? this.t("watchDue") : this.t("watchUntil", { time: this.watchTime(at) }); }

  // When the wait ends: the time today, otherwise the day and the time.
  watchTime(at) {
    const d = new Date(at), today = new Date().toDateString() === d.toDateString();
    return today ? d.toLocaleTimeString(this.lang, { hour: "2-digit", minute: "2-digit" }) : d.toLocaleString(this.lang, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  }

  // "Look now" in the menu: the entries of the list that call for you now, a chain once.
  // A follow-up of an outage that has a finding of its own: it counts with that outage, not as an entry of its own.
  // While the cause itself is only watched, its follow-ups stand on their own (as in the stages of the cleanup).
  isFollowerEntry(f) { return Boolean(this.chainHead(f)); }

  // The topmost cause a finding counts with: its own or one further up that has a finding and is not only watched.
  // So a device under an integration that does not load is no entry of its own, and a chain counts once.
  chainHead(f) {
    let head = null;
    for (let c = f.cause_id && this.causeById(f.cause_id), n = 0; c && n < 20; c = this.causeById(c.parent_id), n++) if (c.finding_key && c.finding_key !== f.key && !c.watching) head = c;
    return head;
  }

  // Everything that hangs below a cause: its follow-ups, and the causes under it with theirs.
  chainKeys(c, depth = 0) {
    const below = depth < 20 ? (c.child_ids || []).map(id => this.causeById(id)).filter(Boolean).flatMap(k => [...(k.finding_key ? [k.finding_key] : []), ...this.chainKeys(k, depth + 1)]) : [];
    return [...(c.follower_keys || []), ...below];
  }

  // The level of the entry a finding belongs to: a follow-up goes with the finding of its cause, as the tabs count it.
  // A watched finding that is open anyway (in work, due again) counts by its urgency, so every open entry has a tab.
  entryLevel(f) {
    const head = this.chainHead(f), own = head ? this.findingByKey(head.finding_key) || f : f;
    const level = this.levelOf(own);
    return level === "watch" ? own.urgency || "whenever" : level;
  }

  // The level a row shows: a watched finding that is open anyway (due again, in work) shows its urgency, as it is counted.
  rowLevel(f) {
    const level = this.levelOf(f);
    if (level !== "watch" || f.ignored || !(f.resurfaced || this.inWork(f))) return level;
    return f.urgency && f.urgency !== "none" ? f.urgency : "whenever";
  }

  // The entries of "Open": a chain once, at the finding of its cause.
  entryTotal() { return this.openFindings().filter(f => !this.isFollowerEntry(f)).length; }

  nowCount() { return this.levelCount("now"); }
  // Every open entry of the list of findings, whatever its level: the number beside the page in the menu.
  findingsTotal() { return ["now", "soon", "whenever"].reduce((sum, l) => sum + this.levelCount(l), 0); }

  // What Housekeeper advises for a row, in a few words: the wait while it watches, otherwise the answer it recommends.
  rowAdvice(f) {
    if (f.ignored) return "";
    if (f.watching && f.watch_until) return this.watchUntilText(f.watch_until);
    if (f.battery_hint) return this.t("rowAdvice", { what: this.t("batteryChange") });
    // What is left over is no fault: it is decided in Cleanup, and "Fix" would promise a repair.
    if (this.findingTopic(f) === "unneeded") return "";
    // Asked for every row of every render: kept per finding until the data or a decision changes.
    const id = `${this.data?.meta?.scanned_at}|${this._rev}|${this.lang}${TEXT[this.lang] ? "+" : ""}|${this.autoPause ? (this.autoPause.pausable || []).length : "-"}`;
    if (this._adviceFor !== id || this._adviceData !== this.data || this._advicePause !== this.autoPause) { this._adviceFor = id; this._adviceData = this.data; this._advicePause = this.autoPause; this._advice = new Map(); }
    if (this._advice.has(f.key)) return this._advice.get(f.key);
    let text = "";
    try {
      const rec = this.fcRecCard(f, this.findingKey(f)), way = rec?.act === "fix" && !rec.way ? this.rowWay(f) : null;
      const what = way === null ? (rec?.head || "").replace(/[.。]$/, "") : way && this.t(`fixWay_${way}`);
      text = what ? this.t("rowAdvice", { what }) : "";
    } catch (_) { text = ""; }
    this._advice.set(f.key, text);
    return text;
  }

  // "Fix" names no way, so the row names the one the page Fix recommends (fix_ways.py); "" where there is none to name.
  rowWay(f) {
    const [domain, kind] = f.rule_id.split(".missing_");
    if (this.settingsGone(f)) return "open_settings";
    if (this.trackerGone(f)) return this.byHandGone(f) ? "person_yaml" : "replace_tracker";
    if (this.looseGone(f)) return LOOSE_RULES[f.rule_id];
    if (domain === "nodered_flow") return "edit_nodered";
    if (this.cardGone(f)) return this.cardGone(f).reason === "unregistered" ? "add_resource" : this.cardGone(f).store ? "install_card" : "remove_card";
    if (f.classification === "broken_reference") {
      if (kind === "service") return domain !== "dashboard" || f.evidence?.[0]?.rewritable ? "replace_action" : "open_editor";
      return f.affected_object && (kind === "entity" || ["area", "floor", "label"].includes(kind) && ["automation", "script", "scene", "dashboard"].includes(domain)) ? "replace_target" : "open_editor";
    }
    if (this.fixDead(f)) return this.fixDeadWay(f);
    if (f.topic === "failing_automations") return f.cause_id ? "fix_cause" : "open_editor";
    if (f.rule_id === "config_entry.reauth") return "reauth";
    if (f.rule_id === "app.stopped_in_use") return "start_app";
    if (f.rule_id === "device.mqtt_silent") return "check_mqtt";
    if (f.rule_id === "config_entry.not_loaded") {
      const state = f.evidence?.[0]?.kind;
      return ["setup_retry", "setup_in_progress", "paused"].includes(state) ? "wait" : ["migration_error", "failed_unload"].includes(state) ? "restart_or_update" : "reload";
    }
    const obj = this.findObject(this.findingKey(f));
    return obj && this.fixItems(obj, this.findingKey(f)).items.some(it => it.attr.startsWith("data-act-reload")) ? "reload" : "";
  }

  // Why an entry has its level, in one line: what hangs on it, and whether it is a guess.
  reachLine(f) {
    if (f.reach === undefined) return ""; // a snapshot from before the urgency
    const floor = ["config_entry.not_loaded", "config_entry.reauth", "app.stopped_in_use"].includes(f.rule_id) && f.urgency === "soon" && ["none", undefined].includes(f.reach);
    // Seen only by a voice assistant: say so, rather than the general "on a dashboard or used by something off".
    const facts = new Set((f.impact_facts || []).map(x => x.fact));
    const reach = f.reach === "visible" && facts.has("voice") && !facts.has("on_dashboards") ? "reach_voice" : `reach_${f.reach || "none"}`;
    const battery = !f.battery_hint ? "" : f.battery_hint.level == null ? this.t("batteryHintLow") : this.t("batteryHint", { level: this.formatNumber(f.battery_hint.level) });
    return [this.looseReach(f) || this.t(floor ? "reachFloor" : reach), battery, f.guess ? this.t("levelGuess") : ""].filter(Boolean).join(" · ");
  }

  // What the length of an outage means now: Housekeeper still waits, or it is off for so long that it is likely on purpose.
  waitLine(f, hours) {
    if (f.watching && f.watch_until) {
      const until = this.watchUntilText(f.watch_until), learned = f.waits_longer && f.after_start;
      return learned ? `${until} ${this.t("watchAfterStart", { n: learned.returns, span: this.spanText(learned.longest / 3600) })}` : until;
    }
    if (f.long_off && hours !== null) return this.t("longOff", { span: this.spanText(hours) });
    return "";
  }

  // Every finding that asks for attention, the follow-ups of an outage too: the unit of the tiles, the list head, "Open" and the menu.
  findingTotal() { return this.openFindings().length; }

  followerCount() { return this.data.findings.filter(f => !f.ignored && this.isFollowUp(f)).length; }
}
Object.assign(TEXT.de, {
  causesTitle: "Ausfälle",
  cause_device_partial: "Das Gerät ist aktiv, aber nicht alle Entitäten liefern Werte. Ohne Wert: {n} von {m}.",
  cause_device_novalue: "Alle {n} Entitäten des Geräts haben seit {span} keinen Wert mehr. Meist ist das Gerät im Standby oder ausgeschaltet.", hint_device_novalue: "Ist das gewollt, hält eine Objekt-Notiz „Soll offline sein“ am Gerät es fest; dann meldet Housekeeper weder das Gerät noch seine Entitäten.", devAllNoValue: "alle {n} ohne Wert", noValue: "Ohne Wert", sumRiskOutage: "Beim Entfernen (nicht der Ausfall)", cause_device_unavailable: "Alle {n} Entitäten des Geräts sind seit {span} nicht verfügbar. Das Gerät ist registriert, liefert aber keine Werte.", hint_device_unavailable: "Prüfen, ob das Gerät erreichbar ist (Strom, Netzwerk, Cloud-Verbindung), und die Integration neu laden.", devAllDown: "alle {n} nicht verfügbar", causeNone: "keine Entität betroffen", outageIntegrations: "{n} Integrationen", outageIntegrations1: "1 Integration", outageDevices: "{n} Geräte", outageDevices1: "1 Gerät",
  logTitle: "Im HA-Log", logLine: "Im HA-Log: {what}, zuletzt {when}", logLevel_warning: "{n}× Warnung", logLevel_error: "{n}× Fehler", logLevel_critical: "{n}× kritischer Fehler",
  cause_integration_down: "Integration {name} ist nicht geladen", cause_device_down: "Gerät {name} ist ganz ausgefallen", cause_device_down_for: "Gerät {name} ist seit {span} aus", ratingWhat: "Was ist los?", outageHeadline: "Seit {span} aus.", ratingUrgency: "Stufe", ratingMore: "Mehr zur Einstufung", fixRowOutage: "Was tun?", causeDeviceEntities: "{n} Entitäten dadurch nicht verfügbar", causeDeviceEntities1: "1 Entität dadurch nicht verfügbar", causeUnused: "von nichts genutzt",
  causeFollowers: "{n} Folgen", causeFollowers1: "1 Folge", causeExplains: "erklärt {n} weitere Befunde", causeExplains1: "erklärt 1 weiteren Befund", causeFollowOf: "Folge von {name}", withFollowers: "Nur Ursachen mit Folgen", viewGrouped: "Gruppiert", viewFlat: "Einzeln", viewLocked: "Mit einem Filter ist die Liste immer einzeln.", cause_app_down: "App {name} ist gestoppt", cause_entity_missing: "Entität {name} existiert nicht", cause_device_missing: "Gerät {name} existiert nicht", cause_area_missing: "Bereich {name} existiert nicht", causeUsers: "{n} Automationen, Skripte oder Dashboards verweisen darauf", causeBelow: "{n} Integrationen hängen vermutlich daran", outageApps: "{n} Apps", outageApps1: "1 App", outageTargets: "{n} fehlende Ziele", outageTargets1: "1 fehlendes Ziel", cause_service_missing: "Aktion {name} existiert nicht", cause_blueprint_missing: "Blueprint {name} existiert nicht", cause_floor_missing: "Etage {name} existiert nicht", cause_label_missing: "Label {name} existiert nicht", cause_tag_missing: "Tag {name} existiert nicht", causeCallers: "{n} Stellen rufen sie auf", outageServices: "{n} fehlende Aktionen", outageServices1: "1 fehlende Aktion", causeState: "Zustand: {state}", causeUses_automation: "{n} Automationen betroffen", causeUses_script: "{n} Skripte betroffen", causeUses_dashboard: "{n} Dashboards betroffen",
  findingsOfFollow: "davon {n} Folgen von Ausfällen", ogViewCountOf: "{m} Objekte mit {n} von {total} Befunden", ogViewCountOf1: "1 Objekt mit {n} von {total} Befunden", actOutages: "Ausfälle", ovFoundAt: "erkannt {age}", actOutagesOpen: "Weitere Ausfälle", actMissingTargets: "Fehlende Ziele",
});
Object.assign(TEXT.en, {
  causesTitle: "Outages",
  cause_device_partial: "The device is active, but not all entities deliver values. Without a value: {n} of {m}.",
  cause_device_novalue: "All {n} entities of the device have had no value for {span}. Usually the device is in standby or switched off.", hint_device_novalue: "If that is intended, an object note “Should be offline” on the device records it; then Housekeeper reports neither the device nor its entities.", devAllNoValue: "all {n} without a value", noValue: "No value", sumRiskOutage: "When removed (not the outage)", cause_device_unavailable: "All {n} entities of the device have been unavailable for {span}. The device is registered but delivers no values.", hint_device_unavailable: "Check that the device is reachable (power, network, cloud connection) and reload the integration.", devAllDown: "all {n} unavailable", causeNone: "no entity affected", outageIntegrations: "{n} integrations", outageIntegrations1: "1 integration", outageDevices: "{n} devices", outageDevices1: "1 device",
  logTitle: "In the HA log", logLine: "In the HA log: {what}, most recently {when}", logLevel_warning: "{n}× warning", logLevel_error: "{n}× error", logLevel_critical: "{n}× critical error",
  cause_integration_down: "Integration {name} is not loaded", cause_device_down: "Device {name} is down completely", cause_device_down_for: "Device {name} has been down for {span}", ratingWhat: "What is going on?", outageHeadline: "Down for {span}.", ratingUrgency: "Level", ratingMore: "More about the rating", fixRowOutage: "What to do?", causeDeviceEntities: "{n} entities unavailable because of it", causeDeviceEntities1: "1 entity unavailable because of it", causeUnused: "used by nothing",
  causeFollowers: "{n} follow-ups", causeFollowers1: "1 follow-up", causeExplains: "explains {n} more findings", causeExplains1: "explains 1 more finding", causeFollowOf: "Follow-up of {name}", withFollowers: "Only causes with follow-ups", viewGrouped: "Grouped", viewFlat: "One by one", viewLocked: "With a filter the list is always one by one.", cause_app_down: "App {name} is stopped", cause_entity_missing: "Entity {name} does not exist", cause_device_missing: "Device {name} does not exist", cause_area_missing: "Area {name} does not exist", causeUsers: "{n} automations, scripts or dashboards point to it", causeBelow: "{n} integrations probably depend on it", outageApps: "{n} apps", outageApps1: "1 app", outageTargets: "{n} missing targets", outageTargets1: "1 missing target", cause_service_missing: "Action {name} does not exist", cause_blueprint_missing: "Blueprint {name} does not exist", cause_floor_missing: "Floor {name} does not exist", cause_label_missing: "Label {name} does not exist", cause_tag_missing: "Tag {name} does not exist", causeCallers: "{n} places call it", outageServices: "{n} missing actions", outageServices1: "1 missing action", causeState: "State: {state}", causeUses_automation: "{n} automations affected", causeUses_script: "{n} scripts affected", causeUses_dashboard: "{n} dashboards affected",
  findingsOfFollow: "{n} of them follow-ups of outages", ogViewCountOf: "{m} objects with {n} of {total} findings", ogViewCountOf1: "1 object with {n} of {total} findings", actOutages: "Outages", ovFoundAt: "found {age}", actOutagesOpen: "Further outages", actMissingTargets: "Missing targets",
});

Object.assign(TEXT.de, { planCut: "{n} Einträge. Ein Plan nimmt höchstens {max}: dieser nimmt die ersten {max}, für die übrigen {rest} legst du danach einen weiteren an.", fixPickFirst: "Wähle zuerst, wodurch ersetzt werden soll.", hiddenLabelHow: "Entferne in Home Assistant das Label „housekeeper_ignore“, dann wird der Befund wieder gezeigt.", actPlanSubOff: "Nur Vorschau: Im Schutzmodus „{mode}“ führt Housekeeper nichts aus", actDisableThenRemove: "Nach {days} Tagen kannst du es entfernen" });
Object.assign(TEXT.en, { planCut: "{n} entries. A plan takes at most {max}: this one takes the first {max}, make another for the other {rest} afterwards.", fixPickFirst: "First choose what to replace it with.", hiddenLabelHow: "Remove the label “housekeeper_ignore” in Home Assistant and the finding is shown again.", actPlanSubOff: "Preview only: in protection mode “{mode}” Housekeeper runs nothing", actDisableThenRemove: "You can remove it after {days} days" });
