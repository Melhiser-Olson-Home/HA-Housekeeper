// FcQueueMixin: the card of stage 1 and 3 as one recommended answer with the others in a list, and the plans of the cards
// marked for the end of the stage. Whatever changes something is only marked ("Vormerken") on the card; when all cards are
// through, the marked actions are one card with one preview, one backup and one way back. Decisions that hide a finding
// (Later, Intended, False alarm, the object note) take effect at once, as before. Mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  fcQueueBtn: "{label} vormerken",
  fcQueueNote: "Vorgemerktes läuft erst am Ende der Etappe, mit Vorschau und Backup.",
  fcQueueTitle1: "{n} Aktion vorgemerkt", fcQueueTitle: "{n} Aktionen vorgemerkt",
  fcQueueDrop: "Entfernen", fcQueueRun: "Prüfen und ausführen", fcQueueRunHead: "Vorgemerkte Aktionen",
  fcQueueHint: "Noch ist nichts geändert. Erst nach der Vorschau läuft alles zusammen; vorher wird ein Backup gemacht, und du kannst danach alles rückgängig machen.",
  fcQueueAsk: "{n} vorgemerkte Aktionen sind noch nicht ausgeführt. Trotzdem weiter?",
  fcGoneHead: "Brauche ich nicht mehr", fcGoneSub: "Housekeeper schaltet das Gerät ab.", fcGoneOff: "Gerät deaktivieren",
  fcGoneOffText: "Danach meldet Housekeeper nichts mehr dazu. Einstellungen und Verlauf bleiben, du kannst es jederzeit wieder einschalten. Nach {days} Tagen kannst du es unter „Bereinigen“ ganz entfernen.",
  fcGoneHa: "Gerät in Home Assistant öffnen", fcGoneSubHa: "In Home Assistant deaktivieren oder entfernen.",
  fcGoneUsed: "{n} Objekte verwenden es noch. Housekeeper schaltet es erst ab, wenn nichts es mehr verwendet; in Home Assistant geht es trotzdem.",
  fcGoneUsed1: "1 Objekt verwendet es noch. Housekeeper schaltet es erst ab, wenn nichts es mehr verwendet; in Home Assistant geht es trotzdem.",
});
Object.assign(TEXT.en, {
  fcQueueBtn: "Add to plan: {label}",
  fcQueueNote: "What is added to the plan runs at the end of the stage, with a preview and a backup.",
  fcQueueTitle1: "{n} action in the plan", fcQueueTitle: "{n} actions in the plan",
  fcQueueDrop: "Remove", fcQueueRun: "Review and run", fcQueueRunHead: "Actions in the plan",
  fcQueueHint: "Nothing is changed yet. Only after the preview does everything run together; a backup is made first, and you can undo it all afterwards.",
  fcQueueAsk: "{n} actions in the plan have not been run yet. Go on anyway?",
  fcGoneHead: "Not needed any more", fcGoneSub: "Housekeeper switches the device off.", fcGoneOff: "Disable the device",
  fcGoneOffText: "Housekeeper then reports nothing more about it. Settings and history stay, and you can switch it on again at any time. After {days} days you can remove it altogether under “Clean up”.",
  fcGoneHa: "Open the device in Home Assistant", fcGoneSubHa: "Disable or remove it in Home Assistant.",
  fcGoneUsed: "{n} objects still use it. Housekeeper switches it off only once nothing uses it; in Home Assistant you can do it anyway.",
  fcGoneUsed1: "1 object still uses it. Housekeeper switches it off only once nothing uses it; in Home Assistant you can do it anyway.",
});

