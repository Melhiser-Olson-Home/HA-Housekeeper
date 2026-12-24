// PoliciesMixin: quality rules you switch on and the objects that break them; mixed into the panel in 99-register.js.
// Which limits a rule lets the person set; most have one under the rule's own name.
const POL_LIMITS = Object.fromEntries(["state_rate", "automation_triggers", "dashboard_size", "recorder_unused", "user_inactive", "user_old_tokens", "companion_silent"].map(id => [id, [id]]));
// The groups of the tab "Rules"; every rule stands in exactly one (a test compares them with the server).
const POL_GROUPS = {
  names: ["entity_area", "device_area", "battery_device", "duplicate_name", "naming_scheme", "entity_id_suffix", "entity_id_address", "device_model", "area_empty", "label_unused"],
  autos: ["automation_description", "automation_label", "default_name", "script_description", "script_label", "automation_triggers", "automation_literal_ids", "turn_on_only", "battery_no_automation"],
  helpers: ["template_unused", "template_guard", "template_no_unique_id", "helper_write_only", "helper_area", "helper_cycle", "helper_duplicate", "statistic_helper_source", "group_members"],
  recorder: ["state_rate", "recorder_unused", "recorder_retention", "statistics_unit", "statistics_class"],
  dashboards: ["dashboard_disabled_entities", "dashboard_duplicate_cards", "dashboard_size", "resource_dead"],
  security: ["exposure_sensitive", "user_inactive", "user_old_tokens", "user_dead_tokens", "companion_silent"],
  hacs: ["hacs_archived", "hacs_blocked"],
};
// The recommended start: rules that are seldom wrong and mostly name something worth doing.
const POL_START = ["device_area", "duplicate_name", "helper_cycle"];
// On from the start (DEFAULT_ON on the server): they alone do not end the recommended start.
const POL_DEFAULT = ["hacs_archived", "hacs_blocked", "dashboard_disabled_entities", "statistics_unit", "statistics_class", "resource_dead", "user_dead_tokens"];
// The page that shows the same in full: view and tab.
const POL_PAGES = {
  user_inactive: ["persons", "people"], user_old_tokens: ["persons", "tokens"], user_dead_tokens: ["persons", "tokens"], companion_silent: ["persons", "people"],
  state_rate: ["recorder", "load"], recorder_unused: ["recorder", "load"], recorder_retention: ["recorder", "db"], hacs_archived: ["components", "hacs"], hacs_blocked: ["components", "hacs"], resource_dead: ["storage", "misc"],
};
const PERSON_RULES = ["user_inactive", "user_old_tokens", "companion_silent"];
POL_LIMITS.recorder_retention = ["recorder_retention", "recorder_retention_gb"];

class PoliciesMixin {
  async loadPolicies() {
    this.policiesLoading = true; this.policiesError = ""; this.render();
    if (this.view === "dataflow" && this.sysState("dataflow").data) this.sysLoad("dataflow"); // an exception made there shows there
    try { this.policies = await this._hass.callWS({ type: "ha_housekeeper/policies" }); this.policiesAt = new Date().toISOString(); }
    catch (err) { this.policiesError = this.errText(err); }
    this.policiesLoading = false; this.render();
    if (this.goals?.goals?.some(g => g.rule) && !this.goalsLoading) this.loadGoals(); // they count what the rules find
  }

  // Loads on the first visit; the answer is computed from the last scan and needs no recorder.
  ensurePolicies() {
    if (this.policiesLoading || this._policiesRequested) return;
    this._policiesRequested = true;
    setTimeout(() => this.loadPolicies(), 0);
  }

  // Saves one setting of the rules. `at` is the rule or limit it belongs to: an error stands there and what was
  // typed stays; `drafts` are the fields that are settled once it is saved.
  async changePolicy(call, at = "", drafts = []) {
    if (this.view === "policies") (this.viewTab ||= {}).policies ||= "rules"; // a first violation must not move the page to its tab
    this.polErr = null;
    try { await this._hass.callWS(call); }
    catch (err) { this.polErr = { at, text: this.t("actionFailed", { detail: this.errText(err) }) }; this.render(); return; }
    for (const key of drafts) delete this.polDrafts?.[key];
    this.toast(this.t("polSaved"));
    await this.loadPolicies();
  }

  // What the rules that are off would report; read again with every answer about the rules, the old numbers stay
  // meanwhile. Without it a rule that is off just says so.
  ensurePolPreview() {
    if (!this.policies || this._polPreviewFor === this.policies) return;
    this._polPreviewFor = this.policies;
    setTimeout(async () => {
      try { this.polPreview = (await this._hass.callWS({ type: "ha_housekeeper/policy_preview" })).rules || {}; }
      catch (_) { this.polPreview = {}; }
      this.scheduleRender();
    }, 0);
  }

  // Switches the recommended rules on together; undo takes back only what this changed.
  async polStart() {
    const rules = POL_START.filter(id => !this.polStartOff?.has(id));
    if (!rules.length || this.polStartBusy) return;
    const send = (ids, enabled) => this._hass.callWS({ type: "ha_housekeeper/set_policies", rules: ids, enabled });
    this.polStartBusy = true; this.polErr = null; (this.viewTab ||= {}).policies ||= "rules"; this.render();
    try {
      const { changed } = await send(rules, true);
      await this.loadPolicies();
      if (changed.length) this.toast(this.tCount("polStarted", changed.length), false, 0, { label: this.t("mcpUndo"), run: async () => {
        try { await send(changed, false); } catch (err) { this.toast(this.t("actionFailed", { detail: this.errText(err) }), true); }
        await this.loadPolicies();
      } });
    } catch (err) { this.polErr = { at: "start", text: this.t("actionFailed", { detail: this.errText(err) }) }; }
    this.polStartBusy = false; this.render();
  }

