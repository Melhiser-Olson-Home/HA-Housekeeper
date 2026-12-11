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
  fcQueueAsk: "{n} vorgemerkte Aktionen sind noch nicht ausgeführt. Trotzdem weiter?", fcQueueAsk1: "1 vorgemerkte Aktion ist noch nicht ausgeführt. Trotzdem weiter?",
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
  fcQueueAsk: "{n} actions in the plan have not been run yet. Go on anyway?", fcQueueAsk1: "1 action in the plan has not been run yet. Go on anyway?",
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
    const q = this.fcQueued(n), t = (k, p) => this.t(k, p);
    // In stage 2 the skipped suggestions wait too, not only skipped findings.
    const rest = this.fcSkippedCards(n);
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

  // What a card offers, as the list of the page Fix: the answers in two groups ("Fix" and "Sort it out") with the recommended one
  // picked, the details of the picked one beside them, and the foot with what it does, "Skip" and the one button that does it.
  // Nothing saves on a click in the list: the button of the foot does. A plan is only marked for the end of the stage.
  // ``may``: what may be behind it, said in the details of "Check it yourself".
  fcOptions({ f, keys, key, obj, many, rec, chosen, kattr, group = null, may = "" }) {
    const t = (k, p) => this.t(k, p), esc = v => this.esc(v), card = keys.join();
    const fixable = Boolean(obj && this.fcFixable(f, key)), entity = Boolean(obj && this.fcEntityOutage(f, key));
    const check = Boolean(group || (obj && OUTAGE_RULES.includes(f.rule_id) && (!fixable || entity)));
    const critical = keys.some(k => { const x = this.data.findings.find(y => y.key === k); return x && this.findingCritical(x); });
    const outageNote = f.rule_id === "device.down" && this.fcCanMark(obj);
    const ways = fixable || check ? this.fcWayChoices(f, key, obj, fixable && (rec?.act === "editor" ? "editor" : rec?.way === "pause" || rec?.way === "merge" ? rec.way : rec?.act === "fix")) : { entries: [], finding: null, list: [] };
    // "Wait" has no button: while "Later" is recommended, its reason says it.
    if (check && !group && rec?.act === "later" && ways.list.some(w => w.way === "wait")) rec = { ...rec, body: `${rec.body} ${t("fixWayHint_wait")}` };
    const fix = [...(fixable ? ways.entries : check ? ways.entries.filter(e => !FC_CHECK_WAYS.includes(e.way)) : [])];
    // An outage Housekeeper cannot repair is looked at by the person: three questions, the pages to open, a look by Housekeeper.
    if (check) {
      const body = this.fcCheckBody(ways.finding || f, ways.list, obj, rec?.act === "check" && entity ? ways.entries.find(e => e.replace)?.replace || "" : "", group);
      const look = body.match(/<button[^>]*data-fc-looknow[^>]*>[\s\S]*?<\/button>/)?.[0] || "";
      fix.unshift({ id: "check", rec: rec?.act === "check", icon: "mdi:magnify", name: esc(t("fcCheckHead")), hint: may || t(group?.alive ? "fcCheckPartSub" : "fcCheckSub"), short: this.fixShort(t(group?.alive ? "fcCheckPartSub" : "fcCheckSub")), body: body.replace(look, ""), action: look, effect: look ? "check" : "" });
    }
    if (f.rule_id === "entity.stale" && obj && (f.evidence?.[0]?.idle_hours || 0) < 8760) {
      fix.push({ id: "limit", rec: rec?.act === "limit", icon: "mdi:timer-cog-outline", name: esc(t("fcStaleHead")), hint: t("fcStaleSub"), body: this.fcStaleForm(f, many ? keys : null, "fcstaleform"), action: `<button type="submit" form="fcstaleform" class="btn"${this.busy ? " disabled" : ""}>${t("staleSet")}</button>`, effect: "" });
    }
    // Stage 2 asks whether the device is still needed: "Not needed any more" is one answer of its own.
    if (this.fcCardCtx?.n === 2 && obj?.object_type === "device" && obj.status !== "disabled") fix.push(this.fcGoneChoice(key, obj));
    // "Sort it out": the same answers as on the page Fix, each saved by the button of the foot.
    const status = k => ({ id: k, kind: k, icon: STATUS_TONES[k].icon, tone: STATUS_TONES[k].tone || "", name: esc(t(k === "snooze" ? "fcLater" : k === "keep" ? "fcKeep" : "decideKind_ignore")), hint: t(`decideKindHint_${k}`), rec: (k === "snooze" && rec?.act === "later") });
    const sort = [
      f.rule_id === "entity.state_unknown" && obj && this.excTargetOf(obj) ? { id: "unknown", rec: rec?.act === "unknown", icon: FSEL_ICONS.exc, tone: "green", name: esc(t("unknownNormal")), hint: t("fcUnknownHint"), action: `<button type="button" class="btn" data-exc-unknown="${esc(f.key)}" ${kattr}>${t("excUnknownFor")}</button>` } : null,
      // The silent entities of a device that answers: "for these it is normal" takes the place of "Fine as is".
      group?.alive ? { id: "normal", rec: false, icon: STATUS_TONES.keep.icon, tone: "green", name: esc(t("fcNormalTitle", { n: this.formatNumber(keys.length) })), hint: t("fcNormalSub"), body: this.fcNormalBody(key, keys, kattr, critical) } : null,
      status("snooze"),
      this.fcCanMark(obj) ? { id: "mark", rec: rec?.act === "mark", icon: FSEL_ICONS.mark, name: esc(t(outageNote ? "fixSortNoteDown" : "fixWay_mark")), hint: outageNote ? t("fixKeepMoved", { name: t("fcNoteTitle") }) : t(group ? "fcMarkHintDevice" : "fixWayHint_mark") } : null,
      outageNote || group?.alive ? null : status("keep"),
      status("ignore"),
    ].filter(Boolean);
    const all = [...fix, ...sort];
    const recEntry = all.find(e => e.rec) || null;
    // What is open is what is picked: a form of this card, else the answer picked last, else the recommended one.
    const ruleOpen = Boolean(this.excForm?.here && keys.includes(this.excForm.fcKey));
    const formOn = ruleOpen ? "unknown" : chosen === "mark" ? "mark" : ["snooze", "keep", "ignore"].includes(chosen) ? chosen : "";
    let picked = formOn || (this.fcPick?.card === card && all.some(e => e.id === this.fcPick.id) ? this.fcPick.id : recEntry?.id || "");
    // The note is its form: picked (or recommended), it opens at once, as on the page Fix.
    if (picked === "mark" && !formOn) {
      this.fcMarkCtx = { keys, stage: this.fcWiz?.step, name: obj?.name || obj?.object_id || key };
      this.openMark(key, "", "", true, true);
      if (!this.markForm) picked = "";
    }
    // Four ways stay in view, the recommended one first; the rest goes into the menu, unless it is the one picked from there.
    // Two ways of the same name (an object item and a way of Fix) are one answer.
    const fixList = [...fix].sort((a, b) => Number(b.rec) - Number(a.rec)).filter((e, i, a) => a.findIndex(x => x.name === e.name) === i), sortList = [...sort].sort((a, b) => Number(b.rec) - Number(a.rec));
    const visible = fixList.slice(0, FIX_SHOWN), over = fixList.slice(FIX_SHOWN).filter(e => e.id !== picked);
    if (over.length < fixList.length - FIX_SHOWN) visible.push(fixList.find(e => e.id === picked));
    // A long list keeps the card on one screen: with many ways, the answers of sorting from the third on go into the menu too.
    const sortShown = visible.length + sortList.length > 6 ? sortList.filter((e, i) => i < 2 || e.id === picked) : sortList;
    over.push(...sortList.filter(e => !sortShown.includes(e)));
    const menu = over.map(e => ({ icon: e.icon, name: e.name, hint: e.hint, attrs: `data-fc-pick="${esc(e.id)}"` }));
    if (obj && fixable && (this.fixItems(obj, key).items.some(it => !it.plan && !it.ap) || !this.fixItems(obj, key).items.length)) menu.push({ icon: "mdi:tools", name: t("fixOpenActions"), hint: t("fixMoreActionsHint"), attrs: `data-fix-object="${esc(key)}"` });
    if (f.topic === "broken_references") menu.push({ icon: "mdi:check", name: t("fcRecheckBtn"), hint: t(this.fcRecheckState?.key === f.key ? "fcRecheckOpen" : "fcRecheckAsk"), attrs: `data-fc-recheck="${esc(f.key)}"${this.busy ? " disabled" : ""}` });
    menu.push({ icon: "mdi:open-in-new", name: t("fcOwnPage"), hint: t("fcAllWaysText"), attrs: keys.length > 1 ? `data-fix-many-keys="${esc(JSON.stringify(keys))}"` : `data-fix-open="${esc(f.key)}"` });
    const rows = list => list.map(e => ({ ...e, attr: `data-fc-pick="${esc(e.id)}"` }));
    const fixRows = rows(visible), sortRows = rows(sortShown);
    const fixGroup = fixRows.length ? { id: "fxg-fix", name: t("fixGroupFix"), sub: t("fixGroupFixShort"), rows: fixRows } : null;
    const sortGroup = { id: "fxg-sort", name: t("fixGroupSort"), sub: t("fixGroupSortSub"), rows: sortRows };
    const groups = (recEntry && fix.includes(recEntry) ? [fixGroup, sortGroup] : [sortGroup, fixGroup]).filter(Boolean);
    // The menu stands after the ways it holds, else at the end of the list.
    (over.some(e => fix.includes(e)) && fixGroup ? fixGroup : groups[groups.length - 1]).more = menu;
    const sel = [...fixRows, ...sortRows].find(e => e.id === picked) || null;
    const { body, foot, lines } = this.fcPickedParts(sel, { f, keys, key, kattr, many, critical, rec, recEntry });
    const empty = rec && !recEntry ? `<p class="fixwhy fixrecline"><b>${esc(t("fcRecLabel"))}: ${esc(rec.head)}</b> ${esc(rec.body)}</p>` : `<p class="factnote">${t("fixPaneEmpty")}</p>`;
    return `${this.choiceGrid({ groups, picked, sel, name: "fc-pick", ask: t("fcAsk"), askSr: true, pane: () => (sel ? `${this.fixPaneHead(sel, lines)}${body}` : empty) })}${foot}`;
  }

  // The details of the picked answer and the foot of the card: what it does, "Skip", and the button named after the answer.
  // A form (the status with reason and time, the note) gives its button to the foot, as on the page Fix.
  fcPickedParts(sel, { f, keys, key, kattr, many, critical, rec, recEntry }) {
    const t = (k, p) => this.t(k, p), esc = v => this.esc(v);
    const skip = `<button type="button" class="btn quiet" data-fc-skipcard="${esc(f.key)}" ${kattr}>${t("fcSkipCard")}</button>`;
    const footOf = (effect, button = "") => `<div class="fixfoot">${effect || '<span class="fcprogress"></span>'}${skip}${button}</div>`;
    const line = text => (text ? `<p class="effectline"><span>${esc(text)}</span></p>` : "");
    if (!sel) return { body: "", foot: footOf(""), lines: "" };
    const why = sel.id === recEntry?.id && rec?.body && rec.body !== sel.hint ? `<span class="fixwhy">${esc(t("fixWhy", { text: rec.body }))}</span>` : "";
    const lines = [why, sel.leaves && sel.effect !== "tab" ? `<span class="fcleaves">${esc(sel.leaves)}</span>` : "", sel.off ? `<span class="fcoff">${t("fcOffRow")}</span>` : ""].join("");
    // A form that is open: its fields in the details, its button in the foot instead of "Cancel".
    const take = html => {
      this._fixFoot = "";
      const body = this.fixFootTake(html), taken = this._fixFoot;
      if (!taken) return { body, foot: footOf("") };
      return { body, foot: taken.replace(/<button[^>]*data-(?:decide|mark)-cancel[^>]*>[\s\S]*?<\/button>/, "").replace(/(<button[^>]*type="submit")/, `${skip}$1`) };
    };
    if (sel.kind && this.decide?.fc && !this.decide.edit && keys.includes(this.decide.key) && this.decide.kind === sel.kind) {
      this._effLine = true;
      let eff = "";
      try { eff = this.statusEffect(this.decide, sel.kind, many); } finally { this._effLine = false; }
      const form = this.fcDecideForm(f.key, this.decide, t("fcOptSave"));
      return { ...take(form.replace('<div class="mbtns">', `${eff}<div class="mbtns">`)), lines };
    }
    if (sel.kind) {
      // One click in the foot with the usual time and reason; both can be set first.
      const days = sel.kind === "snooze" ? this.fc?.later_days || 90 : sel.kind === "keep" ? this.keepDays(critical) : 0;
      this._effLine = true;
      let eff = "";
      try { eff = this.statusEffect({ key: f.key, days }, sel.kind, many); } finally { this._effLine = false; }
      const label = sel.kind === "ignore" ? t("decideKind_ignore") : `${t(sel.kind === "snooze" ? "fcLater" : "fcKeep")} · ${days ? t("decideDays", { n: days }) : t("decideForever")}`;
      const body = `<p class="factnote"><button type="button" class="link" data-fc-optform="${sel.kind}" ${kattr}>${t("fcEdit")} …</button></p>`;
      return { body, foot: footOf(eff, `<button type="button" class="btn primary" data-fc-opt="${sel.kind}" ${kattr}>${esc(label)}</button>`), lines };
    }
    if (sel.id === "mark" && this.markForm && this.fcMarkCtx) {
      this._effLine = true;
      let form = "";
      try { form = this.markFormHtml(this.markForm, this.markForm.key, "", { pane: true }); } finally { this._effLine = false; }
      return { ...take(form), lines };
    }
    if (sel.id === "unknown" && this.excForm?.here && keys.includes(this.excForm.fcKey)) return { body: this.excFormHtml(this.excForm), foot: footOf(""), lines };
    const plan = /data-fc-plan=/.test(sel.action || "");
    const effect = plan ? (this.fcReadOnly() ? t("fcOffNote", { mode: this.modeName() }) : t(this.fcWord("fcQueueNote", "fcStepQueueNote"))) : sel.effect === "preview" ? t("fixEffPreview") : sel.effect === "tab" ? sel.leaves || t("fcNewTabHint") : sel.effect === "page" ? sel.leaves || t("fixEffPage") : sel.effect === "check" ? t("fixEffCheck") : "";
    const name = String(sel.name).replace(/<[^>]*>/g, "");
    const label = plan ? t("fcQueueBtn", { label: name }) : sel.effect === "preview" ? t("fixFootPreview", { way: this.fixLabel(sel.action) }) : this.fixLabel(sel.action || "");
    return { body: sel.body || "", foot: footOf(line(effect), sel.action ? this.fixFootBtn(sel.action, esc(label)) : ""), lines };
  }

  // The ways of "Fix" for one object as answers of the card, in the form of the page Fix: what Housekeeper can do for it
  // and the ways of the finding itself. ``wantRec`` names the one that is recommended (see fcWayEntries).
  fcWayChoices(f, key, obj, wantRec) {
    const t = k => this.t(k), esc = v => this.esc(v), items = this.fixItems(obj, key).items;
    const finding = this.findingKey(f) === key || this.ownerKey(f) === key ? f : null;
    const list = finding && this.fixKey === f.key && this.fixWays ? this.fixWays.filter(w => !FIX_OBJECT_WAYS.includes(w.way) && w.way !== "mark") : [];
    const twin = finding?.rule_id === "entity.possible_duplicate" || wantRec === "merge" ? items.find(it => it.plan?.kind === "replace_references") : null;
    const editor = wantRec === "editor", pause = wantRec === "pause" ? items.find(it => it.ap) || null : null;
    const recWay = editor ? list.find(w => w.way === "open_editor") : wantRec && !twin && !pause ? list.find(w => w.recommended && w.kind !== "info") : null;
    const recItem = pause || (wantRec && !editor ? twin || (recWay ? null : items.find(it => it.plan && it.finding) || items.find(it => it.plan)) || null : null);
    const own = items.map((it, i) => {
      const words = this.fcWayWords(it), plan = this.fcWayPlan(it), name = words?.title || it.label;
      const action = plan
        ? `<button type="button" class="btn" data-fc-plan="${esc(JSON.stringify(plan))}" data-key="${esc(key)}" data-label="${esc(name)}"${this.planBusy ? " disabled" : ""}>${esc(name)}</button>`
        : `<button type="button" class="btn" ${it.attr}${it.ap && this.fcReadOnly() ? " disabled" : ""}>${esc(name)}</button>`;
      return { id: `obj:${plan ? `${plan.kind}:${plan.object_id || ""}:${plan.target || ""}` : i}`, rec: it === recItem, icon: it.icon, name: esc(name), hint: words?.text || t(it.hint), body: "", action, effect: plan ? "queue" : it.ap ? "" : "page", leaves: plan || it.ap ? "" : t("fcLeaves"), off: Boolean(plan || it.ap) && this.fcReadOnly(), replace: /^data-act-replace=/.test(it.attr || "") ? it.attr : "" };
    });
    const theirs = list.map(w => {
      const e = this.fixWayEntry({ ...w, recommended: w === recWay }, finding);
      // A way that is only advice (wait, restart) has no button here: what the person does is checked by the card.
      if (/data-fix-self-done/.test(e.action)) e.action = "";
      const out = ["replace_entity", "exchange", "object_actions", "cleanup_round"].includes(w.way) || (w.way === "replace_target" && !w.target_kind);
      return { ...e, effect: /data-fc-plan=/.test(e.action) ? "queue" : e.effect, leaves: e.leaves || (out ? t("fcLeaves") : "") };
    });
    return { entries: [...own, ...theirs], finding, list };
  }

  // The rows of "for these it is normal": for good or a year, a critical object only for a time.
  fcNormalBody(key, keys, kattr, critical) {
    const t = (k, p) => this.t(k, p);
    const until = days => t("fcNormalUntil", { date: new Date(Date.now() + days * 864e5).toLocaleDateString(this.lang) });
    const row = (label, hint, days) => this.fcTitledRow(days ? "mdi:calendar-clock" : "mdi:all-inclusive", label, this.esc(hint), `data-fc-normal="${days}" ${kattr}`, t("fcVerbApply"));
    const short = this.keepDays(true), rows = critical ? row(t("fcNormalDays", { n: short }), until(short), short) : `${row(t("fcNormalForever"), t("fcNormalForeverHint"), 0)}${row(t("fcNormalYear"), until(KEEP_DAYS), KEEP_DAYS)}`;
    return `<div class="fcmarkrows">${rows}</div><p class="fcfacts">${this.esc(t("fcNormalNote", { tab: t("state_known") }))}${critical ? ` ${t("fcNormalCritical")}` : ""}</p>`;
  }

  // "Not needed any more" as an answer: Housekeeper switches the device off (marked like any plan), else the way to Home Assistant.
  fcGoneChoice(key, obj) {
    const t = (k, p) => this.t(k, p), plan = { kind: "disable_device", object_id: obj.object_id }, label = t("fcGoneOff"), used = this.fcUsers(key).length, offer = this.fcGoneOffer(obj);
    const action = offer ? `<button type="button" class="btn" data-fc-plan="${this.esc(JSON.stringify(plan))}" data-key="${this.esc(key)}" data-label="${this.esc(label)}"${this.planBusy ? " disabled" : ""}>${this.esc(label)}</button>` : "";
    const path = this.haPath?.(obj), ha = path ? `<div class="fcplanbtns"><button type="button" class="btn" data-ha-path="${this.esc(path)}"><ha-icon icon="mdi:open-in-new"></ha-icon>${t("fcGoneHa")}</button></div>` : "";
    const note = this.fcReadOnly() ? `<p class="fcfacts">${t("fcOffNote", { mode: this.modeName() })} <button type="button" class="linkbtn" data-goto-protection>${t("modeBlockLink")}</button></p>` : used ? `<p class="fcfacts">${this.tCount("fcGoneUsed", used)}</p>` : offer ? `<p class="fcfacts">${this.esc(t("fcGoneOffText", { days: FC_QUARANTINE_DAYS }))}</p>` : "";
    return { id: "gone", rec: false, icon: "mdi:delete-clock-outline", name: this.esc(t("fcGoneHead")), hint: t(offer ? "fcGoneSub" : "fcGoneSubHa"), body: `${ha}${note}`, action, effect: offer ? "queue" : "" };
  }
}