Object.assign(TEXT.de, {
  fcNormalTitle: "Bei diesen {n} ist das normal", fcNormalSub: "Das Gerät bleibt überwacht: Fällt es ganz aus, meldet Housekeeper das weiter.",
  fcNormalForever: "Dauerhaft", fcNormalForeverHint: "Wird nicht wieder vorgelegt.", fcNormalYear: "Für ein Jahr", fcNormalDays: "Für {n} Tage", fcNormalUntil: "Am {date} fragt Housekeeper noch einmal.",
  fcNormalNote: "Gilt für genau diese Entitäten, auch wenn sie zwischendurch wieder erreichbar waren. Fällt eine weitere aus, ist das ein neuer Befund. Zurücknehmen: Befunde, Reiter „{tab}“.",
  fcNormalCritical: "Ein kritisches Objekt ist dabei, deshalb nur mit Frist.",
  fcNormalReason: "Beim Aufräumen als normal bestätigt", fcNormalDone: "{n} Befunde als „normal“ übernommen. Das Gerät bleibt überwacht.",
  fcKeepHintMany: "Alle {n} Befunde, ohne Notiz am Objekt. Kommen am {date} wieder.", fcIgnoreHintMany: "Housekeeper liegt hier falsch. Die Befunde verschwinden.",
});
Object.assign(TEXT.en, {
  fcNormalTitle: "For these {n} this is normal", fcNormalSub: "The device stays watched: if it goes down completely, Housekeeper still reports it.",
  fcNormalForever: "For good", fcNormalForeverHint: "Is not brought up again.", fcNormalYear: "For one year", fcNormalDays: "For {n} days", fcNormalUntil: "Housekeeper asks again on {date}.",
  fcNormalNote: "Holds for exactly these entities, also when they were reachable again in between. If another one drops out, that is a new finding. To take it back: Findings, tab “{tab}”.",
  fcNormalCritical: "A critical object is among them, so only with a time.",
  fcNormalReason: "Confirmed as normal in the cleanup", fcNormalDone: "{n} findings taken as “normal”. The device stays watched.",
  fcKeepHintMany: "All {n} findings, without a note on the object. They come back on {date}.", fcIgnoreHintMany: "Housekeeper is wrong here. The findings go away.",
});

class FcQueueMixin {
  // "For these it is normal": the entities of a device that still answers are kept as they are, for good or for a time.
  // It decides these findings only, so the device itself stays watched.
  fcNormalTile(key, keys, kattr, critical) {
    const t = (k, p) => this.t(k, p), id = `normal:${key}`, open = this.fcSelfOpen === id ? " open" : "";
    const until = days => t("fcNormalUntil", { date: new Date(Date.now() + days * 864e5).toLocaleDateString(this.lang) });
    const row = (label, hint, days) => this.fcTitledRow(days ? "mdi:calendar-clock" : "mdi:all-inclusive", label, this.esc(hint), `data-fc-normal="${days}" ${kattr}`, t("fcVerbApply"));
    const short = this.keepDays(true), rows = critical ? row(t("fcNormalDays", { n: short }), until(short), short) : `${row(t("fcNormalForever"), t("fcNormalForeverHint"), 0)}${row(t("fcNormalYear"), until(KEEP_DAYS), KEEP_DAYS)}`;
    return `<details class="fcself fcnote fcnormal" data-fc-self="${this.esc(id)}"${open}><summary><span class="fcii fcii-blue"><ha-icon icon="${STATUS_TONES.keep.icon}"></ha-icon></span><span><b>${t("fcNormalTitle", { n: this.formatNumber(keys.length) })}</b><small>${t("fcNormalSub")}</small></span><ha-icon class="fcchev" icon="mdi:chevron-down"></ha-icon></summary><div class="fcselfbody"><div class="fcmarkrows">${rows}</div><p class="fcfacts">${this.esc(t("fcNormalNote", { tab: t("state_known") }))}${critical ? ` ${t("fcNormalCritical")}` : ""}</p></div></details>`;
  }

  // "Replace or switch off": the ways that get rid of an entity, folded into one answer.
  fcChangeTile(id, entries) {
    const open = this.fcSelfOpen === `change:${id}` ? " open" : "", rows = entries.map(e => e.list).join("");
    const note = !rows.includes("data-fc-plan=") ? "" : this.fcReadOnly() ? `<p class="fcfacts">${this.t("fcOffNote", { mode: this.modeName() })} <button type="button" class="linkbtn" data-goto-protection>${this.t("modeBlockLink")}</button></p>` : `<p class="fcfacts">${this.t(this.fcWord("fcQueueNote", "fcStepQueueNote"))}</p>`;
    return `<details class="fcself fcchange" data-fc-self="change:${this.esc(id)}"${open}><summary><span class="fcii fcii-blue"><ha-icon icon="mdi:swap-horizontal"></ha-icon></span><span><b>${this.t("fcChangeHead")}</b><small>${this.t("fcChangeSub")}</small></span><ha-icon class="fcchev" icon="mdi:chevron-down"></ha-icon></summary><div class="fcselfbody">${rows}${note}</div></details>`;
  }

