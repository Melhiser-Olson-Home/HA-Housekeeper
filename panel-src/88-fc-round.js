// FcRoundMixin: stage 4 of the cleanup as cards. The cleanup round (84-round.js) judges every unneeded object; here each one
// is a card with the same frame as the other stages: "Mark for removal", "Keep", "Later", "Skip". Nothing is removed on a
// card: what is marked (kept in the history as "pick") goes into one plan at the end, with preview, backup and confirmation.
// The objects nothing uses come first as one card.
class FcRoundMixin {
  // The cards still to answer: not marked, not skipped, not blocked, not decided; null while the round loads.
  fcRoundQueue() {
    const round = this.round;
    if (!round?.rows) return null;
    const skipped = this.fcSkipped(4);
    return this.fcRoundOpen().filter(r => r.group !== "blocked" && !round.picked.has(r.finding_key) && !skipped.has(r.finding_key));
  }

  // The rows still to be decided. One decided meanwhile, in the list or on its detail page, is no card and in no plan.
  fcRoundOpen() {
    const decided = new Set((this.data?.findings || []).filter(f => f.ignored).map(f => f.key));
    return (this.round?.rows || []).filter(r => !decided.has(r.finding_key));
  }

  // The round of stage 4, judged anew; ``fc`` keeps it from marking anything on its own.
  fcRoundFresh(keepSingle = false) {
    this.round = { rows: null, picked: new Set(), error: "", single: Boolean(keepSingle && this.round?.fc && this.round.single), fc: true };
    this.loadRound();
  }

  // The plan of stage 4 has run: what it removed is carried out (its marks become "ran", as in the other stages) and the
  // round is judged anew, so the card does not offer a plan for what is gone.
  fcRoundPlanRan(plan) {
    if (!plan || !this.fcRoundPlanId || plan.plan_id !== this.fcRoundPlanId) return;
    this.fcRoundPlanId = "";
    const done = new Set((plan.actions || []).filter(a => a.result?.state === "done").map(a => a.object_id));
    if (!done.size || !this.round?.fc) return;
    const gone = new Set((this.round.rows || []).filter(r => done.has(r.object_id)).map(r => r.finding_key)), log = this.fcLogGet();
    for (const e of log.filter(x => x.stage === 4 && x.action === "pick")) {
      const keys = e.keys || [e.key], ran = keys.filter(k => gone.has(k)), rest = keys.filter(k => !gone.has(k));
      if (!ran.length) continue;
      log.splice(log.indexOf(e), 1); this.fcLogCall({ action: "log_remove", entry_id: e.id });
      const { id: _id, at: _at, ...base } = e;
      this.fcLogAdd({ ...base, action: "ran", key: ran[0], keys: ran, n: ran.length });
      if (rest.length) this.fcLogAdd({ ...base, key: rest[0], keys: rest, n: rest.length });
    }
    this.fcRoundFresh(true);
  }

  // What of stage 4 has no card: marked for the plan, or locked for the plan.
  fcRoundAway() { return [...this.fcLogGet().filter(e => e.stage === 4 && e.action === "pick").flatMap(e => e.keys || [e.key]), ...(this.fcShape?.blocked || [])]; }

  // Which objects of stage 4 share a card and which are locked, from the rows of a round.
  fcShapeFrom(rows) {
    const keys = list => new Set(list.map(r => r.finding_key));
    this.fcShape = { for: this.fcShapeSign(), safe: keys(this.fcRoundSafe(rows)), blocked: keys(rows.filter(r => r.group === "blocked")) };
  }

  fcShapeSign() { return [...this.stageKeys(4)].sort().join(); }

  // The way through all stages counts the cards of stage 4 before it is reached, so the round is judged once for that.
  async fcEnsureShape() {
    if (this.fcShort() || this.stageOpen(4).length < 2) return;
    const sign = this.fcShapeSign();
    if (this.fcShape?.for === sign || this._fcShapeAsked === sign) return;
    this._fcShapeAsked = sign;
    try {
      const reply = await this._hass.callWS({ type: "ha_housekeeper/cleanup_round" });
      if (!Array.isArray(reply?.rows)) return;
      this.fcShapeFrom(reply.rows);
      this.render();
    } catch (_) { this._fcShapeAsked = ""; }  // each object then counts as a card until the round loads
  }

