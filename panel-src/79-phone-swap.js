// The assistant "New phone" on the page Persons & accounts: notifications, entities and trackers of the old phone move to
// the new one in one ordinary plan (see persons.py phone_matches, 44-exchange.js); mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  nphMenu: "Neues Handy …", nphFor: "Neues Handy: {name}",
  nphHint: "Stellt Benachrichtigungen, Entitäten und Tracker vom alten auf das neue Handy um. Daraus wird eine Vorschau mit Backup, Prüfung und Rückgängig.",
  nphOld: "Altes Handy", nphNew: "Neues Handy", nphPick: "Handy wählen", nphBack: "Zurück zu Personen & Konten",
  nphPickFirst: "Wähle das alte und das neue Handy.",
  nphWhat: "Was umgestellt wird", nphReady: "bereit", nphNothing: "nichts umzustellen", nphOpen: "offen", nphByHand: "von Hand",
  nphNotify: "Benachrichtigungen", nphNotifyNone: "Keine Automation und kein Dashboard ruft die Benachrichtigung des alten Handys auf.",
  nphNotifyMissing: "Das neue Handy hat noch keine Benachrichtigung. Erlaube sie in der Companion App und starte Home Assistant neu.",
  nphNotifySame: "Beide Handys benutzen dieselbe Benachrichtigung.",
  nphEntities: "Entitäten", nphEntitiesSub: "{n} von {all} benutzten Entitäten zugeordnet", nphEntitiesNone: "Keine Entität des alten Handys wird benutzt.",
  nphMatchHint: "Gleiche Sensoren der Companion App sind schon zugeordnet. Prüfe den Rest selbst.",
  nphTracker: "Tracker bei {name}", nphTrackerKept: "Das neue Handy ist schon eingetragen, das alte wird herausgenommen.",
  nphTrackerOpen: "{id} hat noch kein Gegenstück. Wähle es unten in der Liste.", nphTrackerYaml: "Die Person steht in YAML. Ändere den Tracker dort selbst.",
  nphDevice: "Direkt als Gerät angesprochen", nphDeviceSub: "Diese Stellen nennen das alte Handy als Gerät. Wähle dort selbst das neue Handy.",
  nphCreate: "Vorschau: {n} Umstellungen", nphCreate1: "Vorschau: 1 Umstellung", nphAfter: "Danach",
  nphStay: "Das alte Handy bleibt bestehen. Sobald der letzte Scan keine Verwendung mehr findet, steht hier der Weg zum Entfernen.",
  nphClear: "Der letzte Scan findet keine Verwendung von {name} mehr. Templates solltest du vorher selbst prüfen. Das Handy entfernst du in Home Assistant.",
  nphRemove: "Companion App in Home Assistant öffnen",
});
Object.assign(TEXT.en, {
  nphMenu: "New phone …", nphFor: "New phone: {name}",
  nphHint: "Moves notifications, entities and trackers from the old phone to the new one. This becomes a preview with backup, check and undo.",
  nphOld: "Old phone", nphNew: "New phone", nphPick: "Choose a phone", nphBack: "Back to Persons & accounts",
  nphPickFirst: "Choose the old and the new phone.",
  nphWhat: "What is moved", nphReady: "ready", nphNothing: "nothing to move", nphOpen: "open", nphByHand: "by hand",
  nphNotify: "Notifications", nphNotifyNone: "No automation and no dashboard calls the notification of the old phone.",
  nphNotifyMissing: "The new phone has no notification yet. Allow it in the companion app and restart Home Assistant.",
  nphNotifySame: "Both phones use the same notification.",
  nphEntities: "Entities", nphEntitiesSub: "{n} of {all} used entities assigned", nphEntitiesNone: "No entity of the old phone is used.",
  nphMatchHint: "Identical sensors of the companion app are already assigned. Check the rest yourself.",
  nphTracker: "Tracker of {name}", nphTrackerKept: "The new phone is already listed, the old one is taken out.",
  nphTrackerOpen: "{id} has no counterpart yet. Choose it in the list below.", nphTrackerYaml: "The person is in YAML. Change the tracker there yourself.",
  nphDevice: "Addressed directly as a device", nphDeviceSub: "These places name the old phone as a device. Choose the new phone there yourself.",
  nphCreate: "Preview: {n} changes", nphCreate1: "Preview: 1 change", nphAfter: "Afterwards",
  nphStay: "The old phone stays. As soon as the last scan finds no more use of it, the way to remove it appears here.",
  nphClear: "The last scan finds no more use of {name}. Check templates yourself first. You remove the phone in Home Assistant.",
  nphRemove: "Open the companion app in Home Assistant",
});

class PhoneSwapMixin {
  // Both phones need a device: without one there are no entities to pair.
  phoneChoices() { return (this.sysState("persons").data?.phones || []).filter(x => x.device_id); }

  phoneSwapFits(p) { return this.phoneChoices().length > 1 && p.phones.some(x => x.device_id); }

