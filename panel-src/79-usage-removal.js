// "What happens when you remove it?": a page below an integration, a card or an app. It says what is known to break, what
// goes, what stays and what cannot be seen, then the steps. It only explains: Housekeeper removes nothing here.
// Built from the usage (79-usage.js), so "nothing found" is grey and never a promise.
Object.assign(TEXT.de, {
  rmTitle: "Was passiert beim Entfernen?", rmHit: "Geht danach nicht mehr richtig", rmGone: "Verschwindet", rmStay: "Bleibt zurück", rmUnsure: "Nicht prüfbar", rmSteps: "So entfernst du es", rmNote: "Housekeeper entfernt hier nichts selbst.", rmNoHit: "Keine betroffene Stelle gefunden.",
  rmVPlaces: "{n} Stellen sind betroffen", rmVPlaces1: "1 Stelle ist betroffen", rmVPlacesX: "Ändere sie zuerst, sonst laufen sie nach dem Entfernen ins Leere.",
  rmVDash: "{n} Dashboards sind betroffen", rmVDash1: "1 Dashboard ist betroffen", rmVDashX: "An der Stelle der Karte erscheint danach eine Fehlermeldung.",
  rmVLink: "{n} Einträge hängen vermutlich daran", rmVLink1: "1 Eintrag hängt vermutlich daran", rmVLinkX: "Ohne die App funktioniert die Verbindung wahrscheinlich nicht mehr.",
  rmVNone: "Keine betroffene Stelle gefunden", rmVNoneX: "Das ist keine Garantie. Sieh dir vorher an, was verschwindet.", rmVIdle: "Es ändert sich voraussichtlich nichts", rmVIdleX: "Die Integration ist nicht geladen und hat keinen Eintrag.",
  rmEnt: "{n} Entitäten", rmEnt1: "1 Entität", rmDev: "{n} Geräte", rmDev1: "1 Gerät", rmEntry: "{n} Einträge", rmEntry1: "1 Eintrag",
  rmR_TRIGGERS_ON: "{what} als Auslöser", rmR_USES_AS_CONDITION: "{what} als Bedingung", rmR_TARGETS: "steuert {what}", rmR_REFERENCES: "benutzt {what}", rmR_SHOWS: "zeigt {what}", rmR_INCLUDES: "enthält {what}", rmCalls: "ruft eine Aktion der Integration auf", rmCard: "benutzt eine Karte daraus", rmAssumed: "vermutet aus den Einstellungen",
  rmUsedOf: "{n} davon werden oben verwendet", rmUsedOf1: "1 davon wird oben verwendet", rmFolder: "Ordner {path}", rmFiles: "Dateien der Karte und ihre Dashboard-Ressource", rmApp: "Die App und ihre Einstellungen", rmAppX: "Je nach App auch ihre Daten.",
  rmShared: "Gehören auch zu einer anderen Integration.", rmKeepStats: "Langzeitstatistik von {what}", rmStatsX: "Home Assistant behält die Werte, bis du sie löschst.", rmEntryStay: "Meldet danach wahrscheinlich einen Fehler.",
  rmU_int: "Templates in YAML-Dateien, externe Programme und Node-RED sieht Housekeeper nicht. Auch eine eigene Oberfläche der Integration zählt nicht als Verwendung.", rmU_idle: "Steht die Integration in der YAML-Konfiguration, entferne dort auch ihren Abschnitt.",
  rmU_card: "Dashboards, die ihre Karten erst im Browser erzeugen, sieht Housekeeper nicht. Hast du die Ressource in YAML eingetragen, entferne sie dort selbst.", rmU_app: "Geräte und Programme, die direkt mit der App sprechen, sieht Home Assistant nicht.",
  rmS_places: "Betroffene Stellen ändern", rmS_placesX: "Entitäten kannst du mit dem Assistenten ersetzen.", rmS_entry: "Eintrag in Home Assistant löschen", rmS_entryX: "Damit verschwinden auch die Entitäten.", rmS_yaml: "Abschnitt der Integration aus der YAML-Konfiguration nehmen",
  rmS_hacs: "In HACS entfernen", rmS_folder: "Ordner {path} löschen", rmS_restart: "Home Assistant neu starten", rmS_cards: "Karte in den Dashboards ersetzen oder löschen", rmS_reload: "Seite im Browser neu laden",
  rmS_backup: "Backup mit dieser App anlegen", rmS_backupX: "Nur so lassen sich ihre Daten zurückholen.", rmS_backupGo: "Backups öffnen", rmS_linked: "Verbundene Integration umstellen oder löschen", rmS_app: "App in Home Assistant deinstallieren",
});
Object.assign(TEXT.en, {
  rmTitle: "What happens when you remove it?", rmHit: "No longer works properly", rmGone: "Goes away", rmStay: "Stays behind", rmUnsure: "Cannot be checked", rmSteps: "How to remove it", rmNote: "Housekeeper removes nothing here itself.", rmNoHit: "No affected place found.",
  rmVPlaces: "{n} places are affected", rmVPlaces1: "1 place is affected", rmVPlacesX: "Change them first, or they will point to nothing after the removal.",
  rmVDash: "{n} dashboards are affected", rmVDash1: "1 dashboard is affected", rmVDashX: "An error message will appear in place of the card.",
  rmVLink: "{n} entries probably depend on it", rmVLink1: "1 entry probably depends on it", rmVLinkX: "Without the app the connection will probably stop working.",
  rmVNone: "No affected place found", rmVNoneX: "This is no guarantee. Look at what goes away first.", rmVIdle: "Nothing is expected to change", rmVIdleX: "The integration is not loaded and has no entry.",
  rmEnt: "{n} entities", rmEnt1: "1 entity", rmDev: "{n} devices", rmDev1: "1 device", rmEntry: "{n} entries", rmEntry1: "1 entry",
  rmR_TRIGGERS_ON: "{what} as trigger", rmR_USES_AS_CONDITION: "{what} as condition", rmR_TARGETS: "controls {what}", rmR_REFERENCES: "uses {what}", rmR_SHOWS: "shows {what}", rmR_INCLUDES: "contains {what}", rmCalls: "calls an action of the integration", rmCard: "uses a card from it", rmAssumed: "assumed from the settings",
  rmUsedOf: "{n} of them are used above", rmUsedOf1: "1 of them is used above", rmFolder: "Folder {path}", rmFiles: "Files of the card and its dashboard resource", rmApp: "The app and its settings", rmAppX: "Depending on the app, its data too.",
  rmShared: "Also belong to another integration.", rmKeepStats: "Long-term statistics of {what}", rmStatsX: "Home Assistant keeps the values until you delete them.", rmEntryStay: "Will probably report an error.",
  rmU_int: "Housekeeper does not see templates in YAML files, external programs and Node-RED. An interface of the integration itself does not count as usage either.", rmU_idle: "If the integration is in the YAML configuration, remove its section there too.",
  rmU_card: "Housekeeper does not see dashboards that create their cards in the browser. If you added the resource in YAML, remove it there yourself.", rmU_app: "Home Assistant does not see devices and programs that talk to the app directly.",
  rmS_places: "Change the affected places", rmS_placesX: "You can replace entities with the assistant.", rmS_entry: "Delete the entry in Home Assistant", rmS_entryX: "Its entities go with it.", rmS_yaml: "Take the section of the integration out of the YAML configuration",
  rmS_hacs: "Remove it in HACS", rmS_folder: "Delete the folder {path}", rmS_restart: "Restart Home Assistant", rmS_cards: "Replace or delete the card on the dashboards", rmS_reload: "Reload the page in the browser",
  rmS_backup: "Create a backup with this app", rmS_backupX: "Only then can its data be brought back.", rmS_backupGo: "Open backups", rmS_linked: "Change or delete the connected integration", rmS_app: "Uninstall the app in Home Assistant",
});