  // The plans marked on the cards of a stage, from the history (it is kept on the server, so they survive a reload); one that ran loses its plan.
  fcQueued(n) {
    return this.fcLogGet().filter(e => e.stage === n && e.action === "pick" && e.plan && e.object).map(e => ({ id: e.id, stage: n, key: e.object, keys: e.keys || [e.key], req: e.plan, name: e.name || "", label: e.label || "" }));
  }

  // "Not needed any more" on a device card of stage 2: Housekeeper switches the device off (marked like any plan of a card);
  // removing it is for later, after the wait under Cleanup. In the mode "Observe" only the way to Home Assistant is left.
  // Whether Housekeeper can switch the device off: not in the mode "Observe", and only while nothing uses it (the
  // server refuses to disable what an automation or a dashboard uses).
  fcGoneOffer(obj) { return Boolean(obj?.object_type === "device" && obj.status !== "disabled" && !this.fcReadOnly() && !this.fcUsers(this.objectKey(obj)).length && !this.fcGoneLocked(obj)); }

  // The other things that stop a switch-off: "do not delete", an entity that works, a child device or devices below.
  fcGoneLocked(obj) {
    const kept = o => o.marked_keep || o.mark?.kind === "keep", id = obj.object_id, all = this.data?.objects || [];
    const members = all.filter(o => o.object_type === "entity" && o.device_id === id);
    return Boolean(kept(obj) || obj.device_kind === "child" || members.some(o => kept(o) || (o.status && !["orphaned", "unavailable", "unknown", "disabled"].includes(o.status)))
      || all.some(o => o.object_type === "device" && (o.via_device_id === id || o.parent_device_id === id)));
  }

  fcGoneTile(key, obj) {
    const t = (k, p) => this.t(k, p), id = `gone:${key}`, open = this.fcSelfOpen === id ? " open" : "";
    const plan = { kind: "disable_device", object_id: obj.object_id }, label = t("fcGoneOff"), used = this.fcUsers(key).length;
    const row = !this.fcGoneOffer(obj) ? "" : this.fcTitledRow("mdi:cancel", this.esc(label), this.esc(t("fcGoneOffText", { days: FC_QUARANTINE_DAYS })), `data-fc-plan="${this.esc(JSON.stringify(plan))}" data-key="${this.esc(key)}" data-label="${this.esc(label)}"${this.planBusy ? " disabled" : ""}`, t("fcVerbQueue"));
    const path = this.haPath?.(obj), ha = path ? `<div class="fcplanbtns"><button type="button" class="btn" data-ha-path="${this.esc(path)}"><ha-icon icon="mdi:open-in-new"></ha-icon>${t("fcGoneHa")}</button></div>` : "";
    const note = this.fcReadOnly() ? `<p class="fcfacts">${t("fcOffNote", { mode: this.modeName() })} <button type="button" class="linkbtn" data-goto-protection>${t("modeBlockLink")}</button></p>` : used ? `<p class="fcfacts">${this.tCount("fcGoneUsed", used)}</p>` : `<p class="fcfacts">${t(this.fcWord("fcQueueNote", "fcStepQueueNote"))}</p>`;
    return `<details class="fcself fcgone" data-fc-self="${this.esc(id)}"${open}><summary><span class="fcii fcii-blue"><ha-icon icon="mdi:delete-clock-outline"></ha-icon></span><span><b>${t("fcGoneHead")}</b><small>${t(row ? "fcGoneSub" : "fcGoneSubHa")}</small></span><ha-icon class="fcchev" icon="mdi:chevron-down"></ha-icon></summary><div class="fcselfbody">${row}${ha}${note}</div></details>`;
  }

  // The buttons of the plans on the cards of stage 1, 2 and 3 mark; on every other page they open the preview at once.
  fcQueuing() { return Boolean(this.fcWizOn() && [1, 2, 3].includes(this.fcWiz?.step) && !this.fcWiz.look && this.fcCardCtx?.n === this.fcWiz.step); }