  // The silent phone is the old one and the only one that reports the new one; anything less clear is left to the person.
  phoneSwapStart(id) {
    const p = this.personRows(this.sysState("persons").data).find(x => x.id === id);
    if (!p) return;
    const own = p.phones.filter(x => x.device_id), quiet = own.filter(x => x.state === "quiet"), live = own.filter(x => x.state === "ok");
    this.phoneSwap = { id, name: p.name, own: own.map(x => x.entry_id), old: quiet.length === 1 ? quiet[0].entry_id : "", new: live.length === 1 ? live[0].entry_id : "", notify: true, planned: false, scan: "" };
    this.phoneSwapLoad();
  }

  async phoneSwapLoad() {
    const sw = this.phoneSwap, of = id => this.phoneChoices().find(x => x.entry_id === id);
    this.ex = null;
    const old = of(sw.old), fresh = of(sw.new);
    if (!old || !fresh) return this.render();
    const ex = this.exchangeState();
    ex.oldDev = old.device_id; ex.newDev = fresh.device_id;
    await this.loadPairs();
    // The same sensor of the same app is proven, so it is assigned; a mere likeness stays a suggestion.
    for (const pair of ex.result?.pairs || []) if (pair.used && pair.match) ex.choices[pair.object_id] = { target: pair.match };
    this.render();
  }

  phoneSwapClose() { this.phoneSwap = null; this.ex = null; }

  phoneSwapNotify(old, fresh) { return Boolean(old?.notify && old.notify_used && fresh?.notify && fresh.notify !== old.notify); }

  phoneSwapActions() {
    const sw = this.phoneSwap, of = id => this.phoneChoices().find(x => x.entry_id === id), old = of(sw.old), fresh = of(sw.new);
    const notify = sw.notify && this.phoneSwapNotify(old, fresh) ? [{ kind: "replace_references", object_id: old.notify, target: fresh.notify, target_kind: "action" }] : [];
    return [...notify, ...this.exchangeActions()];
  }

  async phoneSwapCreate() {
    const actions = this.phoneSwapActions();
    if (!actions.length || this.cleanupBusy) return;
    this.cleanupBusy = true; this.cleanupError = ""; this.render();
    try {
      const plan = await this._hass.callWS({ type: "ha_housekeeper/plan_create", actions });
      Object.assign(this.phoneSwap, { planned: true, scan: this.data?.meta?.scanned_at || "" });
      this.openNewPlan(plan, null);
    } catch (err) { this.cleanupError = this.errText(err); }
    this.cleanupBusy = false; this.render();
  }

  // After a plan from here, a new scan says what still uses the old phone.
  phoneSwapRefresh() {
    const sw = this.phoneSwap, scan = this.data?.meta?.scanned_at || "";
    if (!sw.planned || sw.scan === scan) return;
    sw.scan = scan;
    setTimeout(async () => { await this.sysLoad("persons"); if (this.phoneSwap === sw) this.phoneSwapLoad(); }, 0);
  }