const RM_SHOWN = 20;

class RemovalMixin {
  // "1 entity", "3 entities"
  rmCount(key, n) { return n === 1 ? this.t(`${key}1`) : this.t(key, { n: this.formatNumber(n) }); }

  // How one object uses the integration, in words: each target counts once, under the most telling kind of reference.
  rmReason(use) {
    const seen = new Set(), parts = [];
    for (const relation of USAGE_RELATIONS.filter(r => r !== "REFERENCES").concat("REFERENCES")) {
      const left = [...(use.targets[relation] || [])].filter(k => !seen.has(k));
      left.forEach(k => seen.add(k));
      const what = [["entity:", "rmEnt"], ["device:", "rmDev"], ["config_entry:", "rmEntry"]].map(([type, key]) => [key, left.filter(k => k.startsWith(type)).length]).filter(([, n]) => n).map(([key, n]) => this.rmCount(key, n)).join(", ");
      if (what) parts.push(this.t(`rmR_${relation}`, { what }));
    }
    if (use.calls) parts.push(this.t("rmCalls"));
    return parts.join(", ");
  }

  rmHacsButton(repo) { return repo?.id ? `<button type="button" class="link" data-ha-path="${this.esc(`/hacs/repository/${encodeURIComponent(repo.id)}`)}">${this.t("intHacsOpen")}</button>` : ""; }