  polFail(at, text) {
    this.polErr = { at, text }; this.render();
    return Promise.resolve();
  }

  addPolicyPrefix(domain, prefix) {
    domain = (domain || "").trim(); prefix = (prefix || "").trim();
    if (!domain || !prefix) return Promise.resolve();
    Object.assign(this.polDrafts ||= {}, { domain, prefix });
    if (!/^[a-z0-9_]+$/.test(domain) || !/^[a-z0-9_]+$/.test(prefix)) return this.polFail("naming_scheme", this.t("polPrefixBad"));
    return this.changePolicy({ type: "ha_housekeeper/set_policy_prefix", domain, prefix }, "naming_scheme", ["domain", "prefix"]);
  }

  removePolicyPrefix(domain) {
    return this.changePolicy({ type: "ha_housekeeper/set_policy_prefix", domain, prefix: "" }, "naming_scheme");
  }

  polItemNote(item) {
    if (item.dead) return `<small>${this.t(`resDead_${item.dead}`)}</small>`;
    if (item.used_by) return `<small>${this.esc(this.archPlaces(item))}</small>`;
    if (item.keep_days !== undefined) return `<small>${this.esc(this.t("polRetention", { days: item.keep_days, size: this.formatBytes(item.db_bytes) }))}</small>`;
    if (item.also?.length) return `<small>${this.esc(this.t(TEXT[this.lang]?.[`polAlso_${item.rule}`] ? `polAlso_${item.rule}` : "polAlso", { ids: item.also.join(", ") }))}</small>`;
    if (item.idle_days !== undefined) return `<small>${this.esc(this.t("polIdle", { n: this.formatNumber(item.idle_days) }))}</small>`;
    if (item.days !== undefined) return `<small>${this.esc(this.t("polDays", { n: this.formatNumber(item.days) }))}</small>`;
    if (item.rule === "user_inactive") return `<small>${this.t("polNoLogin")}</small>`;
    if (item.count !== undefined) return `<small>${this.esc(this.tCount("polTriggers", item.count))}</small>`;
    if (item.rate !== undefined) return `<small>${this.esc(this.t("polRate", { n: this.formatNumber(item.rate) }))}</small>`;
    if (item.expected) return `<small>${this.esc(this.t("polExpected", { prefix: item.expected }))}</small>`;
    return "";
  }

  // The prefix of each domain for the naming scheme: a row per prefix with a remove button, and a small form to add one.
  polPrefixEditor() {
    const entries = Object.entries(this.policies?.prefixes || {});
    const rows = entries.map(([domain, prefix]) => `<div class="row politem"><span class="tile mute"><ha-icon icon="mdi:format-letter-starts-with"></ha-icon></span><span class="row-text"><strong>${this.esc(domain)}</strong><small>${this.esc(this.t("polPrefixIs", { prefix }))}</small></span>${this.rowMenuHtml([["mdi:delete-outline", "polPrefixRemove", `data-policy-prefix-remove="${this.esc(domain)}"`]])}</div>`).join("");
    const form = `<div class="row politem polform"><label class="sr-only" for="polDomain">${this.t("polPrefixDomain")}</label><input id="polDomain" data-pol-draft="domain" value="${this.esc(this.polDrafts?.domain || "")}" type="text" placeholder="${this.esc(this.t("polPrefixDomain"))}" autocomplete="off" maxlength="40"><label class="sr-only" for="polPrefix">${this.t("polPrefixValue")}</label><input id="polPrefix" data-pol-draft="prefix" value="${this.esc(this.polDrafts?.prefix || "")}" type="text" placeholder="${this.esc(this.t("polPrefixValue"))}" autocomplete="off" maxlength="30"><button class="btn" data-policy-prefix-add>${this.t("polPrefixAdd")}</button></div>`;
    return `${rows}${form}${entries.length ? "" : `<p class="factnote">${this.t("polPrefixNone")}</p>`}`;
  }

  // The limits of a rule; what was typed but not saved stays while something else changes.
  polLimitEditor(rule) {
    const rows = (POL_LIMITS[rule.id] || []).map(key => {
      const l = this.policies?.limits?.[key];
      if (!l) return "";
      const id = `polLimit-${key}`;
      return `<div class="row politem polform"><label for="${id}">${this.t(key === "state_rate" ? "polLimit" : `polLimit_${key}`)}</label><input id="${id}" type="number" min="${l.min}" max="${l.max}" data-pol-draft="${key}" value="${this.esc(this.polDrafts?.[key] ?? l.value)}"><small class="muted">${this.t("polLimitRange", { min: this.formatNumber(l.min), max: this.formatNumber(l.max) })}</small><button class="btn" data-policy-limit-save="${key}">${this.t("polLimitSave")}</button></div>`;
    }).join("");
    return rows;
  }