  fcRoundSafe(queue) { return queue.filter(r => r.group === "safe" && r.kind !== "merge"); }

  fcRoundKind(rows) {
    const count = kind => rows.filter(r => r.kind === kind).length;
    return [[count("remove_entity"), "fcRoundEntities"], [count("delete_automation"), "fcRoundAutomations"], [count("disable_entity"), "fcRoundDisable"]].filter(([n]) => n).map(([n, key]) => this.t(key, { n: this.formatNumber(n) })).join(" · ");
  }

  fcRoundCards() {
    const queue = this.fcRoundQueue(), round = this.round;
    if (queue === null) return `<section class="panel fcpanel"><div class="pad"><small>${this.t("loading")}</small></div></section>`;
    // The round could not be judged: the reason and a way to ask again. A plan that could not be made: the card stays, the reason above it.
    if (round.loadFailed) return `<section class="panel fcpanel"><div class="pad">${this.notice("warn", round.error)}<div class="mbtns"><button type="button" class="btn" data-fc-rretry><ha-icon icon="mdi:refresh"></ha-icon>${this.t("actRetry")}</button></div></div></section>`;
    const error = round.error ? `<section class="panel fcpanel"><div class="pad">${this.notice("warn", round.error)}</div></section>` : "";
    return `${error}${this.fcRoundCard(queue)}`;
  }

  fcRoundCard(queue) {
    const round = this.round, picked = this.fcRoundOpen().filter(r => round.picked.has(r.finding_key));
    if (!queue.length) return this.fcRoundEnd(picked);
    const safe = this.fcRoundSafe(queue), together = safe.length >= 2 && !round.single;
    // A new card that was asked for shows first.
    const asked = this.fcNewAt?.stage === 4 && queue.find(r => r.finding_key === this.fcNewAt.key);
    if (asked) return together && safe.includes(asked) ? this.fcRoundCollect(safe, queue) : this.fcRoundOne(asked, queue);
    if (together && queue[0].group === "safe") return this.fcRoundCollect(safe, queue);
    return this.fcRoundOne(queue[0], queue);
  }

  // How many cards are left: the objects nothing uses are one card together.
  fcRoundLeft(queue) {
    const safe = this.fcRoundSafe(queue);
    return safe.length >= 2 && !this.round.single && queue[0].group === "safe" ? 1 + queue.length - safe.length : queue.length;
  }