  fcPlanClick(el) {
    const key = el.dataset.key, req = JSON.parse(el.dataset.fcPlan);
    if (this.fcQueuing()) this.fcQueueAdd(key, req, el.dataset.label || el.textContent.trim());
    else this.fcPlanStart(key, req);
  }

  // A plan of the card is marked: the card is answered, the next one shows, and the plan waits in the queue of the stage.
  fcQueueAdd(key, req, label) {
    const ctx = this.fcCardCtx, name = this.findObject(key)?.name || ctx.f.object_id;
    if (this.fcQueued(ctx.n).some(q => q.key === key && JSON.stringify(q.req) === JSON.stringify(req))) return;
    this.fcLogAdd({ stage: ctx.n, key: ctx.keys[0], keys: ctx.keys, n: ctx.keys.length, action: "pick", name, object: key, label, plan: req });
    this.decide = null; this.markForm = null; this.fcMarkCtx = null;
    if (ctx.keys.includes(this.fcFocus)) this.fcFocus = "";
    this.render();
  }

  fcQueuedPill(n) {
    const c = this.fcQueued(n).length;
    return c ? `<span class="pill warn">${this.t("fcSumPick", { n: this.formatNumber(c) })}</span>` : "";
  }

  // The marked actions of a stage run as one plan: one preview, one backup, one way back.
  fcQueueRunStart(n) {
    const queued = this.fcQueued(n);
    if (!queued.length) return;
    const reqs = [...new Map(queued.map(q => [JSON.stringify(q.req), q.req])).values()];
    return this.fcPlanStart(queued[0].key, reqs, queued.map(q => q.id));
  }

  // The marks the run carried out: one whose steps did not run, or were undone, stays marked and can be run again.
  fcQueueRan(ids, actions) {
    const done = a => a.result?.state === "done";
    if (!actions.some(done)) return [];
    const queued = this.fcLogGet().filter(e => ids.includes(e.id));
    return queued.filter(e => {
      const own = actions.filter(a => [].concat(e.plan || []).some(r => r.kind === a.kind && r.object_id === a.object_id));
      return !own.length || own.some(done);
    }).map(e => e.id);
  }

  // The plan ran: the entry stays in the history as "carried out", without its plan, so its cards stay out of the stage (a finding that is still open does not come back as a card).
  fcQueueDone(ids) {
    const log = this.fcLogGet();
    for (const id of ids) {
      const i = log.findIndex(e => e.id === id);
      if (i < 0) continue;
      const { id: _id, at: _at, plan: _plan, object: _object, ...rest } = log[i];
      log.splice(i, 1); this.fcLogCall({ action: "log_remove", entry_id: id });
      this.fcLogAdd({ ...rest, action: "ran" });
    }
  }

  // All cards of the stage are through and some plans are marked: the one card left lists them.
  fcQueueCard(n, prevBtn) {
    const q = this.fcQueued(n), t = (k, p) => this.t(k, p), taken = new Set(q.flatMap(e => e.keys));
    // In stage 2 the skipped suggestions wait too, not only skipped findings.
    const skipped = n === 2 ? (this.oftenSuggestions?.() || []).filter(x => this.fcSkipped(2).has(x.key)).length : 0;
    const rest = this.stageOpen(n).filter(f => !taken.has(f.key)).length + skipped;
    const rows = q.map(e => `<li><span class="fcqname"><strong>${this.esc(e.name)}</strong><small>${this.esc(e.label)}</small></span><button type="button" class="btn quiet" data-fc-undo="${this.esc(e.id)}">${t("fcQueueDrop")}</button></li>`).join("");
    const again = rest ? this.fcAgainBtn() : "";
    const error = this.fcPlanError && !this.fcPlanKey ? `<div class="error">${this.esc(this.fcPlanError)}</div>` : "";
    return `<section class="panel fccard${this.fcAnim(`${n}:queue`)}"><div class="pad"><small class="fceyebrow">${t(this.fcWord("fcStageOf", "fcShortStep"), { n: this.fcNumber(n) })}</small><h3>${t(q.length === 1 ? "fcQueueTitle1" : "fcQueueTitle", { n: this.formatNumber(q.length) })}</h3><p class="fcfacts">${t(rest ? "fcCardsLeft" : this.fcWord("fcCardsDone", "fcStepCardsDone"), { n: this.formatNumber(rest) })}</p><ul class="fcplanrows fcqueuerows">${rows}</ul><p class="fcfacts">${t("fcQueueHint")}</p>${error}<div class="fcplanbtns"><button type="button" class="btn primary" data-fc-queue-run="${n}"${this.planBusy ? " disabled" : ""}>${t("fcQueueRun")}</button></div>${this.fcFoot(prevBtn, again)}</div></section>`;
  }