  phoneSwapView(r) {
    this.phoneSwapRefresh();
    const sw = this.phoneSwap, phones = this.phoneChoices(), old = phones.find(x => x.entry_id === sw.old), fresh = phones.find(x => x.entry_id === sw.new);
    const ex = this.exchangeState(), esc = v => this.esc(v), num = n => this.formatNumber(n);
    const option = (x, side) => `<option value="${esc(x.entry_id)}" ${sw[side] === x.entry_id ? "selected" : ""}>${esc(x.name)} (${esc(this.t(`persP_${x.state}`, { n: num(x.days || 0) }))})</option>`;
    const select = (side, list) => `<div><label for="nph-${side}">${this.t(side === "old" ? "nphOld" : "nphNew")}</label><select id="nph-${side}" data-phone-side="${side}"><option value="">${this.t("nphPick")}</option>${list.map(x => option(x, side)).join("")}</select></div>`;
    // The old phone is one of this person; the new one may not be signed in with the same account yet.
    const top = `<div class="crumbs"><button class="btn" data-phone-close><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("nphBack")}</button></div>
      <div class="panel"><div class="panelhead"><div><h2>${esc(this.t("nphFor", { name: sw.name }))}</h2><p>${this.t("nphHint")}</p></div></div><div class="exgrid">${select("old", phones.filter(x => sw.own.includes(x.entry_id) && x.entry_id !== sw.new))}<ha-icon icon="mdi:arrow-right" aria-hidden="true"></ha-icon>${select("new", phones.filter(x => x.entry_id !== sw.old))}</div>${ex.error ? this.notice("err", ex.error) : ""}${this.cleanupError ? this.notice("err", this.cleanupError) : ""}`;
    if (!old || !fresh) return `<div class="stack">${top}<p class="factnote pad">${this.t("nphPickFirst")}</p></div></div>`;
    if (ex.loading) return `<div class="stack">${top}${this.skeleton("exLoading")}</div></div>`;
    if (!ex.result) return `<div class="stack">${top}</div></div>`;

    const task = (icon, title, sub, state, tone, extra = "") => `<div class="row static">${extra || `<ha-icon icon="${icon}"></ha-icon>`}<span class="row-text"><strong>${title}</strong><small>${sub}</small></span><span class="pill ${tone}">${this.t(state)}</span></div>`;
    const moves = this.phoneSwapNotify(old, fresh), used = ex.result.pairs.filter(x => x.used), chosen = used.filter(x => ex.choices[x.object_id]?.target);
    const noPush = old.notify_used && !fresh.notify;
    const notify = moves
      ? task("", this.t("nphNotify"), `${esc(this.t("persCallers", { n: num(old.notify_used) }))} · ${esc(old.notify)} → ${esc(fresh.notify)}`, sw.notify ? "nphReady" : "nphOpen", sw.notify ? "ok" : "mute", `<input type="checkbox" data-phone-notify aria-label="${this.t("nphNotify")}" ${sw.notify ? "checked" : ""}>`)
      : task("mdi:bell-outline", this.t("nphNotify"), this.t(noPush ? "nphNotifyMissing" : old.notify_used ? "nphNotifySame" : "nphNotifyNone"), noPush ? "nphOpen" : "nphNothing", noPush ? "warn" : "mute");
    const entities = used.length
      ? task("mdi:format-list-bulleted", this.t("nphEntities"), this.t("nphEntitiesSub", { n: num(chosen.length), all: num(used.length) }), chosen.length === used.length ? "nphReady" : "nphOpen", chosen.length === used.length ? "ok" : "warn")
      : task("mdi:format-list-bulleted", this.t("nphEntities"), this.t("nphEntitiesNone"), "nphNothing", "mute");
    const trackers = r.persons.flatMap(p => p.trackers.filter(x => x.phone === old.entry_id).map(x => {
      const target = ex.choices[x.entity_id]?.target, title = esc(this.t("nphTracker", { name: p.name }));
      if (p.yaml) return task("mdi:map-marker-account-outline", title, this.t("nphTrackerYaml"), "nphByHand", "warn");
      if (!target) return task("mdi:map-marker-account-outline", title, esc(this.t("nphTrackerOpen", { id: x.entity_id })), "nphOpen", "warn");
      const there = p.trackers.some(y => y.entity_id === target);
      return task("mdi:map-marker-account-outline", title, `${esc(x.entity_id)} → ${esc(target)}${there ? ` · ${this.t("nphTrackerKept")}` : ""}`, "nphReady", "ok");
    })).join("");
    const users = old.device_users || [];
    const direct = users.length ? `${task("mdi:hand-back-right-outline", this.t("nphDevice"), this.t("nphDeviceSub"), "nphByHand", "warn")}<div class="chips pad">${users.map(key => `<button class="chip" data-object="${esc(key)}">${esc(this.findObject(key)?.name || key.split(":").slice(1).join(":"))}</button>`).join("")}</div>` : "";
    const n = this.phoneSwapActions().length, left = used.length + (old.notify_used || 0) + users.length;
    const create = `<div class="setrow planfoot"><small class="u-m0">${this.t("repairDryRun")}</small><button class="btn primary" data-phone-create ${n && !this.cleanupBusy ? "" : "disabled"}>${this.cleanupBusy ? this.t("planCreating") : this.tCount("nphCreate", n)}</button></div>`;
    const list = used.length ? `<div class="panel"><div class="panelhead"><div><h2>${this.t("nphEntities")}</h2><p>${this.t("nphMatchHint")}</p></div></div>${this.pairsList(used)}</div>` : "";
    const after = `<div class="panel"><div class="panelhead"><div><h2>${this.t("nphAfter")}</h2><p>${left ? this.t("nphStay") : esc(this.t("nphClear", { name: old.name }))}</p></div>${left ? "" : `<button class="btn" data-ha-path="/config/integrations/integration/mobile_app"><ha-icon icon="mdi:home-outline"></ha-icon>${this.t("nphRemove")}</button>`}</div></div>`;
    return `<div class="stack">${top}</div><div class="panel"><div class="panelhead"><h2>${this.t("nphWhat")}</h2></div>${notify}${entities}${trackers}${direct}${create}</div>${list}${after}</div>`;
  }

  bindPhoneSwap(root) {
    root.querySelectorAll("[data-phone-swap]").forEach(el => el.onclick = ev => { ev.stopPropagation(); this.phoneSwapStart(el.dataset.phoneSwap); });
    root.querySelector("[data-phone-close]")?.addEventListener("click", () => { this.phoneSwapClose(); this.render(); });
    root.querySelectorAll("[data-phone-side]").forEach(el => el.onchange = () => { Object.assign(this.phoneSwap, { [el.dataset.phoneSide]: el.value, planned: false }); this.phoneSwapLoad(); });
    root.querySelector("[data-phone-notify]")?.addEventListener("change", ev => { this.phoneSwap.notify = ev.target.checked; this.render(); });
    root.querySelector("[data-phone-create]")?.addEventListener("click", () => this.phoneSwapCreate());
  }
}