  // One object of the round as a card, built like the cards of stage 1 and 3: the question with the object as its link,
  // the facts of "Details" as chips, the answers in a list ("Mark for removal" or "Merge" to fix, "Later" and "Keep" to
  // sort it out) and the button of the foot named after the picked one.
  fcRoundOne(r, queue) {
    const finding = this.data.findings.find(f => f.key === r.finding_key), link = `${r.object_type}:${r.object_id}`, obj = this.findObject(link), keys = [r.finding_key], kattr = `data-keys="${this.esc(JSON.stringify(keys))}"`;
    const rec = this.fcRecRound(r), t = (k, p) => this.t(k, p), esc = v => this.esc(v), merge = r.kind === "merge", safe = r.group === "safe" && !merge;
    const reasons = (r.reasons || []).filter(x => x !== "config_rewrite").map(x => t(`reason_${x}`));
    const is = merge ? t("roundDuplicateOf", { name: r.duplicate_of || "?" }) : t(safe ? "fcRoundOneSafe" : "fcRoundOneLook");
    const days = this.fc?.later_days || 90, date = new Date(Date.now() + days * 864e5).toLocaleDateString(this.lang);
    this.fcCardCtx = { n: 4, keys, f: finding || { key: r.finding_key, object_id: r.object_id }, key: link };
    const first = merge
      ? { id: "merge", rec: rec.act === "merge", icon: "mdi:call-merge", name: esc(t("roundMerge")), hint: t("fcRoundHint_merge"), effect: t("fixEffPage"), body: this.fcRoundUndoNote(true), action: `<button type="button" class="btn" data-fc-rmerge="${esc(r.object_id)}" data-into="${esc(r.duplicate_of || "")}">${esc(t("roundMerge"))}</button>` }
      : { id: "pick", rec: rec.act === "pick", icon: "mdi:playlist-plus", name: esc(t("fcRoundPick")), hint: t(rec.act === "pick" ? "fcRoundPickNone" : "fcRoundPickRun"), effect: [r.first_step ? t("roundFirstStep") : "", t(`fcRoundHint_${r.kind}`)].filter(Boolean).join(", "), body: this.fcRoundUndoNote(), action: `<button type="button" class="btn" data-fc-rpick="${esc(r.finding_key)}" data-name="${esc(r.name)}">${esc(t("fcRoundPick"))}</button>` };
    const later = { id: "later", rec: rec.act === "later", icon: STATUS_TONES.snooze.icon, tone: STATUS_TONES.snooze.tone, name: esc(t("fcLater")), hint: t("fcRoundLaterHint", { days }), effect: t("fcRestBackOn", { date }), label: `${t("fcLater")} · ${t("decideDays", { n: days })}`, action: `<button type="button" class="btn" data-fc-rlater="${esc(r.finding_key)}">${esc(t("fcLater"))}</button>` };
    const keep = { id: "keep", icon: "mdi:shield-check-outline", tone: "green", name: esc(t("fcRoundKeep")), hint: t("fcRoundKeepHint", { days: this.keepDays(Boolean(finding) && this.findingCritical(finding)) }), action: `<button type="button" class="btn" data-fc-rkeep="${esc(r.finding_key)}" data-link="${esc(link)}" data-name="${esc(r.name)}">${esc(t("fcRoundKeep"))}</button>` };
    const fix = { id: "fxg-fix", name: t("fixGroupFix"), sub: t("fixGroupFixShort"), rows: [first] };
    const sort = { id: "fxg-sort", name: t("fixGroupSort"), sub: t("fixGroupSortSub"), rows: [later, keep] };
    // As on the cards of the other stages: the page Fix for the same finding, with every way at one place, is in the menu at the end.
    const groups = first.rec ? [fix, sort] : [sort, fix];
    groups[groups.length - 1].more = [this.fcOwnPageItem(keys)];
    const body = this.fcChoices({ card: keys.join(), groups, skip: this.fcSkipQuiet(r.finding_key, kattr), rec });
    const since = finding?.first_detected_at || "";
    const own = finding ? this.fixChips({ ...finding, impact: null }, obj || {}, { since, outage: false, cause: null, own: false }) : "";
    const chips = [own, since && (!finding || this.findingTopic(finding) === "unneeded") ? this.fixChip("calendar-search", t("fcSince", { age: this.agoText(since) })) : "", safe ? this.fixChip("link-variant-off", t("fcRoundUnused")) : ""].join("");
    const name = obj ? `<button type="button" class="link" data-object="${esc(link)}">${esc(r.name)}</button>` : esc(r.name);
    const question = t("fcAskHead", { name: "\u0001", what: is });
    const titled = this.fcCardName(obj, name, r.name);
    const objLine = [this.fcObjectLine(obj, titled.named) || esc(r.object_id), merge || safe ? "" : esc(reasons.join(" "))].filter(Boolean).join(" · ");
    return this.fcFrame({ anim: `4:${r.finding_key}`, icon: this.fcIcon(r.object_type), question: esc(question).replace("\u0001", titled.html), sr: question.replace("\u0001", titled.plain), objLine, chips, pos: this.fcCardPos(4, this.fcRoundLeft(queue)), fresh: this.fcIsNew([finding]), body });
  }

  // "Handle on its own page" in the menu of a card: the page Fix for the same findings, with every way at one place.
  fcOwnPageItem(keys) {
    return { icon: "mdi:open-in-new", name: this.esc(this.t("fcOwnPage")), hint: this.t("fcAllWaysText"), attrs: keys.length > 1 ? `data-fix-many-keys="${this.esc(JSON.stringify(keys))}"` : `data-fix-open="${this.esc(keys[0])}"` };
  }

  // How an answer of the round is taken back, under its details (it was a row of "Details").
  fcRoundUndoNote(merge = false) { return `<p class="factnote">${this.esc(`${this.t("fcRoundUndoRow")}: ${this.t(merge ? "fcRoundUndoMerge" : "fcRoundUndoText")}`)}</p>`; }

