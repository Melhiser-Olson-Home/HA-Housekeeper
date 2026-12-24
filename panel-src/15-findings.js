Object.assign(TEXT.de, { statusFollows1: "diesen Befund und {n} Folgebefund", statusFollows: "diesen Befund und {n} Folgebefunde" });
Object.assign(TEXT.en, { statusFollows1: "this finding and {n} follow-up", statusFollows: "this finding and {n} follow-ups" });

Object.assign(TEXT.de, {
  rowUses: "Verwendet {target}. Das gibt es nicht mehr.", rowUsesAction: "Die {step}. Aktion verwendet {target}. Das gibt es nicht mehr.", rowUsesTrigger: "Der {step}. Auslöser verwendet {target}. Das gibt es nicht mehr.", rowUsesCondition: "Die {step}. Bedingung verwendet {target}. Das gibt es nicht mehr.", rowCalls: "Ruft {target} auf. Diese Aktion gibt es nicht.", rowCallsAction: "Die {step}. Aktion ruft {target} auf. Die gibt es nicht.",
});
Object.assign(TEXT.en, {
  rowUses: "Uses {target}, which no longer exists.", rowUsesAction: "Action {step} uses {target}, which no longer exists.", rowUsesTrigger: "Trigger {step} uses {target}, which no longer exists.", rowUsesCondition: "Condition {step} uses {target}, which no longer exists.", rowCalls: "Calls {target}, an action that does not exist.", rowCallsAction: "Action {step} calls {target}, an action that does not exist.",
});
// FindingsMixin: methods of the panel element, mixed into the class in 99-register.js.
class FindingsMixin {
  sortedFindings(includeIgnored = false) {
    const { plain } = this.collators();
    return this.data.findings.filter(f => includeIgnored || !f.ignored).sort((a, b) => (this.impactScore(b) - this.impactScore(a))
      || plain.compare(String(a.object_id), String(b.object_id)));
  }

  // The reason of a finding as the person sees it: an outage of an integration, otherwise its class (unused, broken reference …).
  // An outage is whatever starts a chain (integration not loaded or asking for a login, device down, app stopped);
  // what is left of "problem" then are automations and scripts that cannot work.
  findingReason(f) { return CAUSE_OWN_RULES.includes(f.rule_id) ? "outage" : f.classification; }
  reasonLabel(r) { return r.startsWith("topic:") ? this.t(`topic_${r.slice(6)}`) : r === "outage" ? this.t("chip_outage") : r === "problem" ? this.t("reasonProblem") : this.statusLabel(r); }
  // The tile filter: one reason (or rule), or a topic.
  findingTopic(f) { return f.topic || "unneeded"; }
  matchesFindingFilter(f, filter = this.findingFilter) { return filter.startsWith("topic:") ? this.findingTopic(f) === filter.slice(6) : this.findingReason(f) === filter || f.rule_id === filter; }
  reasonTone(r) { const tone = FAULT_REASONS.includes(r) ? "red" : this.tone(r); return tone === "red" ? "red" : tone === "warn" ? "warn" : "mute"; }

  // Impact first, then how sure the diagnosis is: the fraction keeps the certainty from outranking a level.
  impactScore(f) { return this.levelRank(f) * 10 + (IMPACT_RANK[f.impact] ?? 0) + (f.confidence || 0) / 2; }

  // The level and the facts behind it, as text: "High impact (critical · used by 3 automations)".
  impactLine(f, withFacts = true) {
    if (!f.impact) return "";
    const facts = withFacts ? (f.impact_facts || []).filter(x => x.fact !== "outage_age").map(x => this.t(`impactFact_${x.fact}`, { n: x.n ?? "", id: x.id ?? "", why: this.t(`impactWhy_${x.why}`) })) : [];
    const level = this.rowLevel(f);
    return `${level ? this.t(`level_${level}`) : ""}${facts.length ? ` (${facts.join(" · ")})` : ""}`;
  }

  // The entries of the findings list, as impact levels: every outage chain once at its top, every finding without a cause.
  // Followers are not entries of their own; hidden, known and snoozed findings do not count.
  entryLevels() {
    const top = this.causeList().filter(c => !c.parent_id).map(c => this.levelOf(c) || "none");
    const single = this.data.findings.filter(f => !f.ignored && !f.cause_id).map(f => this.levelOf(f) || "none");
    return [...top, ...single];
  }

  // The state of the house in points: the rated objects, minus the weight of each object that has a finding (look now 5,
  // when you get to it 2, can wait 1, being watched a half), scaled to 100 and never below 0. An object counts once, with its worst level;
  // the follow-ups of a cause are objects like any other and count with their own level. The colour does not come
  // from the number but from what is open: red while an urgent topic is, yellow while another topic or an object
  // with high or medium impact is, green otherwise. Maintenance (goals, reminders, quarantine) never colours it.
  health() {
    // As the inventory lists them: an automation, script or scene is one object, not also its registry entity.
    const objects = this.invObjects().filter(o => HEALTH_TYPES.includes(o.object_type));
    const base = objects.length;
    const known = new Set(objects.map(o => this.objectKey(o)));
    // The same number in every view: what it counts is fetched here, not only when the overview opens. The database
    // check stays out of it, because it reads the recorder and only runs once Maintenance is opened.
    this.ensureBackup?.(); this.ensureTrend?.();
    const open = this.todoItems().filter(i => i.key !== "db"), red = open.filter(i => i.tone === "red").length, tasks = open.length;
    const stateRed = open.filter(i => i.area === "state" && i.tone === "red").length;
    const worst = new Map(), order = ["watch", "whenever", "soon", "now"];
    const note = (key, level) => {
      if (!known.has(key) || !order.includes(level)) return;
      if (!worst.has(key) || order.indexOf(level) > order.indexOf(worst.get(key))) worst.set(key, level);
    };
    // A watched cause weighs as watched, as in the trend below the ring; its rated follow-ups count on their own.
    for (const c of this.causeList().filter(c => !c.parent_id)) note(`${c.object_type}:${c.object_id}`, c.watching ? "watch" : this.levelOf(c));
    for (const f of this.data.findings.filter(f => !f.ignored)) note(this.findingKey(f), this.levelOf(f));
    const levels = [...worst.values()];
    const lines = [...order].reverse().map(level => {
      const n = levels.filter(l => l === level).length;
      return { level, n, weight: HEALTH_WEIGHTS[level], points: Math.round(n * HEALTH_WEIGHTS[level] * 10) / 10 };
    }).filter(l => l.n);
    const load = Math.round(lines.reduce((sum, l) => sum + l.points, 0) * 10) / 10;
    // Rounded down, so that a house with a finding never reads 100.
    const percent = base > 0 ? Math.max(0, Math.floor(Math.round(1000 * (1 - load / base) * 1e6) / 1e6) / 10) : 100;
    const affected = levels.filter(l => HEALTH_WEIGHTS[l] > 0).length;
    const pending = open.some(i => i.area !== "care") || levels.includes("now") || levels.includes("soon");
    const tone = red ? "red" : pending ? "warn" : "ok";
    const label = tone === "ok" ? "healthGood" : tone === "warn" ? "healthCheck" : "healthBad";
    return { percent, tone, label, affected, base, tasks, red, later: tasks - red, load, lines, stateRed, entries: levels.length };
  }

  // `as`, for the grouped list: `problem` is a row below the head of its object, so it names what is wrong instead of the
  // object again; `own` is an object that is a single row, so it says what is wrong below its name; `follow` names the
  // outage a finding follows when it does not stand below it.
  findingRowContent(finding, inGroup = false, as = {}) {
    const key = this.findingKey(finding), object = this.findObject(key);
    const title = as.problem ? this.problemTitle(finding) : object?.name || finding.object_id;
    const missing = this.missingKind(finding);
    let subtitle = missing && (as.problem || (as.own && (this.findTech() || !/^(automation|script)\./.test(finding.rule_id))))
      ? [as.problem ? "" : this.textWithIdLink(this.problemTitle(finding), finding.affected_object), this.esc(this.findTech() ? this.placeText(finding, inGroup) : this.stepText(finding) || this.placeText(finding, inGroup)), this.esc(this.suggestText(finding))].filter(Boolean).join(" · ")
      : finding.rule_id === "entity.possible_duplicate"
      ? `${this.t("duplicateOf")} ${this.idLink(finding.affected_object)}`
      : ["automation.blocked", "automation.dead_actions", "script.dead_actions", "automation.dead_condition"].includes(finding.rule_id)
        ? (finding.evidence?.[0]?.entities || []).slice(0, 3).map(id => this.idLink(id)).join(", ") + ((finding.evidence?.[0]?.total || 0) > 3 ? " …" : "")
      : finding.rule_id === "automation.goal_missed"
        ? this.esc(this.goalLine(finding))
      : /\.(run_failing|never_ok)$/.test(finding.rule_id)
        ? this.esc(this.runLine(finding))
        : this.choiceGone(finding)
        ? this.esc(this.choiceLine(finding))
        : this.looseGone(finding)
        ? this.esc(this.looseLine(finding))
        : finding.rule_id === "entity.stale"
        ? this.esc(this.staleLine(finding))
        : finding.rule_id === "device.mqtt_silent"
        ? this.esc(this.mqttLine(finding))
        : !this.findTech() && finding.classification === "broken_reference" && finding.affected_object && /^(automation|script)\.missing_/.test(finding.rule_id)
        ? [this.brokenLine(finding), this.esc(this.suggestText(finding))].filter(Boolean).join(" · ")
        : finding.affected_object
          ? [this.idLink(finding.affected_object), this.esc(this.placeText(finding, inGroup)), this.esc(this.suggestText(finding))].filter(Boolean).join(" · ")
          : this.esc(object?.reason ? this.t(object.reason) : this.findingTitle(finding));
    if (as.problem && subtitle === this.esc(title)) subtitle = "";
    const notes = [this.sharedLink(finding), as.follow ? this.esc(this.t("causeFollowOf", { name: this.outageOf(finding).name })) : ""].filter(Boolean).join(" · ");
    subtitle = [subtitle, notes].filter(Boolean).join(" · ");
    const text = `${subtitle}${finding.ignored ? ` · ${this.hiddenWhy(finding)}` : ""}${finding.resurfaced ? ` · ${this.esc(this.dueLine(finding))}` : ""}${finding.work_expired ? ` · ${this.esc(this.t("workExpired", { date: this.formatDate(finding.work_expired.started_at) }))}` : ""}${finding.mark_outside_window ? ` · ${this.t("markOutside")}` : ""}<span class="fextra">${this.findingStatus === "quiet" ? ` · ${this.esc(this.quietWhy(finding))}` : ""}${this.statusTags(finding)}${this.followOf(finding)}${this.ownerNote(finding)}${this.oftenChip(finding)}</span>`;
    // A row that names the problem itself may have nothing before its notes: no separator and no empty line then.
    return { key, object, title, subtitle: subtitle ? text : text.replace(/^((?:<span class="fextra">)?) · /, "$1").replace(/^<span class="fextra"><\/span>$/, "") };
  }