  setPolicyLimit(value, rule) {
    (this.polDrafts ||= {})[rule] = value;
    const limit = Number.parseInt(value, 10), l = this.policies?.limits?.[rule];
    if (!Number.isFinite(limit) || (l && (limit < l.min || limit > l.max))) return this.polFail(rule, l ? this.t("polLimitBad", { min: this.formatNumber(l.min), max: this.formatNumber(l.max) }) : this.t("polLimitNone"));
    return this.changePolicy({ type: "ha_housekeeper/set_policy_limit", limit, rule }, rule, [rule]);
  }

  // What a rule checks, with the limits that are set right now.
  polDesc(rule) {
    const limits = this.policies?.limits || {};
    return this.t(`polDesc_${rule}`, { n: this.formatNumber(limits[rule]?.value ?? 0), gb: this.formatNumber(limits.recorder_retention_gb?.value ?? 0) });
  }

  // What was decided about a violation. "Left out" is the plain case; older choices keep their name.
  polDecision(item) {
    const info = item.ignore_info;
    if (info && info.kind !== "ignore") return this.decisionLabel(item);
    const until = info?.until ? this.t("decideUntil", { date: this.formatDate(info.until) }) : "";
    return [this.t("polHiddenLabel"), until, info?.reason || ""].filter(Boolean).join(" · ");
  }

  // The short form to leave violations out: a reason if wanted and how long. `bulk` is the one under the selection bar.
  polExemptForm(own = "polExemptTitle") {
    const x = this.polEx, n = x.keys.length;
    const title = n === 1 && !x.bulk ? this.t(own) : this.t("polExemptTitleN", { n: this.formatNumber(n) });
    const days = [0, 30, 90, 365].map(d => `<option value="${d}" ${x.days === d ? "selected" : ""}>${d ? this.t("decideDays", { n: d }) : this.t("polExemptForever")}</option>`).join("");
    const fields = `<div class="statusrow"><input data-polex-reason maxlength="200" autocomplete="off" value="${this.esc(x.reason)}" aria-label="${this.esc(this.t("decideReason"))}" placeholder="${this.esc(this.t("decideReason"))}"><select data-polex-days aria-label="${this.esc(this.t("polExemptFor"))}">${days}</select></div>${x.error ? this.notice("err", x.error) : ""}`;
    const go = `<button type="submit" class="btn primary" ${x.busy ? 'disabled aria-busy="true"' : ""}>${this.t("polExemptGo")}</button>`;
    return x.bulk ? `<form class="actionarea" data-polex-form>${this.actionHead(title, "data-polex-cancel")}${fields}${this.actionFoot("data-polex-cancel", go)}</form>`
      : `<form class="polform statusform" data-polex-form><strong>${title}</strong>${fields}<div class="mbtns"><button type="button" class="btn quiet" data-polex-cancel>${this.t("cancelRun")}</button>${go}</div></form>`;
  }

  openExempt(keys, bulk = false) {
    if (!keys.length) return;
    this.polEx = { keys, bulk, reason: "", days: 0, error: "", busy: false };
    this.bulk = null;
    this.render();
    this.shadowRoot?.querySelector?.("[data-polex-reason]")?.focus?.();
  }

  closeExempt() {
    const x = this.polEx;
    this.polEx = null; this.render();
    if (!x || x.bulk) return;
    const opener = this.shadowRoot?.querySelector?.(`[data-polex-open="${String(x.keys[0]).replace(/["\\]/g, "\\$&")}"]`);
    opener?.closest?.("details.rowmenu")?.querySelector("summary")?.focus?.();
  }