  // The rows of the objects of a card of the round, for the list behind a chip.
  fcRoundList(rows) {
    return rows.map(r => this.fcRow(`${r.object_type}:${r.object_id}`, FC_USER_ICONS[r.object_type] || "mdi:flash-outline", "mute", r.name, [r.object_type ? this.t(r.object_type) : "", this.t(`fcRoundHint_${r.kind}`)].filter(Boolean).join(" · ")));
  }

  // The objects nothing uses, as one card: one click marks them all, "one by one" goes through them.
  fcRoundCollect(safe, queue) {
    const keys = safe.map(r => r.finding_key), attr = `data-keys="${this.esc(JSON.stringify(keys))}"`, n = this.formatNumber(safe.length), t = (k, p) => this.t(k, p), esc = v => this.esc(v);
    const found = keys.map(k => this.data.findings.find(f => f.key === k)), oldest = found.map(f => f?.first_detected_at).filter(Boolean).sort()[0];
    this.fcCardCtx = { n: 4, keys, f: found[0] || { key: keys[0], object_id: "" }, key: "" };
    // While Housekeeper runs no plans nothing is recommended, and the card says why.
    const rec = this.fcRecSafe(), picks = rec.act === "pick";
    const pick = { id: "pick", rec: picks, icon: "mdi:playlist-plus", name: esc(t("fcRoundPickAll", { n })), hint: t("fcRoundPickNone"), effect: t("fcRoundLaterRun"), body: this.fcRoundUndoNote(), action: `<button type="button" class="btn" data-fc-rpick="${esc(keys[0])}" ${attr} data-name="${esc(t("fcLogSeveral", { n: safe.length }))}">${esc(t("fcRoundPickAll", { n }))}</button>` };
    const single = { id: "single", icon: "mdi:format-list-bulleted", name: esc(t("fcRoundSingle")), hint: t("fcRoundSingleHint"), action: `<button type="button" class="btn" data-fc-rsingle>${esc(t("fcRoundSingle"))}</button>` };
    const groups = [{ id: "fxg-fix", name: t("fixGroupFix"), sub: t("fixGroupFixShort"), rows: [pick, single], more: [this.fcOwnPageItem(keys)] }];
    const body = this.fcChoices({ card: keys.join(), groups, skip: this.fcSkipQuiet(keys[0], attr), rec });
    // Which objects they are is the list behind a chip; what they are is the object line.
    const list = { id: "objects", icon: "mdi:format-list-bulleted", text: t("fcRoundCollectName", { n }), head: t("fcRoundCollectName", { n }), note: t("fcRoundUnused"), rows: this.fcRoundList(safe) };
    const { chips, popover } = this.fcChipLists([list], keys.join());
    const question = `${t("fcRoundCollectIs", { n })}${oldest ? ` ${t("fcRoundCollectOld", { age: this.agoText(oldest) })}` : ""}`;
    return this.fcFrame({ anim: "4:collect", icon: "mdi:playlist-remove", question: esc(question), sr: question, objLine: esc(this.fcRoundKind(safe)), chips, popover, pos: this.fcCardPos(4, this.fcRoundLeft(queue)), fresh: this.fcIsNew(found), body });
  }