  // The ways of the finding are asked for as soon as its card shows (they are the answers of the card, not behind a button).
  fcEnsureWays(f, key, obj) {
    this.fixAll = "";
    if (!obj || this.fixKey === f.key || !(OUTAGE_RULES.includes(f.rule_id) || this.fcFixable(f, key))) return;
    this.fixKey = f.key; this.fixWays = null; this.fixWaysFailed = false; this.fixFailure = null;
    this.loadFixWays(f.key);
  }

  // What a card offers, as rows of icon, sentence and button: the one recommended answer in a box of its own, the others in one list.
  // The form of an answer that is open (reason and days, the object note) stands right under its row.
  fcOptions({ f, keys, key, obj, many, rec, chosen, kattr, opt, group = null }) {
    const t = k => this.t(k);
    const fixable = Boolean(obj && this.fcFixable(f, key)), entity = Boolean(obj && this.fcEntityOutage(f, key));
    const check = Boolean(group || (obj && OUTAGE_RULES.includes(f.rule_id) && (!fixable || entity)));
    const covered = keys.length + this.fcFollowerKeys(keys, "snooze").length;
    const later_days = this.fc?.later_days || 90, date = days => new Date(Date.now() + days * 864e5).toLocaleDateString(this.lang);
    const critical = keys.some(k => { const x = this.data.findings.find(y => y.key === k); return x && this.findingCritical(x); });
    const words = { fcLaterHint: { date: date(later_days) }, fcLaterHintAll: { date: date(later_days), n: this.formatNumber(covered) }, fcKeepHint: { date: date(this.keepDays(critical) || 365) }, fcKeepHintMany: { date: date(this.keepDays(critical) || 365), n: this.formatNumber(keys.length) } };
    // A large answer is its button as the title and a sentence; in the folded list it is a row with a title and a short verb.
    const row = (id, attr, label, icon, hint, isRec) => ({ id, rec: isRec, html: this.fixRow(icon, this.t(hint, words[hint]), `<button type="button" class="btn${isRec ? " primary" : ""}" ${attr}>${label}</button>`, isRec, false), list: this.fcTitledRow(icon, label, this.esc(this.t(hint, words[hint])), attr, this.t(id === "mark" ? "fcVerbPick" : "fcVerbApply")) });
    // The same as on the page "Fix": for a device that is down, "intended" is said by the object note, which also covers what follows.
    const outageNote = f.rule_id === "device.down" && this.fcCanMark(obj);
    // The silent entities of a device that answers get an answer of their own, which takes the place of "Intended".
    const normal = group?.alive ? { id: "normal", html: this.fcNormalTile(key, keys, kattr, critical) } : null;
    const stale = f.rule_id === "entity.stale" && obj && (f.evidence?.[0]?.idle_hours || 0) < 8760 ? { id: "limit", rec: rec?.act === "limit", tiled: true, html: this.fcStaleTile(f, rec?.act === "limit" ? rec : null, false, many ? keys : null) } : null;
    const status = [
      stale,
      f.rule_id === "entity.state_unknown" && obj && this.excTargetOf(obj) ? row("unknown", `data-exc-unknown="${this.esc(f.key)}" ${kattr}`, t("excUnknownFor"), FSEL_ICONS.exc, "fcUnknownHint", rec?.act === "unknown") : null,
      this.fcCanMark(obj) ? row("mark", `data-fc-markopen="${this.esc(key)}" ${kattr} aria-expanded="${chosen === "mark"}"`, t("fcNoteTitle"), FSEL_ICONS.mark, group ? "fcMarkHintDevice" : "fcMarkHint", rec?.act === "mark") : null,
      row("snooze", opt("snooze"), t("fcLater"), STATUS_TONES.snooze.icon, covered > 1 ? "fcLaterHintAll" : "fcLaterHint", rec?.act === "later"),
      outageNote || normal ? null : row("keep", opt("keep"), t("fcKeep"), STATUS_TONES.keep.icon, many ? "fcKeepHintMany" : "fcKeepHint", false),
      row("ignore", opt("ignore"), t("decideKind_ignore"), STATUS_TONES.ignore.icon, many ? "fcIgnoreHintMany" : "fcIgnoreHint", false),
    ].filter(Boolean);
    const ways = fixable || check ? this.fcWayEntries(f, key, obj, fixable && (rec?.act === "editor" ? "editor" : rec?.way === "pause" || rec?.way === "merge" ? rec.way : rec?.act === "fix")) : { entries: [], finding: null, list: [] };
    // An outage Housekeeper cannot repair: looking at it oneself is an answer of its own; what the tile does not hold stays an option.
    const extra = check && !fixable ? ways.entries.filter(e => !FC_CHECK_WAYS.includes(e.way)) : [];
    const all = [...(fixable ? ways.entries : []), ...status, ...extra];
    // "Check it yourself" can be the recommended answer itself; it is not one of the rows.
    const selfRec = check && rec?.act === "check";
    const replace = entity ? ways.entries.find(e => e.replace)?.replace || "" : "";
    const self = check ? { id: "check", rec: selfRec, html: this.fcCheckTile(ways.finding || f, ways.list, obj, selfRec ? rec : null, selfRec ? replace : "", group) } : null;
    const recEntry = selfRec ? self : all.find(e => e.rec) || null;
    // At most three large answers, of fixed kinds: the recommended one, "Later" and one other; the rest stays folded.
    const later = status.find(e => e.id === "snooze");
    const broken = this.fixEditable(f);
    const wanted = [stale, broken ? all.find(e => e.way === "open_editor") : null, status.find(e => e.id === "mark"), status.find(e => e.id === "keep"), fixable ? ways.entries[0] : null, ...(fixable ? ways.entries : [])];
    const other = wanted.find(e => e && e !== recEntry && e !== later) || null;
    const beside = [later, status.find(e => e.id === "mark"), status.find(e => e.id === "keep")].filter(e => e && e !== recEntry).slice(0, recEntry && !selfRec ? 1 : 2);
    let big = self ? [...(selfRec ? [] : [self]), ...beside] : [later, other].filter(e => e && e !== recEntry);
    let taken = [];
    if (entity) {
      // One answer for each intention: it is meant to be so, it is not needed any more, or later; where something uses it, looking comes first.
      const mark = status.find(e => e.id === "mark"), changes = ways.entries.filter(e => e.change);
      const change = changes.length ? { id: "change", html: this.fcChangeTile(f.key, changes) } : null;
      const young = recEntry?.id === "snooze";
      big = (selfRec || recEntry?.id === "unknown" ? [mark, later] : young ? [self, mark] : [change, later]).filter(e => e && e !== recEntry);
      if (big.includes(change)) taken = changes;
    }
    if (normal) big = selfRec ? [later, normal] : [normal, self];
    // Stage 2 asks whether the device is still needed: "Not needed any more" is one answer of its own beside the others.
    if (this.fcCardCtx?.n === 2 && obj?.object_type === "device" && obj.status !== "disabled") big = [...big, { id: "gone", html: this.fcGoneTile(key, obj) }];
    const others = all.filter(e => e !== recEntry && !big.includes(e) && !taken.includes(e));
    // Among the large answers the object note is a fold of its own; in the folded list it stays a row.
    const noteAttrs = `${kattr} aria-expanded="${chosen === "mark"}"`;
    const asTile = e => (e?.id === "mark" ? { ...e, tiled: true, html: this.fcNoteTile(key, noteAttrs, chosen === "mark", e === recEntry, e === recEntry ? rec.body : group ? t("fcMarkHintDevice") : "") } : e);
    const recShown = asTile(recEntry);
    big = big.map(asTile);
    // "Wait" has no button: while "Later" is recommended, its reason says it.
    if (check && !group && rec?.act === "later" && ways.list.some(w => w.way === "wait")) rec = { ...rec, body: `${rec.body} ${t("fixWayHint_wait")}` };
    const form = this.fcOptBlock(f, keys, key, obj);
    let placed = !form;
    // The sentence of an answer (and its "recommended" mark) describes its button: a screen reader hears what the click does.
    let described = 0;
    const describe = html => {
      if (!html.includes('<span class="fctxt">') || !/<button\b/.test(html)) return html;
      const id = `fcdesc${++described}`, ids = html.includes('<em class="fctag">') ? `${id}tag ${id}` : id;
      return html.replace('<em class="fctag">', `<em class="fctag" id="${id}tag">`).replace('<span class="fctxt">', `<span class="fctxt" id="${id}">`).replace(/<button\b[^>]*/, m => `${m.replace(/ aria-describedby="[^"]*"/, "")} aria-describedby="${ids}"`);
    };
    const ruleOpen = Boolean(this.excForm?.here && keys.includes(this.excForm.fcKey));
    const place = e => { if (!placed && e.id === (ruleOpen ? "unknown" : chosen)) { placed = true; return e.tiled ? e.html : describe(e.html) + form; } return describe(e.html); };
    // The recommended answer is one tile: its mark on top, its button as the title and the reason as its sentence.
    const tile = e => {
      if (!rec || e === self || e.tiled) return e.html;
      const html = e.html.replace('<span class="fctxt">', `<em class="fctag">${t("fcRecTag")}</em><span class="fctxt"><span class="fcrecwhy">${this.esc(rec.body)}</span>`);
      return html;
    };
    const why = rec && !recEntry ? `<p class="fcrecwhy"><strong>${this.esc(rec.head)}</strong> ${this.esc(rec.body)}</p>` : "";
    const recBox = rec || recEntry ? `<div class="fcrecbox fcanswers${recEntry ? "" : " bare"}">${recShown ? place({ ...recShown, html: tile(recShown) }) : `<small class="fceyebrow">${t("fcRecTag")}</small>`}${why}</div>` : "";
    const second = big.length ? `<div class="fcother fcanswers">${big.map(place).join("")}</div>` : "";
    const ask = recBox || second ? `<p class="fcask">${t("fcAsk")}</p>` : "";
    const open = !placed && others.some(e => e.id === chosen);
    // The last of the further options is the page Fix for the same findings: everything at one place.
    const page = this.fcTitledRow("mdi:wrench-outline", t("fcAllWays"), t("fcAllWaysText"), keys?.length > 1 ? `data-fix-many-keys="${this.esc(JSON.stringify(keys))}"` : `data-fix-open="${this.esc(f.key)}"`, t("actOpen"));
    const list = others.map(e => place({ ...e, html: e.list || e.html })).join("") + page;
    const rest = placed ? "" : form;
    // The note on marking stands where the first such button is: below the answers, or inside the folded list when only that one has them.
    // "Replace or switch off" and "Not needed any more" carry the note on marking themselves.
    const hasPlan = html => html.includes("data-fc-plan="), shown = hasPlan(`${recBox}${big.filter(e => e.id !== "change" && e.id !== "gone").map(e => e.html).join("")}${rest}`);
    const note = !shown && !hasPlan(list) ? "" : this.fcReadOnly() ? `<p class="fcfacts">${this.t("fcOffNote", { mode: this.modeName() })} <button type="button" class="linkbtn" data-goto-protection>${t("modeBlockLink")}</button></p>` : `<p class="fcfacts">${t(this.fcWord("fcQueueNote", "fcStepQueueNote"))}</p>`;
    const fold = `<details class="fcfollows fcmoreways"${open || this.fcMoreOpen === f.key ? " open" : ""} data-fc-moreways="${this.esc(f.key)}"><summary><span>${this.t("fcMoreWays", { n: this.formatNumber(others.length + 1) })}</span><ha-icon class="fcchev" icon="mdi:chevron-down"></ha-icon></summary><div class="fcother">${list}</div>${shown ? "" : note}</details>`;
    return `${ask}${recBox}${second}${rest}${fold}${shown ? note : ""}${this.fcRecheckRow(f)}`;
  }
}