  // What a broken reference misses ("entity", "area", ...), where one short sentence says it: "Entity sensor.x does not exist".
  missingKind(f) {
    const kind = f.rule_id.split(".missing_")[1];
    return f.affected_object && TEXT.en[`cause_${kind}_missing`] && !this.looseGone(f) && !this.cardGone(f) && !this.choiceGone(f) ? kind : "";
  }

  // What is wrong, as the title of a row below its object.
  problemTitle(f) { const kind = this.missingKind(f); return kind ? this.t(`cause_${kind}_missing`, { name: f.affected_object }) : this.findingTitle(f); }

  // The missing target of a finding that others miss too; undefined for one of its own.
  sharedTarget(f) { const c = f.cause_id && !f.ignored ? this.causeById(f.cause_id) : null; return c?.virtual && c.follower_count > 1 ? c : undefined; }

  // "also in 11 more": narrows the list to everything that misses the same.
  sharedLink(f) {
    const c = this.sharedTarget(f);
    if (!c || this.findingCause === c.id) return "";
    return `<span class="objlink sharedlink" data-jump="findingsNav" data-jump-cause="${this.esc(c.id)}" tabindex="0" role="link" title="${this.esc(this.t("sharedTargetHint"))}">${this.esc(this.t("sharedTarget", { n: this.formatNumber(c.follower_count - 1) }))}</span>`;
  }

  // pick = false outside the findings list: there is no bar for the actions on a selection there.
  findingRow(finding, inGroup = false, pick = true) {
    const { key, object, title, subtitle } = this.findingRowContent(finding, inGroup);
    const button = `<button class="row ${finding.ignored ? "dim" : ""}" data-object="${this.esc(key)}">${this.tile(object?.object_type || "entity", this.tone(finding.classification))}<span class="row-text"><strong>${this.esc(title)}</strong><small>${subtitle}${finding.first_detected_at ? `<span class="msince"> · ${this.t("sortSince")} ${this.formatDate(finding.first_detected_at)}</span>` : ""}</small></span>${this.kindChip(this.reasonLabel(this.findingReason(finding)))}${this.impactChip(this.levelOf(finding))}</button>`;
    return `<div class="rowwrap">${pick ? `<input type="checkbox" class="selbox" data-fsel="${this.esc(finding.key)}" ${this.findSel.has(finding.key) ? "checked" : ""} aria-label="${this.esc(title)}">` : ""}${button}${this.rowMenu(finding)}</div>${this.rowDecide(finding)}`;
  }

  // `body`: rows already rendered, as a grouped list pages them.
  findingsTable(items, body = null) {
    const st = this.lv.findings, header = (key, label, dir = "asc", cls = "") => {
      const on = st.sort === key;
      return `<th scope="col"${cls ? ` class="${cls}"` : ""} aria-sort="${on ? (st.dir === "desc" ? "descending" : "ascending") : "none"}"><button type="button" class="thbtn" data-lsort="findings|${key}|${dir}">${this.t(label)}${on ? ` <span aria-hidden="true">${st.dir === "desc" ? "↓" : "↑"}</span>` : ""}</button></th>`;
    };
    const idSort = `<button type="button" class="thbtn th-alt tech" data-lsort="findings|id|asc">${this.t("sortId")}${st.sort === "id" ? ` <span aria-hidden="true">${st.dir === "desc" ? "↓" : "↑"}</span>` : ""}</button>`;
    const head = `<thead><tr><th scope="col" class="selcol">${this.findHeadBox()}</th><th scope="col" aria-sort="${["name", "id"].includes(st.sort) ? (st.dir === "desc" ? "descending" : "ascending") : "none"}"><button type="button" class="thbtn" data-lsort="findings|name|asc">${this.t("sortName")}${st.sort === "name" ? ` <span aria-hidden="true">${st.dir === "desc" ? "↓" : "↑"}</span>` : ""}</button>${idSort}</th>${header("topic", "sortTopic", "asc", "tech")}${header("impact", "sortImpact", "desc")}${header("certainty", "sortCertainty", "desc", "tech")}${header("since", "sortSince", "desc")}${header("rule", "sortRuleGrouped", "asc", "tech")}<th scope="col"><span class="sr-only">${this.t("rowMenu")}</span></th></tr></thead>`;
    // In the grouped view every row is a head of an object; in the flat one every row is a finding.
    const rows = body ?? items.map(item => (item.findings ? this.nodeRows(item) : this.findingTableRow(item))).join("");
    return `<div class="tablewrap lt findings-table${this.isDenseList("findings") ? " dense-list" : ""}"><table>${head}<tbody>${rows}</tbody></table></div>${this.findTech() ? "" : `<p class="factnote moreline"><button type="button" class="btn quiet" data-findtech-on data-pref="${this.showTech() ? "findings_tech" : "details"}|true"><ha-icon icon="mdi:unfold-more-horizontal"></ha-icon>${this.t("showMore")}</button><span>${this.t("showMoreHint")}</span></p>`}`;
  }

  // One finding as a row of the table; below a head (depth) it is indented and keeps the room of the fold arrow.
  // `head` holds the topic, level, certainty and date of the head above: a cell that says the same again is dimmed.
  findingTableRow(f, depth = 0, inGroup = false, gap = false, head = null, as = {}) {
    const { key, object, title, subtitle } = this.findingRowContent(f, inGroup, as);
    const kind = as.problem ? this.missingKind(f) : "", icon = ICONS[kind] ? kind : object?.object_type || "entity";
    const pick = `<input type="checkbox" class="selbox" data-fsel="${this.esc(f.key)}" ${this.findSel.has(f.key) ? "checked" : ""} aria-label="${this.esc(title)}">`;
    const link = `<button type="button" class="finding-link" data-object="${this.esc(key)}">${this.tile(icon, this.levelTone(this.rowLevel(f), this.tone(f.classification)))}<span class="finding-name"><strong>${this.esc(title)}</strong>${this.findingWaitingPill(f)}${as.problem ? "" : `<span class="id tech">${this.esc(f.object_id)}</span>`}${subtitle ? `<small>${subtitle}</small>` : ""}${this.findTech() || f.ignored ? "" : this.reachRow(f)}${depth ? "" : this.placeRow(key)}</span></button>`;
    const name = depth || gap ? `<div class="finding-link-group"><span class="finding-fold-gap" aria-hidden="true"></span>${link}</div>` : link;
    const detail = this.rowDecide(f);
    const same = (on, cls = "") => (on ? ` class="${cls ? `${cls} ` : ""}samecell"` : cls ? ` class="${cls}"` : "");
    const topic = this.findingTopic(f), level = this.rowLevel(f), since = this.ageCell(f.first_detected_at);
    return `<tr class="finding-data${f.ignored ? " dim" : ""}${depth ? ` og lvl${Math.min(depth, 3)}` : ""}"><td class="selcol">${pick}</td><td>${name}</td><td${same(head && head.topic === topic, "tech")} data-label="${this.t("sortTopic")}">${this.esc(this.t(`topic_${topic}`))}</td><td${same(head && head.level === level)} data-label="${this.t("sortImpact")}">${this.impactChip(level) || `<span class="muted">–</span>`}</td><td${same(head && f.confidence != null && head.conf === f.confidence, "tech")} data-label="${this.t("sortCertainty")}">${f.confidence == null ? "–" : `<span title="${this.esc(this.certaintyText(f))}">${Math.round(f.confidence * 100)} %</span>`}</td><td${same(head && head.since === since)} data-label="${this.t("sortSince")}">${since}</td><td class="tech" data-label="${this.t("sortRule")}"><span class="finding-label" title="${this.esc(f.rule_id)}">${this.esc(this.reasonLabel(this.findingReason(f)))}</span></td><td class="finding-action">${this.rowMenu(f)}</td></tr>${detail ? `<tr class="finding-detail"><td colspan="8">${detail}</td></tr>` : ""}`;
  }

  // The findings list in two depths: "Simple" (name, what hangs on it, level, since) and "Technical" (topic, certainty,
  // rule and IDs as well). Remembered per user; the general "technical details" setting still hides them everywhere.
  findTech() { return this.showTech() && [true, "true"].includes(this.prefs?.findings_tech); }

  // "View" of the findings: how the list is shown (grouped or one by one, its depth, folding); the rows and the export come from viewMenu.
  listMenu(grouped, hasHeads) {
    const item = (...args) => this.menuItem(...args);
    const view = [item('data-toggle-followers="grouped"', this.t("viewGrouped"), grouped), item('data-toggle-followers="flat"', this.t("viewFlat"), !grouped)];
    const depth = this.showTech() ? [item('data-pref="findings_tech|false"', this.t("techSimple"), !this.findTech()), item('data-pref="findings_tech|true"', this.t("techFull"), this.findTech())] : [];
    const anyOpen = (this._nodeFoldIds || []).some(id => this.foldOpen(id, false));
    return { groups: [view, depth], rows: grouped && hasHeads ? [item(`data-fold-all="${anyOpen ? "close" : "open"}"`, this.t(anyOpen ? "foldNone" : "foldAll"))] : [] };
  }

  // A broken reference of an automation or script as a sentence: which step uses what is gone. The path itself is a technical detail.
  brokenLine(f) {
    const { part, step } = this.brokenStep(f);
    const call = f.rule_id.endsWith(".missing_service");
    const key = call ? (part === "Action" ? "rowCallsAction" : "rowCalls") : `rowUses${part}`;
    return this.esc(this.t(key, { step, target: "\u0001" })).replace("\u0001", () => this.idLink(f.affected_object));
  }