  // Everything is answered: the marked ones go into one plan. The card is the last one of the stage; the way on is in its foot.
  fcRoundEnd(picked) {
    const rest = this.stageCount(4) - picked.length, blocked = this.fcRoundOpen().filter(r => r.group === "blocked").length;
    if (!picked.length) {
      const left = this.fcSkippedCards(4) || this.fcRoundOpen().filter(r => r.group !== "blocked").length;
      const text = left ? this.tCount("fcCardsLeft", left) : this.t(this.stageCount(4) ? "fcRoundNothingNow" : "fcCardsDone");
      return `${this.fcDoneCard(4, text, left)}${this.fcRoundLocked()}`;
    }
    const n = this.formatNumber(picked.length), t = (k, p) => this.t(k, p), esc = v => this.esc(v), keys = picked.map(r => r.finding_key);
    this.fcCardCtx = { n: 4, keys, f: { key: keys[0], object_id: "" }, key: "" };
    const plan = { id: "plan", rec: true, icon: "mdi:clipboard-list-outline", name: esc(t("roundPlan", { n })), hint: t("fcRoundPlanHint"), effect: t("fcRoundEndMay"), body: this.fcRoundUndoNote(), action: `<button type="button" class="btn" data-fc-rplan${this.planBusy ? " disabled" : ""}>${esc(t("roundPlan", { n }))}</button>` };
    const body = this.fcChoices({ card: keys.join(), groups: [{ id: "fxg-fix", name: t("fixGroupFix"), sub: t("fixGroupFixShort"), rows: [plan] }], skip: "<!--fcnext-->" });
    // The marked ones are the list behind a chip; what cannot be removed and what stays open are chips beside it.
    const list = { id: "picked", icon: "mdi:playlist-check", text: t("fcRoundEndTitle", { n }), head: t("fcRoundEndTitle", { n }), note: t("fcRoundUndoText"), rows: this.fcRoundList(picked) };
    const { chips, popover } = this.fcChipLists([list], keys.join());
    const more = [
      this.fixChip(blocked ? "lock-outline" : "lock-open-variant-outline", blocked ? this.tCount("fcRoundBlocked", blocked) : t("fcRoundNoBlocked"), blocked ? "" : "hint", t("fcRoundNotRemovable")),
      rest > 0 ? this.fixChip("clock-outline", this.tCount("fcRoundRest", rest, { n: this.formatNumber(rest) }), "hint") : "",
    ].join("");
    const question = this.tCount("fcRoundEndIs", picked.length);
    // The panel of what is locked comes after the card: its list belongs to the same card.
    return `${this.fcFrame({ anim: "4:end", icon: "mdi:clipboard-list-outline", question: esc(question), sr: question, objLine: esc(this.fcRoundKind(picked)), chips: `${chips}${more}`, popover, pos: this.fcCardPos(4, 1), body })}${this.fcRoundLocked()}`;
  }

  // What the round cannot offer: the objects the plan would refuse, each with its reason, and the findings of the stage
  // that have no row at all (more than the round holds, or a second finding of one object). A panel under the card with
  // the same head band; which ones and why is the list behind its chip, and its one button puts them off.
  fcRoundLocked() {
    const rows = this.round.rows, open = new Set(this.stageOpen(4).map(f => f.key)), blocked = rows.filter(r => r.group === "blocked" && open.has(r.finding_key));
    const shown = new Set(rows.map(r => r.finding_key)), hidden = this.stageOpen(4).filter(f => !shown.has(f.key)).length;
    if (!blocked.length && !hidden) return "";
    const why = r => [...(r.reasons || []).filter(x => x !== "config_rewrite").map(x => this.t(`reason_${x}`)), r.quarantine_days_left ? this.tCount("fcLockedDays", r.quarantine_days_left) : ""].filter(Boolean).join(" · ");
    const rest = hidden ? this.tCount("fcNotShown", hidden) : "";
    if (!blocked.length) return this.fcPage({ cls: "fclocked", sr: rest, head: { icon: "mdi:format-list-bulleted", tone: "mute", question: this.esc(rest) } });
    const title = this.tCount("fcLocked", blocked.length), days = this.fc?.later_days || 90;
    const items = blocked.map(r => this.fcRow(`${r.object_type}:${r.object_id}`, FC_USER_ICONS[r.object_type] || "mdi:flash-outline", "mute", r.name, why(r)));
    const keys = this.esc(JSON.stringify(blocked.map(r => r.finding_key)));
    const { chips, popover } = this.fcChipLists([{ id: "locked", icon: "mdi:lock-outline", text: this.t("fcLockedWhich"), head: title, note: this.t("fcRoundNotRemovable"), rows: items }], this.fcCardCtx?.keys.join() || "");
    return this.fcPage({
      cls: "fclocked", sr: title,
      head: { icon: "mdi:lock-outline", tone: "amber", question: this.esc(title), objLine: this.esc(rest), chips, popover },
      foot: { effect: this.esc(this.t("fcRoundLaterHint", { days })), main: `<button type="button" class="btn" data-fc-rlaterall="${keys}">${this.t("fcLater")} (${this.formatNumber(blocked.length)})</button>` },
    });
  }