  rmHaButton(item) { const path = this.haPath(item); return path ? `<button type="button" class="link" data-ha-path="${this.esc(path)}">${this.t("openInHA")}</button>` : ""; }

  // { tone, head, text, hits: [[object, reason]], gone/stay: [[text, note]], unsure, steps: [[text, note, button]] }, or null when the usage is not known.
  removalOf(item) {
    if (item.object_type === "integration") return item.custom ? this.removalOfIntegration(item) : null;
    if (item.object_type === "repository") return this.removalOfCard(item.repo);
    return item.object_type === "app" ? this.removalOfApp(item) : null;
  }

  removalOfIntegration(item) {
    const entries = this.intEntries(item), idle = this.usageOfDomain(item.domain, entries).key === "idle";
    const path = item.integration_dir || `custom_components/${item.domain}`, restart = [this.t("rmS_restart")];
    const remove = item.hacs?.id ? [this.t("rmS_hacs"), "", this.rmHacsButton(item.hacs)] : [this.t("rmS_folder", { path })];
    const folder = [this.t("rmFolder", { path })];
    if (idle) return { tone: "ok", head: this.t("rmVIdle"), text: this.t("rmVIdleX"), hits: [], gone: [folder], stay: [], unsure: "rmU_idle", steps: [remove, restart] };
    const uses = this.usageUses(item.domain), members = this.intMembers(item), ids = new Set(entries.map(e => e.object_id));
    const entities = members.filter(o => o.object_type === "entity"), devices = members.filter(o => o.object_type === "device");
    const shared = devices.filter(d => d.config_entry_ids.some(id => !ids.has(id))).length;
    const targets = new Set(uses.flatMap(u => Object.values(u.targets).flatMap(s => [...s])));
    const used = entities.filter(o => targets.has(this.objectKey(o))), stats = entities.filter(o => o.has_statistics).length;
    const replace = used.length ? `<button type="button" class="link" data-act-replace-many="${this.esc(used.map(o => o.object_id).join(","))}">${this.t("actReplaceMany")}</button>` : "";
    const row = (key, n, note = "") => (n ? [[this.rmCount(key, n), note]] : []);
    return {
      ...(uses.length ? { tone: "red", head: this.rmCount("rmVPlaces", uses.length), text: this.t("rmVPlacesX") } : { tone: "mute", head: this.t("rmVNone"), text: this.t("rmVNoneX") }),
      hits: uses.map(u => [u.source, this.rmReason(u)]), all: "used",
      gone: [...row("rmEnt", entities.length, used.length ? this.rmCount("rmUsedOf", used.length) : ""), ...row("rmDev", devices.length - shared), ...row("rmEntry", entries.length), folder],
      stay: [...row("rmDev", shared, this.t("rmShared")), ...(stats ? [[this.t("rmKeepStats", { what: this.rmCount("rmEnt", stats) }), this.t("rmStatsX")]] : [])],
      unsure: this.noderedRead() ? "rmU_intNr" : "rmU_int",
      steps: [...(uses.length ? [[this.t("rmS_places"), replace ? this.t("rmS_placesX") : "", replace]] : []), entries.length ? [this.t("rmS_entry"), entities.length ? this.t("rmS_entryX") : "", this.rmHaButton(item)] : [this.t("rmS_yaml")], remove, restart],
    };
  }