  // The step of an automation or script a broken reference sits in.
  brokenStep(f) {
    const at = /^(automation|script)\./.test(f.rule_id) && /^(actions?|sequence|triggers?|conditions?)(?:\/|\[)(\d+)/.exec(f.evidence?.[0]?.location || "");
    return at ? { part: at[1].startsWith("trigger") ? "Trigger" : at[1].startsWith("condition") ? "Condition" : "Action", step: Number(at[2]) + 1 } : { part: "", step: "" };
  }

  // "Action 2", or nothing where the place is no step.
  stepText(f) { const { part, step } = this.brokenStep(f); return part ? this.t(`rowStep${part}`, { n: step }) : ""; }

  // The area and the integrations of an object, a quiet line below its name.
  placeRow(key) {
    const place = this.objectPlace(key);
    return place ? `<small class="placeline">${this.esc(place)}</small>` : "";
  }

  // The second line of a simple row: what hangs on it, and what Housekeeper advises.
  reachRow(f) {
    const parts = [this.reachLine(f), this.rowAdvice(f)].filter(Boolean);
    return parts.length ? `<small class="reachline">${this.esc(parts.join(" · "))}</small>` : "";
  }

  findingSorts() {
    return [
      { key: "impact", label: "sortImpact", dir: "desc", get: f => this.impactScore(f) },
      { key: "topic", label: "sortTopic", dir: "asc", get: f => TOPIC_ORDER.indexOf(this.findingTopic(f)) },
      { key: "certainty", label: "sortCertainty", dir: "desc", get: f => f.confidence },
      { key: "name", label: "sortName", dir: "asc", get: f => this.findObject(this.findingKey(f))?.name || f.object_id },
      { key: "id", label: "sortId", dir: "asc", get: f => f.object_id },
      { key: "since", label: "sortSince", dir: "desc", get: f => f.first_detected_at },
      { key: "rule", label: "sortRule", dir: "asc", get: f => f.rule_id },
    ];
  }

  // The findings as shown (classification chip, search, type filter, sort); the export uses the same list.
  visibleFindings() {
    const all = this.sortedFindings(true).filter(f => this.statusMatch(f));
    const classed = this.findingFilter ? all.filter(f => this.matchesFindingFilter(f)) : all;
    const follows = this.findingFollowers ? classed.filter(f => this.isOutageFollower(f)) : classed;
    const afterOnly = this.findingAfter ? follows.filter(f => this.corr?.by_key?.[f.key]) : follows;
    const outages = this.findingOutages ? this.outageKeys(this.findingOutages === true ? "" : this.findingOutages) : null;
    const held = this.findingHeld ? this.heldKeys() : null;
    const cause = this.findingCause ? this.causeKeys(this.findingCause) : null;
    const corr = this.findingCorr ? this.corrKeys(this.findingCorr) : null;
    const stage = this.findingStage ? this.stageKeys(this.findingStage) : null;
    const byClass = [outages, held, cause, corr, stage].reduce((list, keys) => (keys ? list.filter(f => keys.has(f.key)) : list), afterOnly);
    const kept = this.lvState("findings", "impact", "desc").f;
    delete kept.fresh; // new and in work are chips of the status row now
    // A filter saved with the old levels is read in the new ones.
    const old = { high: "now", medium: "soon", low: "whenever", info: "whenever" }[kept.impact];
    if (old) { kept.impact = old; this.persistLv("findings"); }
    if (kept.type === "_causes") delete kept.type; // "causes only" is gone: the outage tile and the grouped list show them
    // The filters of the technical columns go with them: the simple view would narrow the list by something it does not show.
    if (!this.findTech() && (kept.certainty || kept.finding)) { delete kept.certainty; delete kept.finding; this.persistLv("findings"); }
    return this.refine("findings", byClass, {
      text: f => [this.findObject(this.findingKey(f))?.name, f.object_id, f.rule_id, f.affected_object].join(" "),
      filters: { topic: (f, v) => this.findingTopic(f) === v, certainty: (f, v) => f.confidence_level === v, finding: (f, v) => this.findingReason(f) === v, type: (f, v) => this.findingType(f) === v, area: (f, v) => this.findingArea(f) === v, integration: (f, v) => this.findingIntegrations(f).includes(v), reason: (f, v) => this.findingObjectReason(f) === v, impact: (f, v) => (this.levelOf(f) || "none") === v, by: (f, v) => (["mark", "rule", "label"].includes(f.ignored_by) ? f.ignored_by : "user") === v },
      sorts: this.findingSorts(), tie: f => f.object_id,
    });
  }

  exportRows() {
    const shown = this.visibleFindings();
    const list = this.findSel.size ? shown.filter(f => this.findSel.has(f.key)) : shown;
    return list.map(f => {
      const key = this.findingKey(f), object = this.findObject(key);
      return {
        rule_id: f.rule_id, classification: f.classification, confidence: f.confidence, level: this.levelOf(f) || "", impact: f.impact || "", cause: f.cause_id || "",
        object_id: f.object_id, name: object?.name || "", affected_object: f.affected_object || "",
        first_detected_at: f.first_detected_at || "", location: f.evidence?.[0]?.location || "",
      };
    });
  }

  exportFindings(format) {
    const rows = this.exportRows();
    let body, type;
    if (format === "json") {
      body = JSON.stringify({ scanned_at: this.data.meta.scanned_at, findings: rows }, null, 2);
      type = "application/json";
    } else {
      const cols = Object.keys(rows[0] || { rule_id: 0, classification: 0, confidence: 0, object_id: 0, name: 0, affected_object: 0, first_detected_at: 0, location: 0 });
      // Leading =,+,-,@ would be evaluated as a formula by spreadsheet tools.
      body = "\ufeff" + [cols.join(","), ...rows.map(r => cols.map(c => csvCell(r[c])).join(","))].join("\r\n");
      type = "text/csv";
    }
    const url = URL.createObjectURL(new Blob([body], { type: `${type};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url; a.download = `ha-housekeeper-findings.${format}`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // The area and the integrations of the object of a finding, for the filters of the list bar.
  findingArea(f) { const o = this.findObject(this.findingKey(f)); return o ? this.areaName(o) : ""; }
  // Why the object of a finding is in this state ("the integration no longer provides it"), the text of the cause on its page; none for an object that works.
  findingObjectReason(f) { const reason = this.findObject(this.findingKey(f))?.reason; return reason && reason !== "state_available" ? reason : ""; }
  findingIntegrations(f) { return this.objectIntegrations(this.findingKey(f)); }
  // Where an object stands and from which integrations it comes: the line below its name in the list, so a filter on
  // area or integration shows in every row why it is there.
  objectPlace(key) {
    const o = this.findObject(key);
    return o ? [this.areaName(o), ...this.objectIntegrations(key)].filter(Boolean).join(" · ") : "";
  }
  objectIntegrations(key) {
    const o = this.findObject(key);
    if (!o) return [];
    if (o.object_type === "config_entry") return [o.domain].filter(Boolean);
    const device = o.object_type === "device" ? o : o.device_id ? this.findObject(`device:${o.device_id}`) : null;
    return [...new Set([o.object_type === "entity" ? o.platform : null, ...(device?.config_entry_ids || []).map(id => this.findObject(`config_entry:${id}`)?.domain)].filter(Boolean))];
  }

  // Every filter that narrows the list, each as a note with its own ✕, and one button that clears them all. The status
  // row is not a filter here: the tiles count within it.
  findingNote(filters = []) {
    const st = this.lv.findings || { q: "", f: {} }, notes = [];
    if (this.findingFilter) notes.push(["class", this.reasonLabel(this.findingFilter)]);
    if (this.findingFollowers) notes.push(["followers", this.t("followersFilter")]);
    if (this.findingAfter) notes.push(["after", this.t("corrTile")]);
    if (this.findingCause) { const c = this.causeById(this.findingCause); notes.push(["cause", c ? this.causeTitle(c) : this.findingCause]); }
    // The findings of one incident: the note names it, as its row in the card does.
    if (this.findingCorr) { const g = (this.corr?.groups || []).find(x => x.id === this.findingCorr); notes.push(["corr", this.t("corrFilterOne", { what: this.plainText(g ? this.corrText(g) : this.findingCorr), n: this.formatNumber(this.corrKeys(this.findingCorr).size) })]); }
    if (this.findingStage && !this.fcWizOn()) notes.push(["stage", this.t("fcStageFilter", { n: this.findingStage, name: this.t(`fcStage${this.findingStage}`) })]);
    if (this.findingHeld) notes.push(["held", this.t("heldFilter", { n: this.formatNumber(this.heldKeys().size) })]);
    // The note names the row of the overview it came from: Outages (high) or Further outages (the others).
    if (this.findingOutages) notes.push(["outages", this.t(this.findingOutages === "high" ? "outagesFilterHigh" : this.findingOutages === "medium" ? "outagesFilterMedium" : "outagesFilter", { n: this.formatNumber(this.countedOutages(this.findingOutages === true ? "" : this.findingOutages).length) })]);
    if (st.q?.trim()) notes.push(["q", this.quote(st.q.trim())]);
    for (const f of filters) for (const x of this.lfList(st.f[f.name])) notes.push([`lf:${f.name}|${x}`, `${this.lfName(f)}: ${(f.options.find(([v]) => v === x) || [])[1] ?? x}`]);
    if (!notes.length) return "";
    const chips = notes.map(([key, label]) => `<button type="button" class="chip fchip" data-fclear="${this.esc(key)}" aria-label="${this.esc(this.t("filterRemove", { name: label }))}">${this.esc(label)} <ha-icon icon="mdi:close"></ha-icon></button>`).join("");
    // Narrowed to a missing target, the list offers to mend all its places at once.
    const target = this.findingCause ? this.causeById(this.findingCause) : null;
    const fixAll = target?.virtual && target.total_followers > 1 ? `<button type="button" class="btn" data-fix-all="${this.esc(target.id)}"><ha-icon icon="mdi:wrench-outline"></ha-icon>${this.t("fixAllOpen", { n: this.formatNumber(target.total_followers) })}</button>` : "";
    return `<div class="filteron fnotes" role="status"><ha-icon icon="mdi:filter-variant"></ha-icon>${chips}<span class="spacer"></span>${fixAll}<button class="btn quiet" data-finding-reset>${this.t("filterResetAll")}</button></div>`;
  }

  // Back to the plain list of the chosen status: the tiles, the notes and the list bar start empty.
  clearFindingFilters() {
    this.findingFilter = ""; this.findingLevel = ""; this.findingFollowers = false; this.findingAfter = false; this.findingOutages = false; this.findingHeld = false; this.findingStage = 0; this.findingCause = ""; this.findingCorr = "";
    const st = this.lvState("findings", "impact", "desc");
    st.q = ""; st.f = {}; this.persistLv("findings");
    // In the cleanup "as a list" shows the findings of its stage: resetting the filters keeps that one.
    if (this.fcWiz?.look && this.fcWizOn?.() && [1, 2, 3, 4, 5].includes(this.fcWiz.step)) this.findingStage = this.fcWiz.step;
  }

  // Opens or closes every head of the grouped list at once, the ones below a closed head too.
  foldAllFindings(open) {
    const ids = [...(this._nodeFoldIds || []), ...Object.keys(this._findGroups || {}).filter(g => g.startsWith("bg:"))];
    const next = { ...this.folds };
    ids.forEach(id => { next[id] = open; });
    this.folds = next; this.render();
  }

  // The help under the title of the findings page: the terms, and what each number counts.
  findingsHelp() {
    const t = k => this.t(k);
    const terms = ["Finding", "Followups", "Watch", "Together"].map(k => `<div><h3>${t(`help${k}T`)}</h3><p>${t(`help${k}`)}</p></div>`).join("");
    const nums = ["All", "Trend", "Tabs", "Follow", "Level", "Cert", "Since", "Watched", "Incidents", "Often"].map(k => `<b>${t(`helpN${k}T`)}</b><span>${t(`helpN${k}`)}</span>`).join("");
    return `<section class="panel pad helpcard"><div class="helphead"><strong>${t("helpTitle")}</strong><button class="btn quiet" data-fold="findings_help" aria-expanded="true"><ha-icon icon="mdi:close"></ha-icon>${t("helpClose")}</button></div><div class="helpgrid">${terms}</div><div class="helpnums">${nums}</div></section>`;
  }

  findingsView() {
    this.dropCleanupLabel();
    const wiz = this.fcWizOn();
    if (this._impactOnce) { this.visibleFindings(); if (this.lv.findings) { this.lv.findings.f.impact = this._impactOnce; this.persistLv("findings"); } this._impactOnce = ""; }
    const all = this.sortedFindings(true).filter(f => this.statusMatch(f));
    const visible = this.visibleFindings();
    this._findAll = visible.map(f => f.key);
    const sorted = this.selOnlyOn("findings", this.findSel.size) ? visible.filter(f => this.findSel.has(f.key)) : visible;
    const st = this.lv.findings;
    const open = ["", "all"].includes(this.findingStatus) && !this.findingLevel && !this.findingFilter && !this.findingFollowers && !this.findingAfter && !this.findingOutages && !this.findingHeld && !this.findingStage && !this.findingCause && !this.findingCorr && !st.q && !Object.values(st.f || {}).some(Boolean);
    const grouped = !this.showFollowers;
    const values = pick => [...new Set(all.flatMap(f => [].concat(pick(f))).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));
    // The filters follow the columns, left to right, under their names; the columns of the technical view bring theirs
    // only there. What the object itself is (kind, area, integration, cause) follows as a group of its own.
    const tech = this.findTech();
    const filters = [
      { name: "topic", multi: true, label: "sortTopic", all: this.t("allTopics"), options: TOPIC_ORDER.map(x => [x, this.t(`topic_${x}`)]) },
      { name: "impact", multi: true, label: "sortImpact", all: this.t("allSeverities"), options: ["now", "soon", "whenever", "watch"].map(x => [x, this.t(`level_${x}`)]) },
      ...(tech ? [
        { name: "certainty", multi: true, label: "sortCertainty", all: this.t("allCertainties"), options: CERT_LEVELS.map(x => [x, this.t(`certLevel_${x}`)]) },
        { name: "finding", multi: true, label: "sortRuleGrouped", all: this.t("allFindingKinds"), options: values(f => this.findingReason(f)).map(r => [r, this.reasonLabel(r)]).sort((a, b) => a[1].localeCompare(b[1])) },
      ] : []),
      { name: "type", multi: true, label: "sortType", all: this.t("allObjectTypes"), options: values(f => this.findingType(f)).map(x => [x, this.t(x)]), group: "lfGroupObject" },
      { name: "area", multi: true, label: "sortArea", all: this.t("allAreas"), options: values(f => this.findingArea(f)).map(a => [a, a]) },
      { name: "integration", multi: true, label: "sortIntegration", all: this.t("allIntegrations"), options: values(f => this.findingIntegrations(f)).map(d => [d, d]) },
      { name: "reason", multi: true, label: "causeLabel", all: this.t("allCauseTexts"), options: values(f => this.findingObjectReason(f)).map(r => [r, this.t(r), all.filter(f => this.findingObjectReason(f) === r).length]) },
      ...(["known", "hidden"].includes(this.findingStatus) ? [{ name: "by", all: this.t("hiddenByAll"), options: ["user", "mark", "rule", "label", "pattern"].map(x => [x, this.t(`hiddenBy_${x}`)]) }] : []),
    ];
    // The export button of the list bar, as on every list: the rows as shown, or only the selected ones.
    const cols = ["rule_id", "topic", "classification", "confidence", "confidence_level", "level", "impact", "cause", "object_id", "name", "affected_object", "first_detected_at", "location"];
    this.setExporter("findings", "ha-housekeeper-findings", cols, () => this.exportRows().map(r => cols.map(c => r[c])));
    this.ensureSeries();
    const spark = (key, rising) => this.series ? this.sparkline(key, rising) : "";
    this.ensureCorrelations();
    const isFollower = f => this.isOutageFollower(f);
    const afterAll = all.filter(f => this.corr?.by_key?.[f.key]);
    const afterFollows = afterAll.filter(isFollower).length, afterCount = afterAll.length;
    // The tiles are fixed: they count the open findings whatever status the list shows, every finding of a reason with
    // the follow-ups, and every reason keeps its place; one without open findings stays as a quiet 0 that filters nothing.
    const openAll = this.openFindings().filter(f => !f.waiting);
    const topicTile = name => {
      const figures = this.topicFigures(name, openAll), mine = figures.mine, label = this.t(`topic_${name}`);
      if (!mine.length) return { label, value: "0", tone: "zero", hint: this.t(`topicHint_${name}`), spark: spark(`objtopic:${name}`, "bad") };
      const worst = mine.reduce((m, f) => Math.max(m, this.levelRank(f)), 0);
      return { label, value: this.formatNumber(figures.objects), sub: this.esc(this.topicSub(figures, name)), tone: worst >= URGENCY_RANK.now ? "red" : worst >= URGENCY_RANK.soon ? "warn" : "mute", bar: this.impactBar(mine), hint: this.t(`topicHint_${name}`), filter: `topic:${name}`, active: this.findingFilter === `topic:${name}`, spark: spark(`objtopic:${name}`, "bad") };
    };
    const followers = openAll.filter(isFollower).length;
    const allObjects = this.countObjects(this.objectTree(openAll, openAll, true));
    const worstAll = openAll.reduce((m, f) => Math.max(m, this.levelRank(f)), 0);
    // "All findings" clears the filters; it is not marked itself, only a filter that is on is.
    const total = { label: this.t("allObjectsTile"), value: this.formatNumber(allObjects), sub: this.esc(this.t(openAll.length === 1 ? "tileFindings1" : "tileFindings", { n: this.formatNumber(openAll.length) })), tone: !openAll.length ? "ok" : worstAll >= URGENCY_RANK.now ? "red" : worstAll >= URGENCY_RANK.soon ? "warn" : "mute", filter: "", active: false, spark: spark("affected", "bad") };
    const followLink = followers && !this.findingStage ? `<button type="button" class="link sumfollow${this.findingFollowers ? " on" : ""}" data-finding-followers aria-pressed="${Boolean(this.findingFollowers)}">${this.esc(this.t("findingsOfFollow", { n: this.formatNumber(followers) }))}</button>` : "";
    // "All findings" stands left of the topics; the follow-ups are named inside it. The whole tile clears the filters,
    // the link to the follow-ups lies above that.
    const totalTile = `<div class="sumall"><div class="sumtile sumtotal ${total.tone}"><button type="button" class="sumstretch" data-finding-filter="" aria-label="${this.esc(total.label)}"></button><span class="sumlabel">${this.esc(total.label)}</span><b class="sumvalue">${total.value}</b><span class="sumsubs"><small>${total.sub}</small>${followLink}</span>${total.spark ? `<span class="spark-row">${total.spark}</span>` : ""}</div></div>`;
    // One grid: "All" on the left, the four topics beside it, every tile of the same width and height.
    const tiles = `<div class="findsum topics" role="group" aria-label="${this.esc(this.t("sumLabel"))}" style="--k:${TOPIC_ORDER.length}">${totalTile}<div class="sumrow" style="--r:1">${this.sumTileCells(TOPIC_ORDER.map(topicTile))}</div></div>`;
    const fixedView = this.findingStatus === "fixed";
    // Every head starts folded, however few the filter leaves; a head opened or closed by hand stays so.
    // Grouped: the heads of the objects, sorted by the chosen column. Flat: every finding for itself, in the same order.
    const nodes = grouped ? this.sortNodes(this.objectTree(sorted, all, open)) : [];
    this._nodeFoldIds = this.nodeFoldIds(nodes);
    this._nodeOrder = nodes.map(n => n.key);
    const items = grouped ? nodes : sorted;
    // The same count in both views: findings and the objects they belong to.
    const objects = this.countObjects(grouped ? nodes : this.objectTree(sorted, all, open));
    // The head counts what is shown; narrowed further, it names the number of the active tile beside it.
    const base = this.findingFilter ? all.filter(f => this.matchesFindingFilter(f)).length : this.findingFollowers ? followers : this.findingOutages ? all.filter(f => this.outageKeys(this.findingOutages === true ? "" : this.findingOutages).has(f.key)).length : this.findingAfter ? all.filter(f => this.corr?.by_key?.[f.key]).length : this.findingHeld ? all.filter(f => this.heldKeys().has(f.key)).length : this.findingStage ? all.filter(f => this.stageKeys(this.findingStage).has(f.key)).length : this.findingCause ? all.filter(f => this.causeKeys(this.findingCause).has(f.key)).length : this.findingCorr ? all.filter(f => this.corrKeys(this.findingCorr).has(f.key)).length : all.length;
    const of = sorted.length < base ? { total: this.formatNumber(base) } : null;
    // Filtered to outages, the head counts them as the overview does (chains at their top) instead of every object below.
    const outageN = this.findingOutages && !of ? this.countedOutages(this.findingOutages === true ? "" : this.findingOutages).length : 0;
    // A topic tile narrows the grouped list to the tile: the head leads with the objects the tile names (those with a
    // finding of their own), the findings and their follow-ups next to it. Any other narrowing keeps "n of m".
    const siteHead = grouped && /^topic:/.test(this.findingFilter) && !of && !outageN && sorted.length;
    const sites = siteHead ? this.topicSites(sorted).size : 0, siteFollows = siteHead ? sorted.filter(f => this.isOutageFollower(f)).length : 0;
    const count = siteHead ? `${this.t(sites === 1 ? "ogSites1" : "ogSites", { n: this.formatNumber(sites) })} · ${this.t(sorted.length === 1 ? "tileFindings1" : "tileFindings", { n: this.formatNumber(sorted.length) })}${siteFollows ? `, ${this.t("findingsOfFollow", { n: this.formatNumber(siteFollows) })}` : ""}` : outageN ? this.t(outageN === 1 ? (sorted.length === 1 ? "ogViewOutageOne" : "ogViewOutage1") : "ogViewOutages", { o: this.formatNumber(outageN), n: this.formatNumber(sorted.length) })
      : this.t(of ? (objects === 1 ? "ogViewCountOf1" : "ogViewCountOf") : sorted.length === 1 ? "ogViewCountOne" : objects === 1 ? "ogViewCount1" : "ogViewCount", { n: this.formatNumber(sorted.length), m: this.formatNumber(objects), ...of });
    // Grouped, the pages count the heads at the top; an open head shows everything below it on the same page.
    const units = grouped ? nodes.map(item => { const [head, ...rows] = this.nodeRows(item).split(/(?=<tr class="finding-data)/); return { item, head, rows }; }) : null;
    const pg = this.paginate("findings", grouped ? units : items);
    const pageItems = grouped ? pg.rows.map(u => u.item) : pg.rows;
    const body = fixedView ? this.fixedList() : `${this.findSelBar(pageItems, count)}${items.length ? this.findingsTable(pageItems, grouped ? pg.rows.map(u => u.head + u.rows.join("")).join("") : null) : `<div class="emptymsg"><ha-icon icon="mdi:check-circle-outline"></ha-icon>${this.findingStatus === "new" && this.visit?.at ? this.t("visitNothing", { date: this.formatDate(this.visit.at) }) : all.length ? this.noMatches("findings") : this.findingLevel && !this.findingStatus && this.entryTotal() ? this.esc(this.t("levelEmpty", { level: this.t(`level_${this.findingLevel}`) })) : this.t("noFindings")}</div>`}${pg.footer}`;
    const bar = this.listBar("findings", { table: true, dense: true, note: false, sorts: this.findingSorts(), filters, hits: sorted.length, menu: this.listMenu(grouped, nodes.length > 0) });
    const decisions = ["known", "snoozed", "hidden"].includes(this.findingStatus) ? `<button class="link" data-goto-decisions>${this.t("decAllLink")} <ha-icon icon="mdi:chevron-right"></ha-icon></button>` : "";
    return `<div class="stack">${wiz ? "" : `${this.foldOpen("findings_help", false) ? this.findingsHelp() : ""}${this.viewAskCard()}${this.decisionNotice()}${this.firstCleanupOffer()}${tiles}${fixedView ? "" : this.findingHints(afterCount, afterFollows)}`}<div class="panel${this.findTech() ? "" : " nodetails"}"><div class="chips"><span class="seg statusseg">${this.statusChips()}</span>${decisions}</div>
      ${this.statusNote()}${this.newsBand()}${this.leftoverNote()}${fixedView ? "" : this.findingNote(filters)}${fixedView ? "" : bar}${body}</div></div>`;
  }

  // What "Open" leaves to the cleanup is said above the list, so nothing goes without a trace.
  leftoverNote() {
    // A list narrowed to a cause, a stage or a correlation shows them, see ``statusMatch``.
    const n = this.findingStatus || this.findingStage || this.findingCause || this.findingCorr ? 0 : this.leftoverCount();
    if (!n) return "";
    return `<div class="filteron statusnote" role="status"><ha-icon icon="mdi:package-variant-closed-remove"></ha-icon><span>${this.esc(this.tCount("providedNote", n))}</span><span class="spacer"></span><button class="btn quiet" data-jump="cleanup" data-jump-tab="provided">${this.t("providedNoteLink")}</button></div>`;
  }

  // Another status than open: the list shows it, the tiles above still count the open findings. One button goes back.
  statusNote() {
    const s = this.findingStatus;
    if (!s) return "";
    const name = s === "new" ? this.t("freshNew") : s === "inwork" ? this.t("freshInwork") : s === "due" ? this.t("stateDue") : this.t(`state_${s}`);
    const sets = s === "new" && this.visit?.at ? this.visitSets() : null;
    const extra = sets && sets.all.size ? ` ${this.visitText(sets)}` : "";
    return `<div class="filteron statusnote" role="status"><ha-icon icon="mdi:information-outline"></ha-icon><span>${this.esc(this.t("statusNoteText", { status: name }) + extra + (s === "known" ? ` ${this.t("statusNoteHidden")}` : s === "hidden" ? ` ${this.t("statusNoteWrong")}` : s === "quiet" ? ` ${this.t("statusNoteQuiet")}` : ""))}</span><span class="spacer"></span><button class="btn quiet" data-fstatus="open">${this.t("statusNoteBack")}</button></div>`;
  }

  // The objects of a grouped list: every head, the ones below an outage too.
  countObjects(nodes) { return this.nodeFoldIds(nodes).length; }

  // The two hints above the list as one row: suggestions for marks and incidents after updates. A button opens its card below.
  findingHints(afterCount, afterFollows) {
    this.ensureStability?.(); this.ensureWatches?.();
    const often = this.oftenSuggestions?.() || [], incidents = this.incidents?.() || [];
    const btn = (fold, icon, text, tone, short) => `<button type="button" class="hintbtn ${tone}${this.foldOpen(fold, false) ? " on" : ""}" data-fold="${fold}" aria-expanded="${this.foldOpen(fold, false)}" title="${this.esc(text)}"><ha-icon icon="${icon}"></ha-icon><span class="hlong">${this.esc(text)}</span><span class="hshort" aria-hidden="true">${this.esc(short)}</span><ha-icon icon="mdi:chevron-${this.foldOpen(fold, false) ? "down" : "right"}"></ha-icon></button>`;
    // One way into the cleanup: the offer above carries it as long as it stands, this row afterwards.
    const start = this.fc?.offered ? "" : `<button type="button" class="hintbtn act" data-fc-open><ha-icon icon="mdi:broom"></ha-icon>${this.t("fcButton")}</button>`;
    const row = !start && !often.length && !incidents.length ? "" : `<div class="panel hintrow"><span class="hintlabel">${this.t("hintsLabel")}</span>${start}${often.length ? btn("often", "mdi:lightbulb-on-outline", this.tCount("hintOften", often.length), "warn", this.t("hintOftenShort", { n: this.formatNumber(often.length) })) : ""}${incidents.length ? btn("corr", "mdi:update", this.tCount("hintCorr", incidents.length), "mute", this.t("hintCorrShort", { n: this.formatNumber(incidents.length) })) : ""}</div>`;
    return `${row}${this.foldOpen("often", false) ? this.oftenCard() : ""}${this.foldOpen("corr", false) ? this.corrGroupsCard(afterCount, afterFollows) : ""}`;
  }


  // The selection of findings: decide several at once, or export just those. Kept across pages until cleared.
  pickedFindings() { return [...this.findSel].map(key => this.findingByKey(key)).filter(Boolean); }

  // Where the picked findings stand: open, decided by the person, or hidden by a mark, a rule or a label. Every action of
  // the bar takes only the findings it fits; the button says how many when that is fewer than all.
  selectionFacts() {
    const picked = this.pickedFindings(), by = k => picked.filter(f => f.ignored && f.ignored_by === k);
    const mark = by("mark").filter(f => this.markOwner(f)), rule = by("rule").filter(f => f.ignore_rule?.id), label = by("label");
    return { picked, open: picked.filter(f => !f.ignored), user: by("user"), mark, rule, label,
      owners: new Set(mark.map(f => this.markOwner(f))), rules: new Set(rule.map(f => f.ignore_rule.id)), objects: new Set(label.map(f => this.findingKey(f))) };
  }

  // The list of findings itself, not the page of an object opened from it: it opens no form, every decision goes to the page Fix.
  findingsListShown() { return this.view === "findingsNav" && !this.selected; }

  findSelBar(pageRows, count = "") {
    const n = this.findSel.size;
    this._findPage = pageRows.flatMap(f => (f.findings ? this.nodeFindings(f) : [f])).map(f => f.key).filter(Boolean);
    const total = `<span class="viewcount" role="status">${this.esc(count)}</span>`;
    const facts = this.selectionFacts(), picked = facts.picked;
    const labels = picked.filter(f => LABEL_TYPES.includes(this.findObject(this.findingKey(f))?.object_type) && f.classification !== "broken_reference").length, marks = new Set(this.markTargets().values()).size;
    const removable = [...new Set(picked.filter(f => this.stepsOf(f).remove).map(f => f.object_id))];
    const deletable = [...new Set(picked.filter(f => this.deletableAutomation(f)).map(f => f.object_id))];
    const downs = [...new Set(picked.filter(f => this.stepsOf(f).disable).map(f => f.object_id))];
    const excs = new Set(picked.filter(f => { const o = this.findObject(this.findingKey(f)); return o && this.excTargetOf(o); }).map(f => this.findingKey(f))).size;  // objects, not findings
    if (!pageRows.length && !n) return "";
    // The page box sits in the column head; the bar has the chips, the pill of the picks and, from the first pick on, one menu.
    const nf = k => this.formatNumber(k), every = this._findAll || [];
    const tools = this.selTools("findings", n, "data-fsel-clear", { attr: "data-fsel-all", label: this.t("selAllOfList", { count: nf(every.length) }), disabled: !every.length });
    if (!n) return `<div class="toolbar selhead">${tools}<span class="toolgap"></span>${total}</div>`;
    const decidable = facts.open.length + facts.user.length, one = set => [...set][0];
    // Every action sits in the menu, each with what it reaches; the forms behind them are unchanged.
    const item = (icon, label, attr, sub = "") => `<button type="button" class="menuitem" ${attr}><ha-icon icon="${FSEL_ICONS[icon] || icon}"></ha-icon><span>${this.t(label)}${sub ? `<small>${sub}</small>` : ""}</span></button>`;
    const some = k => (k < n ? this.t("fselPart", { n: nf(k), m: nf(n) }) : "");
    const many = (key, k) => this.t(k === 1 ? `${key}1` : key, { n: nf(k) });
    // The same groups in the same order as the menu of a row; what needs a single target (fix, logbook) is not in this menu.
    // Fixing and sorting out the picks happens on the page Fix, like for one finding; the menu keeps what takes a decision back or opens what hides them.
    const editable = Boolean(removable.length || downs.length || deletable.length || decidable || marks || labels);
    const groups = [
      [editable ? item("mdi:wrench-outline", "fselEditPage", "data-fix-many", this.t("actEditSub")) : ""],
      [
        !decidable && !marks && excs ? item("exc", "excCreate", "data-fsel-exc", many("actRuleSub", excs)) : "",
        facts.user.length ? item("mdi:eye-outline", "findUnhide", "data-fsel-unhide", some(facts.user.length)) : "",
        facts.mark.length ? item("mdi:bookmark-remove-outline", "fselMarkClear", "data-fsel-markclear", some(facts.mark.length)) : "",
      ],
      [
        facts.owners.size === 1 ? item("mark", "hiddenMarkOpen", `data-object="${this.esc(one(facts.owners))}"`) : "",
        facts.rules.size === 1 ? item("exc", "hiddenRuleOpen", `data-exc-goto="${this.esc(one(facts.rules))}"`) : "",
        facts.objects.size === 1 ? item("mdi:open-in-new", "hiddenObjectOpen", `data-object="${this.esc(one(facts.objects))}"`) : "",
      ],
    ].map(g => g.filter(Boolean).join("")).filter(Boolean).join('<hr class="menusep">');
    const only = editable && groups === item("mdi:wrench-outline", "fselEditPage", "data-fix-many", this.t("actEditSub"));
    const menu = only ? `<button type="button" class="btn primary" data-fix-many>${this.t("fselEdit", { n: nf(n) })}</button>` : groups ? `<details class="rowmenu actmenu"><summary class="btn primary">${editable ? this.t("fselEdit", { n: nf(n) }) : this.t("actMenu")}<ha-icon icon="mdi:chevron-down"></ha-icon></summary><div class="menupop">${groups}</div></details>` : "";
    return `<div class="toolbar selhead">${tools}<span class="toolgap"></span><div class="fbtns">${menu || `<small class="muted">${this.t("fselNothing")}</small>`}</div>${total}</div>`;
  }

  // The box of the column head: ticks every finding of the shown page, half-ticked when only some are picked.
  findHeadBox() {
    const page = this._findPage || [], on = page.filter(key => this.findSel.has(key)).length;
    return page.length ? `<input type="checkbox" class="selbox" data-fsel-page ${on === page.length ? "checked" : ""} ${on && on < page.length ? "data-partial" : ""} aria-label="${this.esc(this.t("selectPage"))}">` : "";
  }

  // Takes the selected findings that the person had hidden, marked as known or snoozed back into the open list.
  async unhideSelectedFindings() {
    const keys = [...this.findSel].filter(key => this.data.findings.some(f => f.key === key && f.ignored && f.ignored_by === "user"));
    let done = 0;
    const failed = await this.runBulk(keys, async key => {
      await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: key, ignored: false });
      const finding = this.data.findings.find(f => f.key === key);
      if (finding) { finding.ignored = false; finding.ignored_by = null; finding.ignore_info = null; done += 1; }
    });
    this.render();
    if (!failed) this.toast(this.t("findUnhidden", { n: done }));
    if (done) await this.reloadAfterDecision();
  }

  async hideSelectedFindings() {
    const keys = [...this.findSel].filter(key => this.data.findings.some(f => f.key === key && !f.ignored));
    await this.runBulk(keys, async key => {
      await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: key, ignored: true });
      const finding = this.data.findings.find(f => f.key === key);
      if (finding) { finding.ignored = true; finding.ignored_by = "user"; }
    });
    this.render();
    if (keys.length) await this.reloadAfterDecision();
  }

  // A hint that is listed but does not count yet: the mark says so, its title says from when it counts.
  findingWaitingPill(f) {
    if (!f.waiting) return "";
    const from = ((f.evidence || [])[0] || {}).counts_from;
    return `<span class="pill mute" title="${this.esc(this.t("findingWaitingTitle", { date: from ? this.formatDate(from) : "" }))}">${this.t("statWaiting")}</span>`;
  }

  findingTitle(f) {
    const sub = f.rule_id.split(".")[1] || f.rule_id;
    if (f.rule_id === "config_entry.missing_attribute") return this.t("findingMissingAttr", { attr: ((f.evidence || [])[0]?.attributes || []).join(", "), target: f.affected_object });
    if (this.settingsGone(f)) return this.t("settingsUses", { target: f.affected_object });
    if (this.cardGone(f)) return this.t("cardGoneTitle", { target: f.affected_object });
    if (this.choiceGone(f)) return this.t(f.rule_id);
    if (this.looseGone(f)) return this.looseTitle(f);
    if (this.trackerGone(f)) return this.t("trackerUses", { target: f.affected_object });
    // A reference that leads nowhere: "Refers to entity sensor.x".
    if (sub.startsWith("missing_")) return this.t("refersTo", { kind: languageInfo(this.lang).lowerKind ? this.t(sub).toLowerCase() : this.t(sub), target: f.affected_object });
    if (f.rule_id === "entity.possible_duplicate") return `${this.t("duplicateOf")} ${f.affected_object}`;
    const text = this.t(f.rule_id);
    return text === f.rule_id ? this.t(sub) : text;
  }

  // What was decided about a hidden finding, as one line: kind, until when, why.
  decisionLabel(f) {
    const info = f.ignore_info;
    if (!info) return this.t("ignoredLabel");
    const until = info.until ? ` · ${this.t("decideUntil", { date: this.formatDate(info.until) })}` : "";
    return `${this.t(`decideKind_${info.kind}`)}${until}${info.reason ? ` · ${info.reason}` : ""}${info.via === "mcp" ? ` · ${this.t("viaMcp")}` : ""}`;
  }

  // A critical object (label, lock, alarm, detector) keeps "intended" only for a time; the facts say so.
  findingCritical(f) { return Boolean(f) && (f.impact_facts || []).some(x => x.fact === "critical"); }

  // How long a status holds unless chosen otherwise: "later" 30 days, "intended" looked at again after a year (a critical object: 90 days where the person chooses none), hidden for good.
  defaultDays(kind) { return kind === "snooze" ? 30 : kind === "keep" ? KEEP_DAYS : 0; }

  // The time for "intended": a critical object is looked at again sooner.
  keepDays(critical = false) { return critical ? CRITICAL_KEEP_DAYS : KEEP_DAYS; }

  // What a failing automation rests on: the counts of the window.
  runLine(f) {
    const e = f.evidence?.[0] || {};
    return this.t(f.rule_id.endsWith(".never_ok") ? "runLineNever" : "runLineFailing", { errors: e.errors, runs: e.runs, days: e.window_days });
  }

  // How the certainty of a finding comes about, as the tooltip says it: "Derived, 75 %. Lasted 12 days +10 % = 85 %. An estimate, not a measurement."
  certaintyText(f) {
    if (!f.confidence_level) return "";
    const pct = x => Math.round(x * 100), sign = d => `${d > 0 ? "+" : "−"}${Math.abs(pct(d))}`;
    const notes = (f.confidence_notes || []).map(n => this.t(`certNote_${n.code}`, { delta: n.delta === undefined ? "" : sign(n.delta), hour: n.hour ?? "", days: n.days ?? "", cap: n.cap === undefined ? "" : pct(n.cap) }));
    return [`${this.t(`certLevel_${f.confidence_level}`)}, ${pct(f.confidence_base ?? f.confidence)} %.`, notes.length ? `${notes.join(" · ")} = ${pct(f.confidence)} %.` : "", this.t("certDisclaimer")].filter(Boolean).join(" ");
  }

  // How much matters in a group of findings: one segment per impact level, as wide as the number it stands for.
  impactBar(list) {
    const tone = { now: "high", soon: "medium", whenever: "low", watch: "info" };
    const counts = ["now", "soon", "whenever", "watch"].map(level => [level, list.filter(f => (this.levelOf(f) || "whenever") === level).length]).filter(([, n]) => n);
    const label = counts.map(([level, n]) => `${n} ${this.t(`level_${level}`)}`).join(", ");
    return `<span class="ibar" role="img" aria-label="${this.esc(`${this.t("sortImpact")}: ${label}`)}">${counts.map(([level, n]) => `<i class="${tone[level]}" style="flex:${n}"></i>`).join("")}</span>`;
  }

  // A finding that is due again, as one line: what was decided, since when, and what happened since.
  dueLine(f) {
    const info = f.due_info;
    if (!info) return this.t("dueLabel");
    const parts = [this.t(`decideKind_${info.kind}`)];
    if (info.at) parts[0] += ` · ${this.t("dueSince", { date: this.formatDate(info.at) })}`;
    // Why it came back early, said once: more use, or more follow-ups than when it was put off (with the number then).
    if (info.worse) {
      const why = info.impact_at && f.impact && info.impact_at !== f.impact ? this.t("dueWorseUse") : Number.isInteger(info.followers_at) ? this.t("dueWorseFollowersN", { n: this.formatNumber(info.followers_at) }) : this.t("dueWorseFollowers");
      parts.push(`${this.t("dueWorse")}: ${why}`);
    } else if (info.until) parts.push(this.t("dueExpired", { date: this.formatDate(info.until) }));
    return parts.join(" · ");
  }

  // "Later" and "intended" on an outage hold for what hangs on it; how much that is.
  statusFollows(key, kind) { return key ? this.fcFollowerKeys([key], kind).length : 0; }

  // The status of one finding or of the selection: intended, later or hidden, each with what it means. Row and bar share it.
  statusFields(d, p, kind = d.kind, tiles = true) {
    const opt = k => `<label class="statusopt${STATUS_TONES[k].tone ? ` ${STATUS_TONES[k].tone}` : ""}${kind === k ? " on" : ""}"><input type="radio" name="${p}-kind" value="${k}" data-${p}-kind ${kind === k ? "checked" : ""}><i class="stico"><ha-icon icon="${STATUS_TONES[k].icon}"></ha-icon></i><span><b>${this.t(`decideKind_${k}`)}</b><small>${this.t(`decideKindHint_${k}`)}</small></span></label>`;
    const days = [...(kind === "snooze" || (kind === "keep" && d.critical) ? [] : [0]), 7, 30, 90, 365].map(n => `<option value="${n}" ${Number(d.days) === n ? "selected" : ""}>${this.t("decideHow")}: ${n ? this.t("decideDays", { n }) : this.t("decideForever")}</option>`).join("");
    return `${tiles ? `<div class="statusopts" role="radiogroup" aria-label="${this.esc(this.t("decideKind"))}">${["keep", "snooze", "ignore"].map(opt).join("")}</div>` : ""}
      <div class="statusrow"><span class="fieldlab">${this.t(kind === "keep" ? "decideReasonNeeded" : "decideReason")}${d.before ? `<small>${this.esc(this.t("decideReasonBefore", { reason: d.before }))}</small>` : ""}</span><input data-${p}-reason maxlength="200" autocomplete="off" value="${this.esc(d.reason)}" aria-label="${this.esc(this.t("decideReason"))}" placeholder="${this.esc(d.before ? this.t("decideReasonBefore", { reason: d.before }) : this.t(kind === "keep" ? "decideReasonNeeded" : "decideReason"))}">
      <select data-${p}-days aria-label="${this.esc(this.t("decideHow"))}">${days}</select></div>
      ${this.reasonChips(kind)}
      ${kind === "keep" ? this.keepHint(d, p === "bulk") : ""}
      ${kind === "keep" && d.critical ? `<small class="factnote">${this.t("statusCriticalHint")}</small>` : ""}
      ${this.statusEffect(d, kind, p === "bulk")}`;
  }

  // Ready-made reasons for "intended": a click fills the reason field, which stays editable.
  reasonChips(kind = "keep") {
    const chips = kind === "ignore" ? ["f1", "f2", "f3"] : kind === "keep" ? ["1", "2", "3", "4"] : [];
    if (!chips.length) return "";
    return `<div class="reasonchips" role="group" aria-label="${this.esc(this.t("reasonChipsLabel"))}">${chips.map(n => `<button type="button" class="chip" data-reason-chip="${this.esc(this.t(`reasonChip${n}`))}">${this.t(`reasonChip${n}`)}</button>`).join("")}</div>`;
  }

  // A status on the finding of an outage ends the outage: its follow-ups then count one by one. When the object can carry
  // a mark, the form says so and offers the mark, which hides the outage and what follows from it.
  outageStatusHint(f) {
    if (!["device.down", "config_entry.not_loaded", "app.stopped_in_use"].includes(f.rule_id) || f.ignored) return "";
    const cause = this.causeList().find(c => c.finding_key === f.key), n = cause ? cause.follower_count || 0 : 0;
    const key = this.findingKey(f), object = this.findObject(key);
    if (!n || !object || !MARK_TYPES.includes(object.object_type) || object.mark) return "";
    const btn = `<button type="button" class="btn" ${this.dsegAttrs([f.key], "object", "note")}><ha-icon icon="${FSEL_ICONS.mark}"></ha-icon>${this.t("outageMarkInstead")}</button>`;
    return `<div class="notice warn outagehint"><ha-icon icon="mdi:information-outline"></ha-icon><div><p>${this.esc(this.t(n === 1 ? "outageStatusHint1" : "outageStatusHint", { n: this.formatNumber(n) }))}</p>${btn}</div></div>`;
  }

  // Findings that only report "unknown": the fitting answer lies in the field "objects", so the status form points there.
  unknownStatusHint(keys, from = "row") {
    if (!this.unknownRuleFits(keys.map(k => this.findingByKey(k)).filter(Boolean))) return "";
    const btn = `<button type="button" class="btn" ${this.dsegAttrs(keys, "object", "unknown", from)}><ha-icon icon="${FSEL_ICONS.exc}"></ha-icon>${this.t("unknownNormal")}</button>`;
    return `<div class="notice outagehint"><ha-icon icon="mdi:information-outline"></ha-icon><div><p>${this.esc(this.t(keys.length === 1 ? "unknownStatusHint1" : "unknownStatusHint"))}</p>${btn}</div></div>`;
  }

  // What a decision can reach for these findings: their status, a note or the "unknown" rule on their objects, a rule for all of this kind.
  decisionFields(keys) {
    const list = keys.map(k => this.findingByKey(k)).filter(Boolean);
    const objects = [...new Set(list.map(f => this.findingKey(f)))].map(k => this.findObject(k)).filter(Boolean);
    const note = objects.some(o => MARK_TYPES.includes(o.object_type) && !o.mark), unknown = this.unknownRuleFits(list);
    return { list, objects, note, unknown, finding: list.some(f => !f.ignored || f.ignored_by === "user"), object: note || unknown, kind: objects.some(o => this.excTargetOf(o)) };
  }

  // The first question of every decision form: what it applies to. Only these findings, their objects (a note, or "unknown is
  // normal here"), or all of this kind (a rule). A field nothing fits is left out; with one field left there is no question.
  // from says where the form stands: "row" under a finding or on its page, "bulk" above the list.
  decisionSegment(keys, on, from = "row") {
    if (!keys?.length) return "";
    const can = this.decisionFields(keys), fields = ["finding", "object", "kind"].filter(v => can[v] || v === on);
    if (fields.length < 2) return "";
    const label = v => v === "finding" ? (keys.length === 1 ? "decideScope_finding" : "bulkScope_finding") : v === "object" ? (can.objects.length === 1 ? "dseg_object1" : "dseg_object") : "dseg_kind";
    const hint = { finding: "decideScopeHint_finding", object: "dsegHint_object", kind: "dsegHint_kind" }[on];
    const attr = `data-dseg-keys="${this.esc(JSON.stringify(keys))}" data-dseg-from="${from}"`;
    return `<div class="dsegwrap"><div class="dtabs dseg" role="radiogroup" aria-label="${this.esc(this.t("dseg"))}">${fields.map(v => `<button type="button" role="radio" aria-checked="${v === on}" class="${v === on ? "on" : ""}" data-dseg="${v}" ${attr}>${this.t(label(v))}</button>`).join("")}</div><small class="factnote">${this.t(hint)}</small></div>`;
  }

  // A button elsewhere (the page Fix, a hint in the form) that opens a field of the same dialog for these findings.
  dsegAttrs(keys, field, kind = "", from = "row") {
    return `data-dseg="${field}"${kind ? ` data-dseg-kind="${kind}"` : ""} data-dseg-keys="${this.esc(JSON.stringify(keys))}" data-dseg-from="${from}"`;
  }

  // "Unknown is normal here" as a tile in front of the kinds of a note: the rule narrowed to unknown, offered as an object option.
  unknownTile(keys, on, from = "row") {
    if (!this.unknownRuleFits(keys.map(k => this.findingByKey(k)).filter(Boolean))) return "";
    return `<label class="statusopt green${on ? " on" : ""}"><input type="radio" name="dseg-unknown" value="unknown" data-dseg-unknown data-dseg-keys="${this.esc(JSON.stringify(keys))}" data-dseg-from="${from}" ${on ? "checked" : ""}><i class="stico"><ha-icon icon="${FSEL_ICONS.exc}"></ha-icon></i><span><b>${this.t("unknownNormal")}</b><small>${this.t("unknownNormalSub")}</small></span></label>`;
  }

  // From one field of the question to another: the form of that field opens for the same findings, with the reason typed so far.
  // kind is the tile picked in the field "objects": a kind of note, "unknown", or "note" for a note of the usual kind.
  async switchDecision(field, keys, from = "row", kind = "") {
    const list = keys.map(k => this.findingByKey(k)).filter(Boolean);
    if (!list.length) return;
    const reason = this.decide?.reason || this.bulk?.reason || this.markForm?.reason || this.excForm?.note || "";
    const objects = [...new Set(list.map(f => this.findingKey(f)))], at = this._formAt, row = from === "row" && keys.length === 1;
    this.decide = null; this.bulk = null; this.markForm = null; this.excForm = null; this._formAt = at;
    if (field === "finding") {
      if (row) { this.openDecide(keys[0], "keep"); if (this.decide && reason) { this.decide.reason = reason; this.render(); } return; }
      this.findSel = new Set(keys); this.openBulkForm("status", reason); return;
    }
    if (kind === "note") kind = "";
    else if (field === "object" && (kind === "unknown" || (!kind && this.unknownRuleFits(list)))) {
      await this.openExceptionFor(objects, "unknown", keys, "object", from);
      if (this.excForm && reason) { this.excForm.note = reason; this.render(); }
      return;
    }
    if (field === "object") {
      if (row && objects.length === 1) {
        if (this.view === "fix") this.openMark(objects[0]); else await this.openMarkHere(objects[0]);  // the page Fix holds it under its finding
        if (this.markForm) { this.markForm.keys = keys; if (kind) this.markForm.kind = kind; if (reason && this.markForm.fresh) this.markForm.reason = reason; this.markDefaults(this.markForm); this.render(); }
        return;
      }
      this.findSel = new Set(keys); this.openBulkForm("mark", reason); if (kind && this.bulk) { this.bulk.markKind = kind; this.render(); }
      return;
    }
    await this.openExceptionFor(objects, this.unknownRuleFits(list) ? "unknown" : "", keys, "kind", from);
    if (this.excForm && reason) { this.excForm.note = reason; this.render(); }
  }

  // On the page Fix the entry picks the kind: the form then holds only its fields, and the hints are entries of their own there.
  decideForm(f, opts = {}) {
    const d = this.decide;
    return `<form class="polform statusform" data-decide-form="${this.esc(f.key)}">${opts.fix ? "" : `${this.outageStatusHint(f)}${this.unknownStatusHint([f.key])}`}${this.statusFields(d, "decide", d.kind, !opts.fix)}${opts.extra || ""}
      <div class="mbtns"><button type="button" class="btn quiet" data-decide-cancel>${this.t("cancelRun")}</button><button type="submit" class="btn primary">${this.t("saveOptions")}</button></div>
      ${d.error ? `${this.notice("err", this.t(d.error))}` : ""}</form>`;
  }

  // Another kind in the form: its days, and in the cleanup its reason too while the person has not written one.
  decideKindSet(kind) {
    const d = this.decide, plain = !d.reason || [this.fcReason?.("keep"), this.fcReason?.("snooze")].includes(d.reason);
    d.kind = kind; d.error = "";
    d.days = d.fc ? this.fcStatusDays(kind) : this.defaultDays(kind);
    if (d.fc && plain) d.reason = this.fcReason(kind);
    this.render();
  }

  openDecide(key, kind = "ignore") {
    const found = this.data.findings.find(f => f.key === key), note = this.markForm && this.findingKey(found || {}) === (this.markForm.at || this.markForm.key) ? this.markForm : null;
    // What was just typed in the note of this object comes along; a reason that is saved there already stays there.
    const typed = note && note.reason !== (this.findObject(note.key)?.mark?.reason || "") ? note.reason : "";
    if (note && !(this.selected && this.objectKey(this.selected) === (note.at || note.key))) this.markForm = null;
    this.decide = { key, kind, days: this.defaultDays(kind), critical: this.findingCritical(found), reason: typed, error: "" };
    // On the page Fix opened from a card of the cleanup the decision is one of the cleanup (days, reason, history).
    if (this.view === "fix" && this.fixFc) Object.assign(this.decide, { fc: true, days: this.fcStatusDays(kind), reason: typed || this.fcReason(kind) });
    this.render();
    this.shadowRoot?.querySelector?.("[data-decide-kind]:checked")?.focus?.();
  }

  // The form closes without an answer: the focus goes back to what opened it, in a row to its menu.
  closeDecide() {
    const d = this.decide;
    this.decide = null; this.render();
    if (!d || d.fc) return;  // a card of the cleanup keeps the focus itself
    // The page Fix has no opener: the focus goes back to its answers.
    if (this.view === "fix") { (this.shadowRoot?.querySelector?.(".fixopts input:checked") || this.shadowRoot?.querySelector?.(".fixopts input"))?.focus?.(); return; }
    const opener = this.shadowRoot?.querySelector?.(`[data-decide-open="${String(d.key).replace(/["\\]/g, "\\$&")}"]`);
    (opener?.closest?.("details.rowmenu")?.querySelector("summary") || opener)?.focus?.();
  }

  async commitDecide() {
    const d = this.decide;
    if (!d || d.busy) return;  // a double click sends it once
    if (d.kind === "keep" && !d.reason.trim()) { d.error = "decideNeedReason"; this.render(); return; }
    if (d.kind === "snooze" && !Number(d.days)) d.days = 30;
    if (d.kind === "keep" && d.critical && !Number(d.days)) d.days = this.keepDays(true);
    const keys = d.keys || [d.key], decided = [], undo = [];
    const follows = d.fc && !d.edit ? this.fcFollowerKeys(keys, d.kind).map(k => this.data.findings.find(x => x.key === k && !x.ignored)).filter(Boolean) : [];
    // What was decided goes into the history of the cleanup, also when a later one of the same action failed.
    // Changing an outage changes its follow-ups with it; sent on their own they would leave it.
    const handled = new Set();
    const record = () => {
      if (!d.fc || d.edit || !decided.length) return;
      try {
        const own = decided.filter(x => keys.includes(x.key)), first = own[0] || decided[0], owner = own.length > 1 ? this.ownerKey(first) : this.findingKey(first);
        this.fcNotify(this.fcLogAdd({ stage: this.fcWiz?.step, key: first.key, keys: decided.map(x => x.key), n: own.length || 1, action: d.kind === "keep" ? "keep" : d.kind === "snooze" ? "later" : "hidden", name: this.findObject(owner)?.name || first.object_id }));
      } catch (err) { this.noteError?.("action", err); }  // the history is a convenience; the decision stands
      if (decided.some(x => x.key === this.fcFocus)) this.fcFocus = "";
    };
    d.busy = true;
    try {
      for (const key of keys) {
        if (handled.has(key)) continue;
        const msg = { type: "ha_housekeeper/ignore", finding_key: key, ignored: true, kind: d.kind, reason: d.reason.trim(), ...(d.fc ? { source: "cleanup" } : {}) };
        if (Number(d.days)) msg.days = Number(d.days);
        const reply = await this._hass.callWS(msg);
        if (reply?.undo) undo.push(reply.undo);
        const finding = this.data.findings.find(f => f.key === key);
        if (finding) {
          const until = msg.days ? new Date(Date.now() + msg.days * 864e5).toISOString() : null;
          finding.ignored = true; finding.ignored_by = "user"; finding.resurfaced = false;
          finding.ignore_info = { kind: d.kind, reason: msg.reason, until, at: new Date().toISOString() };
          decided.push(finding);
          this._rev++;
        }
        if (d.fc && !d.edit) this.fcTakenAlong(reply, follows, d.kind, d.reason.trim(), Number(d.days) || 0, decided);
        if (d.edit) (reply?.followers || []).forEach(k => handled.add(k));
      }
      record();
      this.decide = null;
      this.render();
      this.fixOneDone();
      await this.reloadAfterDecision();
      if (!d.fc) this.decisionToast(undo, d.kind);  // the cleanup keeps its own history with "undo"
      return;
    } catch (err) {
      // The form stays open with the reason the person typed; the ones already decided are not sent again.
      d.busy = false;
      record();
      if (d.keys && decided.length) d.keys = keys.filter(k => !handled.has(k) && !decided.some(x => x.key === k));
      d.error = this.errText(err);
      if (decided.length) this.noteError?.("action", err);
    }
    this.render();
    if (decided.length) await this.reloadAfterDecision();
  }

  // The findings of one object with what can be decided about each; the detail page shows them in the card of actions.
  findingRows(key, item = this.findObject(key)) {
    const list = this.data.findings.filter(f => this.findingKey(f) === key);
    if (!list.length) return "";
    // An open finding leads to the page Fix like its row in the list: "Edit …" is the button, the rest of the row menu sits beside it
    // (the label has its own control on this page). Its direct steps are ways of that page now.
    const more = f => {
      const groups = this.findingActionGroups(f, true).map(g => g.filter(a => a.label !== "actEdit" && a.label !== "fselLabel"));
      if (f.rule_id === "entity.possible_duplicate") groups.unshift([{ icon: "mdi:check-circle-outline", label: "notDuplicate", attr: `data-notdup="${this.esc(f.key)}"`, sub: "" }]);
      const list = groups.filter(g => g.length), total = list.reduce((n, g) => n + g.length, 0), button = a => `<button class="btn" ${a.attr}><ha-icon icon="${a.icon}"></ha-icon>${this.t(a.label)}</button>`;
      if (!total) return "";
      if (total === 1) return button(list[0][0]);
      return `<details class="rowmenu actmenu"><summary class="btn">${this.t("actMenu")}<ha-icon icon="mdi:chevron-down"></ha-icon></summary><div class="menupop">${list.map(g => g.map(a => this.actionMenuItem(a)).join("")).join('<hr class="menusep">')}</div></details>`;
    };
    // A form of the page Fix stays there: the page of an object opened over it shows its buttons.
    const inline = f => this.view !== "fix" && this.decide && this.decide.key === f.key;
    const hideButton = f => inline(f) ? `${this.decisionSegment([f.key], "finding")}${this.decideForm(f)}`
      : `<div class="fbtns"><button class="btn primary" data-fix-open="${this.esc(f.key)}"><ha-icon icon="mdi:wrench-outline"></ha-icon>${this.t("actEdit")}</button>${more(f)}</div>`;
    // A decided finding offers what its row menu offers: back, change, or the way to what hides it.
    const decidedPart = f => inline(f) ? `${this.decisionSegment([f.key], "finding")}${this.decideForm(f)}` : this.decidedButtons(f);
    const rows = list.map(f => `<div class="finding"><div><strong>${this.textWithIdLink(this.findingTitle(f), f.affected_object)}</strong><small class="fmeta">${this.pill(f.classification)}${f.confidence === null || f.confidence === undefined ? "" : `<span class="nw">${this.t("certainty")}: ${Math.round(f.confidence * 100)} %</span>`}${f.ignored ? ` · ${this.esc(f.mark ? this.markLine(f.mark) : this.decisionLabel(f))}` : ""}${f.resurfaced ? ` · ${this.t("dueLabel")}` : ""}</small>${f.impact ? `<small>${this.esc(this.impactLine(f))}</small>` : ""}${f.evidence?.[0]?.location ? `<small class="fspot">${this.esc(this.sourceSpot(f.evidence[0].location))}</small>` : ""}${this.corrLine(f.key) ? `<small>${this.corrLine(f.key)}</small>` : ""}${f.ignored_by === "label" ? `<small>${this.t("ignoredByLabel")}</small>` : ""}${f.ignore_rule ? `<small>${this.esc(this.findingRuleLine(f))}</small>` : ""}</div>${f.ignored ? decidedPart(f) : hideButton(f)}</div>`).join("");
    return rows;
  }
}
Object.assign(TEXT.de, {
  refersTo: "Verweist auf {kind} {target}",
  statusNoteText: "Die Liste zeigt den Status „{status}“. Die Kacheln oben zählen die offenen Befunde; ein Klick darauf schaltet zurück auf „Offen“.", statusNoteBack: "Zu den offenen", statusNoteHidden: "Ausgeblendet durch deinen Status, eine Objekt-Notiz, eine Ausnahmeregel oder ein Label; der Filter „Gründe“ trennt sie.",
});
Object.assign(TEXT.en, {
  refersTo: "Refers to {kind} {target}",
  statusNoteText: "The list shows the status “{status}”. The tiles above count the open findings; a click on one goes back to “Open”.", statusNoteBack: "To the open ones", statusNoteHidden: "Hidden by your status, an object note, an exception rule or a label; the “Reasons” filter tells them apart.",
});