  async fcRoundLaterAll(keys) {
    await this.fcDecide(keys, "snooze");
    const open = new Set(this.stageOpen(4).map(f => f.key));
    if (this.round?.rows) this.round.rows = this.round.rows.filter(r => !keys.includes(r.finding_key) || open.has(r.finding_key));
    this.render();
  }

  async fcRoundPick(keys, name) {
    const round = this.round;
    keys.forEach(k => round.picked.add(k));
    this.fcNotify(this.fcLogAdd({ stage: 4, action: "pick", key: keys[0], keys, n: keys.length, name }));
    if (keys.includes(this.fcFocus)) this.fcFocus = "";
    this.render();
  }

  fcRoundKeep(key, link, name) { return this.onlyOnce("fcRoundKeep", () => this.fcRoundKeepRun(key, link, name)); }

  async fcRoundKeepRun(key, link, name) {
    try {
      const marked = await this.roundKeepOne(key);
      this.round.rows = this.round.rows.filter(r => r.finding_key !== key);
      this.fcNotify(this.fcLogAdd({ stage: 4, action: "keep", key, keys: [key], n: 1, name, targets: marked ? [marked] : [] }));
      await this.refreshData();
    } catch (err) { this.failed(err); }
    this.render();
  }

  fcRoundLater(key) { return this.onlyOnce(`fcRoundLater:${key}`, () => this.fcRoundLaterAll([key])); }