  removalOfCard(repo) {
    const u = repo.category === "plugin" ? this.usageOfRepo(repo) : null;
    if (!u || u.key === "na") return null;
    const n = u.sources.length;
    return {
      ...(n ? { tone: "red", head: this.rmCount("rmVDash", n), text: this.t("rmVDashX") } : { tone: "mute", head: this.t("rmVNone"), text: this.t("rmVNoneX") }),
      hits: u.sources.map(o => [o, this.t("rmCard")]), gone: [[this.t("rmFiles")]], stay: [], unsure: "rmU_card",
      steps: [...(n ? [[this.t("rmS_cards")]] : []), [this.t("rmS_hacs"), "", this.rmHacsButton(repo)], [this.t("rmS_reload")]],
    };
  }

  removalOfApp(item) {
    const sources = this.usageOfApp(item).sources, n = sources.length;
    const reason = o => { const places = this.usageSources(o.domain).length; return [this.t("rmAssumed"), places ? this.usageNote({ key: "used", unit: "usagePlaces", sources: { length: places } }) : ""].filter(Boolean).join(" · "); };
    return {
      ...(n ? { tone: "red", head: this.rmCount("rmVLink", n), text: this.t("rmVLinkX") } : { tone: "mute", head: this.t("rmVNone"), text: this.t("rmVNoneX") }),
      hits: sources.map(o => [o, reason(o)]), gone: [[this.t("rmApp"), this.t("rmAppX")]], stay: n ? [[this.rmCount("rmEntry", n), this.t("rmEntryStay")]] : [], unsure: "rmU_app",
      steps: [[this.t("rmS_backup"), this.t("rmS_backupX"), `<button type="button" class="link" data-jump="maintenance" data-jump-tab="backup">${this.t("rmS_backupGo")}</button>`], ...(n ? [[this.t("rmS_linked"), "", n === 1 ? this.rmHaButton(sources[0]) : ""]] : []), [this.t("rmS_app"), "", this.rmHaButton(item)]],
    };
  }

  // The page, or "" when there is nothing to say; then the page of the object itself is shown.
  removalPage(item) {
    if (item.object_type === "repository" && item.repo.category === "plugin") this.sysEnsure("storage");
    const r = this.removalOf(item);
    if (!r) return "";
    const line = ([text, note]) => `<div class="row static"><span class="row-text"><strong>${this.esc(text)}</strong>${note ? `<small>${this.esc(note)}</small>` : ""}</span></div>`;
    const card = (title, body) => `<section class="panel"><div class="panelhead"><h2>${this.t(title)}</h2></div>${body}</section>`;
    const hits = r.hits.slice(0, r.all ? RM_SHOWN : undefined).map(([o, why]) => this.usageRow(o, `${this.t(o.object_type)} · ${why}`)).join("");
    const all = r.all && r.hits.length > RM_SHOWN ? `<div class="pad"><button type="button" class="link" data-detail-tab-go="${r.all}">${this.t("usageAll", { n: this.formatNumber(r.hits.length) })}</button></div>` : "";
    const icon = { red: "mdi:alert-outline", ok: "mdi:check-circle-outline", mute: "mdi:help-circle-outline" }[r.tone];
    const steps = r.steps.map(([text, note, button]) => `<li><strong>${this.esc(text)}</strong>${button ? ` · ${button}` : ""}${note ? `<small>${this.esc(note)}</small>` : ""}</li>`).join("");
    return `<div class="crumbs"><button class="btn" data-goto-tab="overview"><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("backToName", { name: this.esc(item.name) })}</button><span class="trail">${this.t(this.view)} › ${this.esc(item.name)}</span></div>
      <div class="rmpage"><h1>${this.t("rmTitle")}</h1>
      <div class="outcome ${r.tone}"><ha-icon icon="${icon}"></ha-icon><span><strong>${this.esc(r.head)}</strong><small>${this.esc(r.text)}</small></span></div>
      <div class="stack">${card("rmHit", hits ? hits + all : `<div class="pad"><p class="factnote">${this.t("rmNoHit")}</p></div>`)}${card("rmGone", r.gone.map(line).join(""))}${r.stay.length ? card("rmStay", r.stay.map(line).join("")) : ""}${card("rmUnsure", `<div class="pad"><p class="factnote">${this.esc(this.t(r.unsure))}</p></div>`)}${card("rmSteps", `<ol class="rmsteps">${steps}</ol><p class="factnote">${this.t("rmNote")}</p>`)}</div></div>`;
  }
}