  async commitExempt() {
    const x = this.polEx, undo = [];
    if (!x || x.busy) return;
    x.busy = true; x.error = ""; this.render();
    try {
      // One by one; what went through leaves the list, so another try only sends the rest.
      for (const key of [...x.keys]) {
        const reply = await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: key, ignored: true, kind: "ignore", reason: x.reason.trim(), ...(x.days ? { days: x.days } : {}) });
        if (reply?.undo) undo.push(reply.undo);
        x.keys = x.keys.filter(k => k !== key);
        this.polSel?.delete(key);
      }
      this.polEx = null;
    } catch (err) { x.busy = false; x.error = this.errText(err); }
    this.polToast("polExempted", undo);
    await this.loadPolicies();
  }

  // Says how many were left out or taken back, with the way back.
  polToast(text, undo) {
    if (undo.length) this.toast(this.tCount(text, undo.length), false, 0, { label: this.t("mcpUndo"), run: async () => { await this.undoDecisions(undo); await this.loadPolicies(); } });
  }

  // Violations that were left out count again.
  async polTakeBack(keys) {
    const undo = [];
    const failed = await this.runBulk(keys, async key => {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: key, ignored: false });
      if (reply?.undo) undo.push(reply.undo);
      this.polSel?.delete(key);
    });
    if (!failed) this.polToast("polTakenBack", undo);
    await this.loadPolicies();
  }

  bindPolExempt(root) {
    root.querySelectorAll("[data-polex-open]").forEach(el => el.onclick = () => this.openExempt([el.dataset.polexOpen]));
    root.querySelectorAll("[data-polex-form]").forEach(form => {
      form.onsubmit = ev => { ev.preventDefault(); this.commitExempt(); };
      form.querySelector("[data-polex-reason]").oninput = ev => { this.polEx.reason = ev.target.value; };
      form.querySelector("[data-polex-days]").onchange = ev => { this.polEx.days = Number(ev.target.value); };
      form.onkeydown = ev => { if (ev.key === "Escape") { ev.preventDefault(); this.closeExempt(); } };
    });
    root.querySelectorAll("[data-polex-cancel]").forEach(el => el.onclick = () => this.closeExempt());
    root.querySelectorAll("[data-polex-object]").forEach(el => el.onclick = async () => {
      const object = this.findObject(el.dataset.polexObject);
      if (!object) return;
      this.markForm = null; this._pendingTab = null;
      await this.openObject(object);
      this.detailTab = "overview"; this.render();  // also when its page is open already
    });
  }

  // The pieces of a violation that the compact row (the object's own page) and the table of the policies page share.
  polItemParts(item) {
    const pill = item.ignored ? `<span class="pill mute">${this.t(item.by === "label" ? "polByLabel" : item.by === "rule" ? "hidByRule" : "polHiddenLabel")}</span>` : "";
    const due = item.resurfaced ? `<span class="pill warn">${this.t("dueLabel")}</span>` : "";
    const decision = item.ignored && item.by === "user" ? `<small>${this.esc(this.polDecision(item))}</small>` : "";
    const form = !this.polEx?.bulk && this.polEx?.keys[0] === item.key ? this.polExemptForm() : "";
    const open = this.polIsOpen(item), main = this.polMainAction(item);
    // The menu of a row: the fix that folds it open (not once it is open), hide or show, and open the object.
    const hide = item.by === "label" || item.by === "rule" ? null : item.ignored ? ["mdi:eye-outline", "polShow", `data-policy-ignore="${this.esc(item.key)}" data-policy-value="0"`] : ["mdi:eye-off-outline", "polExempt", `data-polex-open="${this.esc(item.key)}"`];
    const act = this.rowMenuHtml([!open && main ? ["mdi:wrench-outline", main, `data-pol-open="${this.esc(item.key)}"`] : null, hide, item.dead ? ["mdi:format-list-bulleted", "resShowList", this.resJump(item)] : ["recorder", "system", "user"].includes(item.object_type) ? null : ["mdi:open-in-new", "decOpenObject", `data-object="${this.esc(`${item.object_type}:${item.object_id}`)}"`]]);
    return { pill, due, decision, form, open, act };
  }

  // The compact row of the object's own page: the violation with its note and fix, no table around it.
  polItemRow(item) {
    const { pill, due, decision, form, open, act } = this.polItemParts(item);
    const chev = this.expandBtn("data-pol-open", item.key, open, this.t(open ? "polCloseRow" : "polOpenRow"));
    const detail = open ? this.polDetail(item) : "";
    return `<div class="row politem${open ? " open" : ""}" data-pol-row="${this.esc(item.key)}">${chev}<span class="row-text"><strong>${this.esc(item.name)}</strong>${this.rowId(item.object_id, item.rule ? this.t(`polRule_${item.rule}`) : "")}${this.polItemNote(item)}${decision}${detail}</span>${due}${pill}${act}</div>${form}`;
  }

  // The violations of one object, on its overview: the same rows as in the policies view, so a fix can be made here.
  // Nothing at all when the object breaks no rule (or the rules are not loaded yet); hidden violations stay out.
  polObjectCard(item) {
    this.ensurePolicies();
    const items = (this.policies?.rules || []).filter(rule => rule.enabled)
      .flatMap(rule => rule.items.map(i => ({ ...i, rule: rule.id })))
      .filter(i => !i.ignored && i.object_type === item.object_type && i.object_id === item.object_id);
    if (!items.length) return "";
    const title = this.t(items.length === 1 ? "polObjTitleOne" : "polObjTitle", { n: this.formatNumber(items.length) });
    return `<section class="panel"><div class="panelhead"><div><h2>${title}</h2><p>${this.t("polObjHint")}</p></div><div class="actions"><button class="btn" data-view="policies">${this.t("polObjAll")}</button></div></div>${items.map(i => this.polItemRow(i)).join("")}</section>`;
  }

  // One rule on the "Rules" tab: what it checks, how many violations, and its switch. A rule that waits for numbers
  // has found nothing yet, which is no "all fine"; the line below leads to where the numbers are made.
  polRuleBlock(rule) {
    const tone = !rule.enabled || rule.pending || rule.unread ? "mute" : rule.count ? "warn" : "ok";
    const pill = this.polRulePill(rule, tone), would = !rule.enabled && this.polWould === rule.id ? this.polWouldBox(rule) : "";
    const toggle = `<input class="policyswitch" type="checkbox" role="switch" aria-label="${this.esc(this.t(`polRule_${rule.id}`))}" data-policy-toggle="${rule.id}" ${rule.enabled ? "checked" : ""}>`;
    const head = `<div class="row polrule"><span class="tile ${tone}"><ha-icon icon="mdi:clipboard-check-outline"></ha-icon></span><span class="row-text"><strong>${this.t(`polRule_${rule.id}`)}${rule.estimate ? ` <span class="pill kind" title="${this.esc(this.t("polMayErrHint"))}">${this.t("polMayErr")}</span>` : ""}</strong><small>${this.polDesc(rule.id)}${this.polPageLink(rule)}</small></span>${this.polLine(rule)}${pill}${toggle}</div>`;
    const db = rule.id === "recorder_retention";
    const wait = rule.pending ? `<p class="factnote">${this.t(db ? "polPendingDb" : "polPendingLoad")} <button type="button" class="link" data-jump="recorder" data-jump-tab="${db ? "db" : "load"}">${this.t("polPendingGo")}</button></p>` : "";
    // These limits also decide what Persons & accounts points out, so they can be set while the rule is off.
    const persons = PERSON_RULES.includes(rule.id);
    const limits = rule.enabled && rule.id === "naming_scheme" ? this.polPrefixEditor() : rule.enabled || persons ? this.polLimitEditor(rule) : "";
    const note = persons ? `<p class="factnote">${this.t("polLimitPersons")}</p>` : "";
    const error = this.polErr && [rule.id, ...(POL_LIMITS[rule.id] || [])].includes(this.polErr.at) ? this.notice("err", this.polErr.text) : "";
    const unread = rule.enabled && rule.unread ? `<p class="factnote">${this.t("polUnreadHint")}</p>` : "";
    return head + would + limits + error + note + wait + unread;
  }

  // A rule whose subject has a page of its own leads there; a rule that waits for numbers has its link below.
  polPageLink(rule) {
    const [view, tab] = POL_PAGES[rule.id] || [];
    if (!view || (rule.enabled && rule.pending)) return "";
    return ` <button type="button" class="link" data-jump="${view}" data-jump-tab="${tab}"${view === "storage" ? ' data-jump-clear="syscards"' : ""}>${this.esc(this.t("polPage", { page: this.t(view) }))}</button>`;
  }

  // What a rule that is off would find, once that is known. The naming scheme checks nothing without a prefix.
  polWouldOf(rule) {
    const p = this.polPreview?.[rule.id];
    return !p || p.pending || (rule.id === "naming_scheme" && !Object.keys(this.policies?.prefixes || {}).length) ? null : p;
  }

  // The violations per day of a rule as a small line, once there are three days of it.
  polLine(rule) {
    const points = (rule?.days || []).map(([at, value]) => ({ at, value }));
    return rule?.enabled && points.length >= SPARK_MIN_POINTS ? `<span class="polspark">${this.sparkLine(points, "bad")}</span>` : "";
  }

  // How many came and went within a week, or that the watching has only begun.
  polNews(rules) {
    const seen = rules.filter(rule => rule.since);
    if (!seen.length) return "";
    const sum = key => seen.reduce((n, rule) => n + (rule[key] || 0), 0), fresh = sum("new"), fixed = sum("fixed");
    const first = seen.map(rule => rule.since).sort()[0];
    if (!fresh && !fixed && Date.now() - Date.parse(first) < 864e5) return this.t("polWatched", { date: this.formatDate(first) });
    return this.t("polWeek", { n: this.formatNumber(fresh), fixed: this.formatNumber(fixed) });
  }

  // What stands above the violations: how many, what changed within a week, and for a single rule its line and its goal.
  polStrip(rules, picked) {
    const rule = picked && rules.find(x => x.id === picked), asked = rule ? [rule] : rules;
    const n = asked.reduce((sum, x) => sum + x.count, 0), text = n === 1 ? this.t("polCountOne") : n ? this.tCount("polCount", n) : this.t("polNone");
    const goal = rule && this.goals?.goals?.find(g => g.rule === rule.id || (g.id === "devices_without_area" && rule.id === "device_area"));
    const end = !rule ? "" : goal && goal.state !== "off" ? `<span class="pill ${GOAL_TONES[goal.state]}">${this.esc(this.t("polGoalIs", { limit: this.formatNumber(goal.limit) }))}</span>`
      : rule.id === "device_area" || goal || !this.goals ? "" : `<button type="button" class="btn" data-goal-from="${rule.id}">${this.t("polGoalSet")}</button>`;
    const news = this.polNews(asked);
    return `<div class="polstrip"><span><strong>${rule ? `${this.esc(this.t(`polRule_${rule.id}`))}: ` : ""}${this.esc(text)}</strong>${news ? `<small>${this.esc(news)}</small>` : ""}</span>${rule ? this.polLine(rule) : ""}<span class="spacer"></span>${end}</div>`;
  }

  // Since when a violation is known, for its opened row; nothing until a scan has seen it.
  polSince(item) {
    if (item.since) return this.t("polSeen", { date: this.formatDate(item.since) });
    const rule = item.since === "" && this.policies?.rules?.find(x => x.id === item.rule);
    return rule?.since ? this.t("polBefore", { date: this.formatDate(rule.since) }) : "";
  }

  // The state of a rule at the end of its row: violations lead to their list, a rule that is off shows what it would find.
  polRulePill(rule, tone) {
    const plain = text => `<span class="pill ${tone}">${this.esc(text)}</span>`;
    if (!rule.enabled) {
      const p = this.polWouldOf(rule);
      if (!p) return plain(this.t("polOff"));
      const text = `${this.t("polOff")} · ${this.polWouldText(p.count)}`;
      return p.count ? `<button type="button" class="pill mute linkpill" data-pol-would="${rule.id}" aria-expanded="${this.polWould === rule.id}">${this.esc(text)}</button>` : plain(text);
    }
    if (rule.pending) return plain(this.t("polWaits"));
    if (rule.unread) return plain(`${this.t("polUnread")}${rule.last === undefined ? "" : ` · ${this.t("polLast", { n: this.formatNumber(rule.last) })}`}`);
    if (!rule.count) return plain(this.t("polNone"));
    const text = `${rule.count === 1 ? this.t("polCountOne") : this.tCount("polCount", rule.count)}${rule.new ? ` · ${this.t("polNew", { n: this.formatNumber(rule.new) })}` : ""}`;
    return `<button type="button" class="pill warn linkpill" data-pol-viol="${rule.id}" title="${this.esc(this.t("polShowViol"))}">${this.esc(text)}<ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
  }

  polWouldText(n) { return n ? this.t("polWould", { n: this.formatNumber(n) }) : this.t("polWouldNone"); }

  // A few of the objects a rule that is off would report.
  polWouldBox(rule) {
    const p = this.polWouldOf(rule);
    if (!p?.count) return "";
    const more = p.count - p.items.length;
    const rows = p.items.map(i => `<li>${this.esc(i.name)}${i.object_type === "user" || i.name === i.object_id ? "" : ` <code>${this.esc(i.object_id)}</code>`}</li>`).join("");
    return `<div class="polwould"><strong>${this.t("polWouldTitle")}</strong><ul>${rows}</ul>${more > 0 ? `<small>${this.tCount("polWouldMore", more)}</small>` : ""}<button type="button" class="link" data-pol-switch="${rule.id}">${this.t("polSwitchOn")}</button></div>`;
  }

  // The recommended start, as long as no rule is on but those that are from the start.
  polStartCard(r) {
    if (r.rules.some(rule => rule.enabled && !POL_DEFAULT.includes(rule.id))) return "";
    const known = POL_START.map(id => r.rules.find(rule => rule.id === id)).filter(Boolean);
    const picked = known.filter(rule => !this.polStartOff?.has(rule.id)), n = picked.length;
    const found = picked.map(rule => this.polWouldOf(rule)), sum = found.every(Boolean) ? found.reduce((a, p) => a + p.count, 0) : null;
    const rows = known.map(rule => {
      const p = this.polWouldOf(rule);
      return `<label><input type="checkbox" class="selbox" data-pol-start="${rule.id}" ${this.polStartOff?.has(rule.id) ? "" : "checked"}><span>${this.t(`polRule_${rule.id}`)}</span>${p ? `<span class="pill mute">${this.esc(this.polWouldText(p.count))}</span>` : ""}</label>`;
    }).join("");
    const total = n && sum !== null ? `<span class="muted">${this.t("polStartSum", { text: sum === 1 ? this.t("polCountOne") : sum ? this.tCount("polCount", sum) : this.t("polNone") })}</span>` : "";
    const error = this.polErr?.at === "start" ? this.notice("err", this.polErr.text) : "";
    return `<section class="panel"><div class="panelhead"><div><h2>${this.t("polStartTitle")}</h2><p>${this.t("polStartHint")}</p></div></div><div class="polstart">${rows}</div>${error}<div class="polstartgo"><button type="button" class="btn primary" data-pol-start-go ${n && !this.polStartBusy ? "" : "disabled"}>${this.tCount("polStartGo", n)}</button>${total}</div></section>`;
  }

  // The tab "Rules": the recommended start, then all rules in groups that open on a click. A search or a filter opens
  // the groups that have something for it and leaves out the others.
  polRules(r) {
    this.ensurePolPreview();
    const id = "polrules", st = this.lvState(id, "", "asc"), by = st.f.state || "";
    const is = { on: rule => rule.enabled, off: rule => !rule.enabled, viol: rule => rule.enabled && rule.count > 0 };
    const q = st.q.trim().toLowerCase(), narrow = Boolean(q || is[by]);
    const fits = rule => (!q || `${this.t(`polRule_${rule.id}`)} ${this.polDesc(rule.id)}`.toLowerCase().includes(q)) && (!is[by] || is[by](rule));
    const listed = new Set(Object.values(POL_GROUPS).flat()), rest = r.rules.filter(rule => !listed.has(rule.id)); // a newer server may know more
    let shown = 0;
    const groups = [...Object.entries(POL_GROUPS).map(([key, ids]) => [key, ids.map(x => r.rules.find(rule => rule.id === x)).filter(Boolean)]), ["other", rest]].map(([key, rules]) => {
      const hits = rules.filter(fits);
      if (!hits.length) return "";
      shown += hits.length;
      const on = rules.filter(rule => rule.enabled), count = on.reduce((n, rule) => n + rule.count, 0);
      const sub = narrow ? this.t("polGroupHits", { n: this.formatNumber(hits.length), all: this.formatNumber(rules.length) }) : this.t("polGroupOn", { n: this.formatNumber(on.length), all: this.formatNumber(rules.length) });
      const error = this.polErr && hits.some(rule => [rule.id, ...(POL_LIMITS[rule.id] || [])].includes(this.polErr.at));
      return this.fold(`polg_${key}`, { title: this.t(`polGroup_${key}`), sub, tone: count ? "warn" : on.length ? "ok" : "mute", pill: count ? (count === 1 ? this.t("polCountOne") : this.tCount("polCount", count)) : "" }, hits.map(rule => this.polRuleBlock(rule)).join(""), false, narrow || error ? true : undefined);
    }).join("");
    const seg = `<div class="dtabs polseg" role="radiogroup" aria-label="${this.esc(this.t("polFilter"))}">${["", "on", "off", "viol"].map(v => `<button type="button" role="radio" aria-checked="${v === by}" class="${v === by ? "on" : ""}" data-pol-state="${v}">${this.t(`polFilter_${v || "all"}`)}</button>`).join("")}</div>`;
    const bar = `<div class="listbar"><input type="search" data-lq="${id}" value="${this.esc(st.q)}" placeholder="${this.esc(this.t("polSearch"))}" aria-label="${this.esc(this.t("polSearch"))}">${seg}<span class="viewcount" role="status">${this.t("polGroupHits", { n: this.formatNumber(shown), all: this.formatNumber(r.rules.length) })}</span></div>`;
    return `${this.polStartCard(r)}<div class="panel polrules">${bar}${groups || `<div class="emptymsg">${this.noMatches(id)}</div>`}${this.howCounted("polFootnote")}</div>`;
  }

  // The box in the table head: all rows of the page that can be picked.
  polHeadBox() {
    const ids = this._polPage || [];
    if (!ids.length) return "";
    const n = ids.filter(id => this.polSel?.has(id)).length;
    return `<input type="checkbox" class="selbox" data-pol-page ${n === ids.length ? "checked" : ""} ${n && n < ids.length ? "data-partial" : ""} aria-label="${this.esc(this.t("selectPage"))}">`;
  }

  // The violations of all switched-on rules as one table: filter by rule, search, sort, open a row for the fix.
  polViolations(r) {
    const on = r.rules.filter(rule => rule.enabled);
    if (on.some(rule => rule.items.some(i => i.object_type === "repository"))) this.sysEnsure("hacs"); // their pages are made from that list
    if (!on.length) return `<div class="panel"><div class="emptymsg"><ha-icon icon="mdi:toggle-switch-off-outline"></ha-icon>${this.t("polNoneOn")}</div></div>`;
    const id = "polviol";
    const st = this.lvState(id, "name", "asc"), onlyNew = st.f.age === "new";
    const ruleName = item => this.t(`polRule_${item.rule}`);
    const sorts = [
      { key: "name", label: "sortName", dir: "asc", get: item => item.name },
      { key: "rule", label: "polColRule", dir: "asc", get: ruleName },
      { key: "status", label: "sortStatus", dir: "asc", get: item => (item.ignored ? 2 : item.resurfaced ? 0 : 1) },
    ];
    const picked = this.lfList(this.lv[id].f.rule)[0], fresh = on.filter(rule => !picked || rule.id === picked).reduce((n, rule) => n + (rule.new || 0), 0);
    const lead = `<div class="dtabs polseg" role="radiogroup" aria-label="${this.esc(this.t("polAge"))}">${[["", this.t("polFilter_all")], ["new", `${this.t("polFilterNew")} (${this.formatNumber(fresh)})`]].map(([v, label]) => `<button type="button" role="radio" aria-checked="${(st.f.age || "") === v}" class="${(st.f.age || "") === v ? "on" : ""}" data-pol-age="${v}">${this.esc(label)}</button>`).join("")}</div>`;
    const bar = this.listBar(id, { lead, table: true, dense: true, sorts, filters: [{ name: "rule", label: "polColRule", all: this.t("polAllRules"), options: on.map(rule => [rule.id, `${this.t(`polRule_${rule.id}`)} (${this.formatNumber(rule.count)})`]) }] });
    const items = on.flatMap(rule => rule.items.map(item => ({ ...item, rule: rule.id }))).filter(item => this.policyShowHidden || !item.ignored);
    const refined = this.refine(id, items, { text: item => [item.name, item.url || item.object_id, ...(item.also || [])].join(" "), filters: { rule: (item, v) => item.rule === v, age: item => Boolean(item.new) }, sorts, tie: item => item.key });
    const shown = this.selOnlyOn("areaassign", this.polSel?.size || 0) ? refined.filter(item => this.polSel.has(item.key)) : refined;
    const pg = this.paginate(id, shown);
    this._polPage = pg.rows.filter(i => !i.ignored || i.by === "user").map(i => i.key);
    this._polAll = refined.filter(i => !i.ignored).map(i => i.key);
    const columns = [
      { key: "sel", label: "selectPage", narrow: true, sortable: false, allBox: () => this.polHeadBox(), cell: item => this.polSelBox(item) },
      { key: "name", label: "sortName", dir: "asc", cell: item => {
        const { open } = this.polItemParts(item);
        const name = this.nameCell(item.name, item.repository || item.url || item.object_id, "span", null, item.object_type ? this.objectKey(item) : "");
        const link = name; // the name cell is the link itself; a button around it would nest controls
        return `<div class="statcell">${this.expandBtn("data-pol-open", item.key, open, this.t(open ? "polCloseRow" : "polOpenRow"))}<div>${link}${item.new ? `<span class="pill blue newtag">${this.t("polNewTag")}</span>` : ""}</div></div>`;
      } },
      { key: "rule", label: "polColRule", dir: "asc", cell: item => this.esc(ruleName(item)) },
      // Note: a fact of the rule (days unused, retention, expected prefix) or why a row is hidden; status: hidden or due.
      // Each column only stands while a row of the list has something for it.
      ...(shown.some(item => this.polItemNote(item) || this.polItemParts(item).decision) ? [{ key: "note", label: "polColNote", sortable: false, cell: item => `${this.polItemNote(item)}${this.polItemParts(item).decision}` || "—" }] : []),
      ...(shown.some(item => item.ignored || item.resurfaced) ? [{ key: "status", label: "sortStatus", dir: "asc", cell: item => { const { pill, due } = this.polItemParts(item); return `${due}${pill}` || "—"; } }] : []),
      { key: "act", label: "btColAct", menu: true, narrow: true, sortable: false, cell: item => this.polItemParts(item).act },
    ];
    const after = item => {
      const { open, form } = this.polItemParts(item);
      return `${open ? `<tr class="static poldetailrow"><td colspan="${columns.length}">${this.polDetail(item)}</td></tr>` : ""}${form ? `<tr class="static poldetailrow"><td colspan="${columns.length}">${form}</td></tr>` : ""}`;
    };
    const hidden = on.reduce((n, rule) => n + (rule.ignored || 0), 0);
    // Showing the hidden rows belongs to the list: the line below it counts them and switches them on and off.
    const note = hidden ? `<p class="factnote pad">${this.policyShowHidden ? "" : `${this.t("polHiddenN", { n: this.formatNumber(hidden) })} · `}<button class="link" data-policy-hidden aria-pressed="${Boolean(this.policyShowHidden)}">${this.t(this.policyShowHidden ? "polHideHidden" : "polShowHidden")}</button></p>` : "";
    // The server lists a rule only up to a limit; the line says when the table holds fewer than were counted.
    const asked = on.filter(rule => !picked || rule.id === picked);
    const all = asked.reduce((n, rule) => n + rule.count + (this.policyShowHidden ? rule.ignored || 0 : 0), 0);
    const listed = items.filter(item => !picked || item.rule === picked).length;
    const capped = listed < all && !onlyNew ? `<p class="factnote pad">${this.t("polCapped", { shown: this.formatNumber(listed), n: this.formatNumber(all) })}</p>` : "";
    const table = shown.length ? this.listTable(id, columns, pg.rows, { cls: "pols", rowAttrs: item => `data-pol-row="${this.esc(item.key)}"`, after }) : `<div class="emptymsg">${items.length && onlyNew && !st.q.trim() ? `<ha-icon icon="mdi:check-circle-outline"></ha-icon>${this.t("polNothingNew")}` : items.length ? this.noMatches(id) : `<ha-icon icon="mdi:check-circle-outline"></ha-icon>${this.t("polNoViolations")}`}</div>`;
    return `<div class="panel">${bar}${this.polStrip(on, picked)}${this.polSelBar(shown.length)}${table}${pg.footer}${capped}${note}</div>`;
  }

  // Rules & goals: the rules with their violations, and the own limits for what counts as in order (the goals).
  // The tiles stay while the rules load, so the goals are reachable without them.
  policiesView() {
    this.ensurePolicies();
    this.ensureGoals();
    const r = this.policies, g = this.goals;
    const head = this.pageBar({ at: this.policiesAt, loading: this.policiesLoading, attr: "data-policy-refresh" });
    const on = r ? r.rules.filter(rule => rule.enabled) : [];
    const violations = on.reduce((n, rule) => n + rule.count, 0);
    const hidden = on.reduce((n, rule) => n + (rule.ignored || 0), 0), fresh = on.reduce((n, rule) => n + (rule.new || 0), 0);
    const missed = (g?.goals || []).filter(goal => goal.state === "missed").length;
    const tabs = [
      { id: "rules", icon: "mdi:clipboard-list-outline", label: this.t("polTabRules"), hint: r ? this.t("polTileRulesHint", { on: this.formatNumber(on.length) }) : "", count: r ? r.rules.length : undefined, tone: on.length ? "ok" : "mute", status: !r },
      { id: "violations", icon: "mdi:clipboard-alert-outline", label: this.t("polTabViolations"), hint: this.t("polTileViolationsHint"), count: r ? violations : undefined, tone: !on.length ? "mute" : violations ? "warn" : "ok", extra: [...(fresh ? [{ tone: "blue", text: this.t("polNew", { n: this.formatNumber(fresh) }) }] : []), ...(hidden ? [{ tone: "mute", text: this.t("polTileHidden", { n: this.formatNumber(hidden) }) }] : [])], status: !r },
      { id: "goals", icon: "mdi:target", label: this.t("goalsTab"), hint: this.t("maintHintGoals"), count: g ? (g.goals || []).filter(goal => goal.state !== "off").length : undefined, tone: missed ? "red" : g?.goals?.length ? "ok" : "mute", pill: missed ? this.tCount("tilesMissed", missed) : "", status: !g },
    ];
    const open = this.viewTabOf("policies", tabs, violations ? "violations" : "rules");
    const tiles = this.navTiles("policies", tabs, open, this.t("policies"), true);
    if (open === "goals") return `<div class="stack">${this.goalsBar()}${tiles}${this.goalsCard()}</div>`;
    if (this.policiesError && !r) return `<div class="stack">${head}${tiles}<div class="panel">${this.notice("err", this.policiesError)}</div></div>`;
    if (!r) return `<div class="stack">${head}${tiles}<div class="panel">${this.skeleton("polLoading")}</div></div>`;
    const body = open === "rules"
      ? this.polRules(r)
      : this.polViolations(r);
    return `<div class="stack">${head}${tiles}${this.policiesError ? this.notice("err", this.policiesError) : ""}${body}</div>`;
  }
}