  bindFcRound(root) {
    const keysOf = el => { try { const k = JSON.parse(el.dataset.keys || "null"); if (Array.isArray(k) && k.length) return k; } catch (_) { /* one key */ } return [el.dataset.fcRpick]; };
    root.querySelectorAll("[data-fc-rpick]").forEach(el => el.onclick = () => this.fcRoundPick(keysOf(el), el.dataset.name));
    root.querySelectorAll("[data-fc-rkeep]").forEach(el => el.onclick = () => this.fcRoundKeep(el.dataset.fcRkeep, el.dataset.link, el.dataset.name));
    root.querySelectorAll("[data-fc-rlater]").forEach(el => el.onclick = () => this.fcRoundLater(el.dataset.fcRlater));
    root.querySelector("[data-fc-rlaterall]")?.addEventListener("click", ev => this.onlyOnce("fcRoundLaterAll", () => this.fcRoundLaterAll(JSON.parse(ev.currentTarget.dataset.fcRlaterall))));
    root.querySelector("[data-fc-rretry]")?.addEventListener("click", () => this.fcRoundFresh(true));
    root.querySelector("[data-fc-rsingle]")?.addEventListener("click", () => { this.round.single = true; this.render(); });
    root.querySelectorAll("[data-fc-rmerge]").forEach(el => el.onclick = () => this.startCleanup("replace_references", () => { this.replOld = el.dataset.fcRmerge; this.replNew = el.dataset.into; }));
    root.querySelector("[data-fc-rplan]")?.addEventListener("click", () => this.roundPlan(this.fcRoundOpen().filter(r => this.round.picked.has(r.finding_key)).map(r => r.finding_key)));
  }
}
Object.assign(TEXT.de, {
  fcRoundKeepHint: "Der Befund bleibt und gilt {days} Tage als geprüft. Entität und Gerät bekommen die Objekt-Notiz „Nicht löschen“, eine vorhandene Notiz bleibt.", fcRoundLaterHint: "Der Befund verschwindet für {days} Tage und kommt dann wieder.",
  fcRoundPick: "Zum Entfernen vormerken", fcRoundPickAll: "Alle {n} zum Entfernen vormerken",
  fcRoundSingle: "Einzeln ansehen", fcRoundSingleHint: "Jedes mit einer eigenen Karte.",
  fcRoundAction: "Aktion", fcRoundUsed: "Verwendet", fcRoundSince: "Erkannt", fcRoundUndoRow: "Rückgängig", fcRoundWhat: "Was", fcRoundUnused: "Nirgends verwendet", fcRoundOldest: "der älteste {age}",
  fcRoundUndoText: "Im Journal, solange nichts geändert wurde", fcRoundUndoMerge: "Im Journal",
  fcRoundHint_remove_entity: "Entfernt den Registry-Eintrag, mit Backup und Vorschau", fcRoundHint_delete_automation: "Löscht die Automation aus der Datei", fcRoundHint_disable_entity: "Deaktiviert, entfernt wird später", fcRoundHint_merge: "Ersetzt sie überall durch die andere Entität",
  fcRoundEntities: "{n} Entitäten", fcRoundAutomations: "{n} Automationen", fcRoundDisable: "{n} zum Deaktivieren",
  fcRoundEndTitle: "{n} vorgemerkt", fcRoundRest: "{n} weitere Befunde dieser Etappe bleiben offen.", fcRoundRest1: "1 weiterer Befund dieser Etappe bleibt offen.", fcRoundNotRemovable: "Nicht entfernbar", fcRoundBlocked: "{n} Objekte sind jetzt gesperrt", fcRoundBlocked1: "1 Objekt ist jetzt gesperrt", fcRoundNoBlocked: "Nichts gesperrt",
  fcRoundPlanHint: "Zeigt jede Änderung zur Vorschau.",
  fcRoundNothingNow: "Hier gibt es gerade nichts zu entfernen.", fcLocked1: "{n} Befund lässt sich jetzt nicht entfernen", fcLocked: "{n} Befunde lassen sich jetzt nicht entfernen", fcLockedWhich: "Welche und warum", fcLockedDays1: "Entfernen in {n} Tag möglich", fcLockedDays: "Entfernen in {n} Tagen möglich",
  fcNotShown1: "{n} weiterer Befund dieser Etappe steht nicht in der Runde. Du findest ihn unter „Als Liste ansehen“.", fcNotShown: "{n} weitere Befunde dieser Etappe stehen nicht in der Runde. Du findest sie unter „Als Liste ansehen“.", fcLogPick: "Vorgemerkt", fcSumPick: "{n} vorgemerkt",
});
Object.assign(TEXT.en, {
  fcRoundKeepHint: "The finding stays and counts as checked for {days} days. An entity or device gets the object note “Do not delete”; a note it already has stays.", fcRoundLaterHint: "The finding disappears for {days} days and then comes back.",
  fcRoundPick: "Mark for removal", fcRoundPickAll: "Mark all {n} for removal",
  fcRoundSingle: "One by one", fcRoundSingleHint: "Each with a card of its own.",
  fcRoundAction: "Action", fcRoundUsed: "Used", fcRoundSince: "Found", fcRoundUndoRow: "Undo", fcRoundWhat: "What", fcRoundUnused: "Used nowhere", fcRoundOldest: "the oldest {age}",
  fcRoundUndoText: "In the Journal, as long as nothing was changed", fcRoundUndoMerge: "In the Journal",
  fcRoundHint_remove_entity: "Removes the registry entry, with backup and preview", fcRoundHint_delete_automation: "Deletes the automation from the file", fcRoundHint_disable_entity: "Disables it, removal comes later", fcRoundHint_merge: "Replaces it everywhere by the other entity",
  fcRoundEntities: "{n} entities", fcRoundAutomations: "{n} automations", fcRoundDisable: "{n} to disable",
  fcRoundEndTitle: "{n} marked", fcRoundRest: "{n} more findings of this stage stay open.", fcRoundRest1: "1 more finding of this stage stays open.", fcRoundNotRemovable: "Not removable", fcRoundBlocked: "{n} objects are locked now", fcRoundBlocked1: "1 object is locked now", fcRoundNoBlocked: "Nothing locked",
  fcRoundPlanHint: "Shows every change as a preview.",
  fcRoundNothingNow: "There is nothing to remove here right now.", fcLocked1: "{n} finding cannot be removed now", fcLocked: "{n} findings cannot be removed now", fcLockedWhich: "Which and why", fcLockedDays1: "Removal possible in {n} day", fcLockedDays: "Removal possible in {n} days",
  fcNotShown1: "{n} more finding of this stage is not in the round. You find it under “View as list”.", fcNotShown: "{n} more findings of this stage are not in the round. You find them under “View as list”.", fcLogPick: "Marked", fcSumPick: "{n} marked",
});
