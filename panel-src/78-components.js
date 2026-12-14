// "Apps & integrations": the installed apps and the integrations by domain in one place. It only gathers what the scan, the
// reliability numbers and the storage page already know and links to the detail pages; it keeps no numbers of its own.
Object.assign(TEXT.de, {
  components: "Apps & Integrationen", componentsSubtitle: "Was installiert ist und ob es läuft: Apps und Integrationen nach Domain, mit Version, Status und Umfang. Liest nur, die Zahlen kommen aus dem Scan.",
  compTabApps: "Apps", compTabAppsHint: "Status, CPU, RAM, Daten", compTabCore: "Core-Integrationen", compTabCoreHint: "von Home Assistant, nach Domain", compTabCustom: "Custom-Integrationen", compTabCustomHint: "Version, Updates, Ordnergröße",
  whyTitle: "Was ist los?", whyRetry: "Verbindung fehlgeschlagen, neuer Versuch läuft", whyApp: "App „{name}“ ist gestoppt", whyAppNote: "Diese Integration hängt vermutlich an der App. Starte die App, dann verbindet sich die Integration wieder.", whyOpenApp: "App ansehen", whyOpenEntry: "Eintrag ansehen", whySome: "{n} von {total} Einträgen: {text}", compSumSize: "{size} belegt",
  compEntries: "{n} Einträge", compNoApps: "Keine Apps (kein Supervisor oder keine installiert).", compNoIntegrations: "Keine Integrationen gefunden.",
  compSumApps: "Apps", compSumRunning: "laufen", compSumCore: "Core-Integrationen", compSumCustomInt: "Custom-Integrationen", compSumProblem: "mit Problem", compSumUpdates: "Updates über HACS", compSumAppUpdates: "Updates", compSumAppUpdates1: "1 Update", appFolders: "Belegung nach Ordnern", appFoldersHint: "Daten und Konfiguration dieser App, größte zuerst", appColFolder: "Ordner", appColArea: "Bereich", appColShare: "Anteil", appFolderFiles: "Dateien direkt im Ordner", appFolderMore: "{count} weitere Ordner", appFolderMore1: "1 weiterer Ordner", appFolderOpen: "{name} aufklappen", appFolderClose: "{name} zuklappen", compSumUpdates1: "1 Update über HACS", compColLatest: "Neueste Version", compFilterHacs: "HACS", compFilterUpdate: "Update verfügbar", compFilterViaHacs: "Über HACS",
  compColVersion: "Version", compColEntries: "Einträge", compColDevices: "Geräte", compColAvail: "Verfügbarkeit", compColOrigin: "Herkunft", compUpdate: "Update", compUpdateHint: "Neuere Version: {v}",
  compOpenEntries: "Einträge anzeigen", compCloseEntries: "Einträge ausblenden", compFilterState: "Zustand",
  compAvailHint: "Schlechtester Wert der Einträge; erscheint, sobald die Zuverlässigkeit berechnet ist.", compSizeHint: "Ordnergröße; erscheint, sobald „Speicher & System“ geladen ist.",
  compTabHacs: "HACS", compTabHacsHint: "alle installierten Repositories", compSumHacsRemoved: "aus HACS entfernt", compSumHacsUpdates: "Updates", compSumHacsUpdates1: "1 Update",
  hacsColRepo: "Repository", hacsColKind: "Art", hacsColInstalled: "Installiert", hacsColLatest: "Neueste", hacsColState: "Zustand",
  hacsKind_integration: "Integration", hacsKind_plugin: "Karte", hacsKind_theme: "Theme", hacsKind_python_script: "Python-Skript", hacsKind_appdaemon: "AppDaemon", hacsKind_template: "Vorlage", hacsFilterKind: "Art", hacsFilterState: "Zustand",
  hacsStateRemoved: "Aus HACS entfernt", hacsStateRemovedIgnored: "Aus HACS entfernt (ignoriert)", hacsStateArchived: "Archiviert", hacsStateUpdate: "Update", hacsStateCurrent: "Aktuell",
  hacsTodoOne: "{name} wurde von HACS entfernt", hacsTodoMany: "{n} Repositories wurden von HACS entfernt", hacsTodoPill: "Prüfen",
  hacsTodoHint: "Sie laufen weiter, bekommen aber keine Updates mehr.", hacsWhatTitle: "Aus HACS entfernt: was tun?",
  hacsStep1: "Den Grund in HACS ansehen (⋮-Menü der Zeile).", hacsStep2: "Prüfen, was daran hängt: bei einer Integration die Entitäten und Automationen, bei einer Karte die Dashboards.",
  hacsStep3: "Je nach Grund zu einem Nachfolger wechseln, weiter nutzen oder in HACS entfernen. Housekeeper ändert in HACS nichts.", hacsStep4: "Wer es bewusst weiter nutzt, ignoriert die Reparatur in Home Assistant. Sie steht dann hier als „ignoriert“.",
  hacsOpenRepairs: "Reparaturen in Home Assistant", hacsRemovedNote: "HACS hat dieses Repository aus seiner Liste genommen: {reason}. Es läuft weiter, bekommt aber keine Updates mehr. Was zu tun ist, steht unter Apps & Integrationen → HACS.",
  hacsNone: "Keine installierten Repositories gefunden.", hacsLoading: "Die Repositories werden gelesen …", hacsOpenInHacs: "In HACS öffnen", hacsOpenDetails: "Details öffnen",
});
Object.assign(TEXT.en, {
  components: "Apps & integrations", componentsSubtitle: "What is installed and whether it runs: apps and integrations by domain, with version, status and scope. Read-only; the numbers come from the scan.",
  compTabApps: "Apps", compTabAppsHint: "state, CPU, RAM, data", compTabCore: "Core integrations", compTabCoreHint: "from Home Assistant, by domain", compTabCustom: "Custom integrations", compTabCustomHint: "version, updates, folder size",
  whyTitle: "What is wrong?", whyRetry: "Connection failed, trying again", whyApp: "App “{name}” is stopped", whyAppNote: "This integration probably depends on the app. Start the app and the integration connects again.", whyOpenApp: "View app", whyOpenEntry: "View entry", whySome: "{n} of {total} entries: {text}", compSumSize: "{size} used",
  compEntries: "{n} entries", compNoApps: "No apps (no Supervisor, or none installed).", compNoIntegrations: "No integrations found.",
  compSumApps: "Apps", compSumRunning: "running", compSumCore: "Core integrations", compSumCustomInt: "Custom integrations", compSumProblem: "with a problem", compSumUpdates: "Updates via HACS", compSumAppUpdates: "updates", compSumAppUpdates1: "1 update", appFolders: "Usage by folder", appFoldersHint: "data and configuration of this app, largest first", appColFolder: "Folder", appColArea: "Area", appColShare: "Share", appFolderFiles: "Files directly in the folder", appFolderMore: "{count} more folders", appFolderMore1: "1 more folder", appFolderOpen: "Expand {name}", appFolderClose: "Collapse {name}", compSumUpdates1: "1 update via HACS", compColLatest: "Latest version", compFilterHacs: "HACS", compFilterUpdate: "Update available", compFilterViaHacs: "Via HACS",
  compColVersion: "Version", compColEntries: "Entries", compColDevices: "Devices", compColAvail: "Availability", compColOrigin: "Origin", compUpdate: "Update", compUpdateHint: "Newer version: {v}",
  compOpenEntries: "Show entries", compCloseEntries: "Hide entries", compFilterState: "State",
  compAvailHint: "Worst value of the entries; appears once reliability is calculated.", compSizeHint: "Folder size; appears once Storage & system is loaded.",
  compTabHacs: "HACS", compTabHacsHint: "every installed repository", compSumHacsRemoved: "removed from HACS", compSumHacsUpdates: "updates", compSumHacsUpdates1: "1 update",
  hacsColRepo: "Repository", hacsColKind: "Kind", hacsColInstalled: "Installed", hacsColLatest: "Latest", hacsColState: "State",
  hacsKind_integration: "Integration", hacsKind_plugin: "Card", hacsKind_theme: "Theme", hacsKind_python_script: "Python script", hacsKind_appdaemon: "AppDaemon", hacsKind_template: "Template", hacsFilterKind: "Kind", hacsFilterState: "State",
  hacsStateRemoved: "Removed from HACS", hacsStateRemovedIgnored: "Removed from HACS (ignored)", hacsStateArchived: "Archived", hacsStateUpdate: "Update", hacsStateCurrent: "Up to date",
  hacsTodoOne: "{name} was removed from HACS", hacsTodoMany: "{n} repositories were removed from HACS", hacsTodoPill: "Review",
  hacsTodoHint: "They keep running but get no more updates.", hacsWhatTitle: "Removed from HACS: what to do?",
  hacsStep1: "Look up the reason in HACS (⋮ menu of the row).", hacsStep2: "Check what depends on it: for an integration the entities and automations, for a card the dashboards.",
  hacsStep3: "Depending on the reason, switch to a successor, keep using it or remove it in HACS. Housekeeper changes nothing in HACS.", hacsStep4: "If you keep using it on purpose, ignore the repair in Home Assistant. It then shows here as “ignored”.",
  hacsOpenRepairs: "Repairs in Home Assistant", hacsRemovedNote: "HACS took this repository out of its list: {reason}. It keeps running but gets no more updates. What to do is under Apps & integrations → HACS.",
  hacsNone: "No installed repositories found.", hacsLoading: "Reading the repositories …", hacsOpenInHacs: "Open in HACS", hacsOpenDetails: "Open details",
});

const COMP_RANK = { problem: 3, disabled: 2, active: 1, ignored: 0 };

class ComponentsMixin {
  // The config entries grouped by domain, with the sums the list shows.
  compIntegrations() {
    return this.memo("compInt", [this.data, this.reliability?.entries, this.sysState("storage").data, this.lang], () => {
      const sizes = new Map((this.sysState("storage").data?.custom_integrations || []).map(x => [x.domain, x.bytes]));
      const groups = new Map();
      for (const o of this.data?.objects || []) {
        if (o.object_type !== "config_entry") continue;
        const g = groups.get(o.domain) || { domain: o.domain, name: o.integration_name || o.domain, custom: false, version: null, entries: [], entities: 0, devices: 0, status: "ignored", avail: null, hacs: null, bytes: sizes.get(o.domain) ?? null };
        g.entries.push(o);
        g.custom ||= Boolean(o.custom);
        g.version ||= o.integration_version || null;
        g.hacs ||= o.hacs || null;
        g.entities += o.entity_count || 0;
        g.devices += o.device_count || 0;
        if ((COMP_RANK[o.status] ?? 1) > (COMP_RANK[g.status] ?? 1)) g.status = o.status;
        const row = this.reliability?.available ? this.reliabilityRow(o) : null;
        if (row && row.availability !== null && row.availability !== undefined) g.avail = g.avail === null ? row.availability : Math.min(g.avail, row.availability);
        groups.set(o.domain, g);
      }
      // Installed without an entry: never set up, or set up in YAML.
      for (const { domain } of this.data?.meta?.custom_installed || []) {
        if (groups.has(domain)) continue;
        const o = this.findObject(`integration:${domain}`);
        if (o) groups.set(domain, { domain, name: o.name, custom: true, version: o.integration_version, entries: [], entities: o.entity_count, devices: 0, status: o.status, avail: null, hacs: o.hacs || null, bytes: sizes.get(domain) ?? null });
      }
      return [...groups.values()];
    });
  }

  // Why an entry is marked as a problem: a new login, a stopped app it seems to hang on, or the state of its setup.
  problemWhy(entry) {
    if (entry?.object_type !== "config_entry" || entry.status !== "problem") return null;
    if (entry.reauth) return { text: this.t("config_entry.reauth"), app: null };
    const app = this.edgesFrom(this.objectKey(entry)).filter(e => e.relation === "CONNECTED").map(e => this.findObject(e.target)).find(a => a?.object_type === "app" && a.status === "stopped");
    if (app) return { text: this.t("whyApp", { name: app.name || app.object_id }), app };
    return { text: this.t(entry.state === "setup_retry" ? "whyRetry" : `cs_${entry.state || "not_loaded"}`), app: null };
  }

  // The same in one line below the pill; of several entries the first one counts, with how many are affected.
  whyLine(entries) {
    const bad = entries.filter(e => e.status === "problem"), why = this.problemWhy(bad[0]);
    if (!why) return "";
    const text = entries.length > 1 ? this.t("whySome", { n: bad.length, total: entries.length, text: why.text }) : why.text;
    return `<small class="placeline whyline"${bad[0].error ? ` title="${this.esc(bad[0].error)}"` : ""}>${this.esc(text)}${why.app ? ` <button type="button" class="linkbtn" data-object="${this.esc(this.objectKey(why.app))}">${this.t("whyOpenApp")}</button>` : ""}</small>`;
  }

  // The card on top of the page of an integration: reason, message of Home Assistant and where to go.
  whyCard(entries) {
    const bad = entries.filter(e => e.status === "problem");
    if (!bad.length) return "";
    const rows = bad.map(e => {
      const why = this.problemWhy(e), go = why.app || e;
      return `<div class="whyrow"><div><strong>${entries.length > 1 ? `${this.esc(e.name || e.object_id)}: ` : ""}${this.esc(why.text)}</strong>${why.app ? `<p>${this.t("whyAppNote")}</p>` : ""}${e.error ? `<small>${this.t("entryError")}: ${this.esc(e.error)}</small>` : ""}</div><button type="button" class="btn" data-object="${this.esc(this.objectKey(go))}">${this.t(why.app ? "whyOpenApp" : "whyOpenEntry")}</button></div>`;
    }).join("");
    return `<section class="panel"><div class="panelhead"><h2>${this.t("whyTitle")}</h2></div>${rows}</section>`;
  }

  compRowAttrs(g) {
    return `data-object="${this.esc(`integration:${g.domain}`)}" tabindex="0" role="button" aria-label="${this.esc(g.name)}"`;
  }

  compNameCell(g) {
    const sub = [g.domain, g.entries.length > 1 ? this.t("compEntries", { n: g.entries.length }) : ""].filter(Boolean).join(" · ");
    const open = (this.compOpen || []).includes(g.domain);
    const lead = g.entries.length > 1 ? this.expandBtn("data-comp-open", g.domain, open, this.t(open ? "compCloseEntries" : "compOpenEntries")) : `<span class="tile compgap" aria-hidden="true"></span>`;
    return `<div class="compname">${lead}${this.nameCell(g.name, sub)}</div>`;
  }

  // The entries of an opened integration: one line each, a click opens the entry.
  compEntryRows(g, span) {
    if (!(this.compOpen || []).includes(g.domain)) return "";
    return g.entries.map(o => `<tr data-object="${this.esc(this.objectKey(o))}" tabindex="0" role="button" class="compentry"><td colspan="${span}">${this.nameCell(o.name || g.name, o.title && o.title !== o.name ? o.title : "")}<span class="compentrymeta">${this.pill(o.status)}${this.problemWhy(o) ? ` ${this.esc(this.problemWhy(o).text)}` : ""} · ${this.esc(this.formatNumber(o.entity_count || 0))} ${this.t("entities")} · ${this.esc(this.formatNumber(o.device_count || 0))} ${this.t("compColDevices")}</span></td></tr>`).join("");
  }

  compIntegrationsList(items, name) {
    const hasSize = items.some(g => g.bytes !== null);
    const hasAvail = items.some(g => g.avail !== null);
    const max = Math.max(0, ...items.map(g => g.bytes || 0));
    const use = name === "custom" ? this.usageParts(items, g => this.usageOfDomain(g.domain, g.entries)) : null;
    const origin = g => this.t(g.custom ? "originKindCustom" : "originKindCore");
    const columns = [
      { key: "name", label: "sysColIntegration", cell: g => this.compNameCell(g) },
      { key: "version", label: "compColVersion", cell: g => `${this.esc(g.version || "–")}${g.hacs?.pending_update ? ` <span class="pill warn" title="${this.esc(this.t("compUpdateHint", { v: g.hacs.available_version || "" }))}">${this.t("compUpdate")}</span>` : ""}${g.hacs ? `<small class="placeline">${this.t("compFilterViaHacs")}</small>` : ""}` },
      { key: "state", label: "sysColState", cell: g => `${this.pill(g.status)}${this.whyLine(g.entries)}` },
      ...(use ? [use.column] : []),
      { key: "entities", label: "entities", dir: "desc", cell: g => this.esc(this.formatNumber(g.entities)) },
      { key: "devices", label: "compColDevices", dir: "desc", cell: g => this.esc(this.formatNumber(g.devices)) },
      ...(hasAvail ? [{ key: "avail", label: "compColAvail", dir: "asc", cell: g => (g.avail === null ? "–" : `${this.esc(this.formatNumber(Math.round(g.avail * 10) / 10))} %`) }] : []),
      ...(hasSize ? [{ key: "size", label: "sysColSize", dir: "desc", cell: g => (g.bytes === null ? "–" : `${this.esc(this.formatBytes(g.bytes))}${this.sysShare(g.bytes, max)}`) }] : []),
    ];
    return this.sysList(`compint_${name}`, items, {
      sort: "name", dir: "asc",
      sorts: [
        { key: "name", label: "sysColIntegration", dir: "asc", get: g => g.name },
        { key: "entities", label: "entities", dir: "desc", get: g => g.entities },
        { key: "version", label: "compColVersion", dir: "asc", get: g => g.version },
        { key: "state", label: "sysColState", dir: "desc", get: g => COMP_RANK[g.status] ?? 1 },
        ...(use ? [use.sort] : []),
        { key: "devices", label: "compColDevices", dir: "desc", get: g => g.devices },
        ...(hasSize ? [{ key: "size", label: "sysColSize", dir: "desc", get: g => g.bytes }] : []),
        ...(hasAvail ? [{ key: "avail", label: "compColAvail", dir: "asc", get: g => g.avail }] : []),
      ],
      filters: [
        ...(items.some(g => g.hacs) ? [{ name: "hacs", label: "compFilterHacs", all: this.t("compFilterHacs"), options: [["update", this.t("compFilterUpdate")], ["hacs", this.t("compFilterViaHacs")]] }] : []),
        { name: "state", label: "sysColState", all: this.t("ovFilterState"), options: [["problem", this.statusLabel("problem")], ["disabled", this.statusLabel("disabled")], ["active", this.statusLabel("active")]] },
        ...(use ? [use.filter] : []),
      ],
      filterFns: { ...(use ? { usage: use.fn } : {}), state: (g, v) => g.status === v, hacs: (g, v) => (v === "update" ? Boolean(g.hacs?.pending_update) : Boolean(g.hacs)) },
      text: g => `${g.name} ${g.domain}`, tie: g => g.domain, empty: "compNoIntegrations",
      rowAttrs: g => this.compRowAttrs(g), columns, after: g => this.compEntryRows(g, columns.length),
      exportName: "integrations", header: [this.t("sysColIntegration"), "Domain", this.t("compColOrigin"), this.t("compColVersion"), this.t("sysColState"), this.t("compColEntries"), this.t("entities"), this.t("compColDevices"), this.t("intHacsAvailable"), this.t("compUpdate"), ...(use ? [this.t("usageCol")] : [])],
      rows: g => [g.name, g.domain, origin(g), g.version || "", this.statusLabel(g.status), g.entries.length, g.entities, g.devices, g.hacs ? g.hacs.available_version || "" : "", g.hacs ? (g.hacs.pending_update ? "yes" : "no") : "", ...(use ? [use.text(g)] : [])],
    });
  }

  // The state of one HACS repository: what HACS removed comes first, then archived, then an open update.
  hacsState(r) {
    if (r.removed) return { key: r.removed.ignored ? "hacsStateRemovedIgnored" : "hacsStateRemoved", tone: r.removed.ignored ? "mute" : "warn", rank: r.removed.ignored ? 2 : 4 };
    if (r.archived) return { key: "hacsStateArchived", tone: "warn", rank: this.archOpen(r) ? 3.5 : 3 }; // what is still used first
    if (r.pending_update) return { key: "hacsStateUpdate", tone: "warn", rank: 1 };
    return { key: "hacsStateCurrent", tone: "ok", rank: 0 };
  }

  hacsKind(r) {
    const key = `hacsKind_${r.category}`;
    return TEXT[this.lang]?.[key] ? this.t(key) : r.category || "–";
  }

  // What to do about a repository that HACS took out of its list; shown above the list while one is not ignored.
  hacsAdvice(rows) {
    const open = rows.filter(r => r.removed && !r.removed.ignored);
    if (!open.length) return "";
    return `<div class="hacsadvice"><div class="panelhead"><h2>${this.t("hacsWhatTitle")}</h2><div class="actions"><button class="btn" data-ha-path="/config/repairs"><ha-icon icon="mdi:open-in-new"></ha-icon>${this.t("hacsOpenRepairs")}</button></div></div><ol class="factnote">${[1, 2, 3, 4].map(n => `<li>${this.t(`hacsStep${n}`)}</li>`).join("")}</ol></div>`;
  }

  // Every row opens a page in the panel: that of the integration, or a small one of the repository.
  compHacsList(rows) {
    const st = row => this.hacsState(row);
    const page = r => (r.category === "integration" && r.domain && this.findObject(`integration:${r.domain}`) ? `integration:${r.domain}` : `repository:${r.id}`);
    const use = this.usageParts(rows, r => this.usageOfRepo(r));
    const path = r => `data-ha-path="${this.esc(`/hacs/repository/${encodeURIComponent(r.id)}`)}"`;
    const columns = [
      { key: "name", label: "hacsColRepo", cell: r => this.nameCell(r.name, r.full_name) },
      { key: "kind", label: "hacsColKind", cell: r => this.esc(this.hacsKind(r)) },
      { key: "installed", label: "hacsColInstalled", cell: r => this.esc(r.installed_version || "–") },
      { key: "latest", label: "hacsColLatest", cell: r => this.esc(r.available_version || "–") },
      { key: "state", label: "hacsColState", cell: r => `<span class="pill ${st(r).tone}">${this.t(st(r).key)}</span>${r.known ? `<small>${this.t("archKnown")}</small>` : ""}${r.removed?.reason ? `<small>${this.esc(r.removed.reason)}</small>` : ""}` },
      use.column,
      { key: "menu", label: "rowMenu", menu: true, narrow: true, sortable: false, cell: r => this.rowMenuHtml([
        ["mdi:information-outline", "hacsOpenDetails", `data-object="${this.esc(page(r))}"`],
        ["mdi:open-in-new", "hacsOpenInHacs", path(r)],
        ["mdi:github", "intHacsGitHub", `href="${this.esc(`https://github.com/${r.full_name}`)}"`],
        ...(this.archMenu(r) ? [null, this.archMenu(r)] : []),
      ]) },
    ];
    const kinds = [...new Set(rows.map(r => r.category).filter(Boolean))];
    return this.sysList("hacsrepos", rows, {
      sort: "state", dir: "desc",
      sorts: [
        { key: "state", label: "hacsColState", dir: "desc", get: r => st(r).rank },
        { key: "name", label: "hacsColRepo", dir: "asc", get: r => r.name },
        { key: "kind", label: "hacsColKind", dir: "asc", get: r => this.hacsKind(r) },
        use.sort,
      ],
      filters: [
        { name: "kind", label: "hacsColKind", all: this.t("allKinds"), options: kinds.map(k => [k, this.hacsKind({ category: k })]) },
        { name: "state", label: "hacsColState", all: this.t("allStatus"), options: [["removed", this.t("hacsStateRemoved")], ["update", this.t("hacsStateUpdate")], ["archived", this.t("hacsStateArchived")], ["archused", this.t("hacsStateArchUsed")]] },
        use.filter,
      ],
      filterFns: { usage: use.fn, kind: (r, v) => r.category === v, state: (r, v) => (v === "removed" ? Boolean(r.removed) : v === "update" ? Boolean(r.pending_update) : v === "archused" ? this.archUsed(r) : r.archived) },
      text: r => `${r.name} ${r.full_name}`, tie: r => r.id, empty: "hacsNone",
      rowAttrs: r => `data-object="${this.esc(page(r))}" tabindex="0" role="button" aria-label="${this.esc(r.name)}"`,
      columns, exportName: "hacs", header: [this.t("hacsColRepo"), "ID", this.t("hacsColKind"), this.t("hacsColInstalled"), this.t("hacsColLatest"), this.t("hacsColState"), this.t("usageCol")],
      rows: r => [r.full_name, r.id, r.category || "", r.installed_version || "", r.available_version || "", this.t(st(r).key), use.text(r)],
    });
  }

  compAppsList(apps) {
    // CPU, RAM and data come from the system report; it is read when this tab opens (see componentsView).
    const usage = new Map((this.sysState("storage").data?.apps || []).map(a => [a.slug, a]));
    const use = a => usage.get(a.object_id) || null;
    const has = key => [...usage.values()].some(u => u[key] !== null && u[key] !== undefined);
    const hasLoad = has("cpu_percent") || has("memory_usage"), hasSize = has("size_bytes");
    const max = Math.max(0, ...[...usage.values()].map(u => u.size_bytes || 0));
    const running = a => a.state === "started";
    const links = this.usageParts(apps, a => this.usageOfApp(a));
    const columns = [
      { key: "name", label: "sysColApp", cell: a => this.nameCell(a.name, a.object_id) },
      { key: "state", label: "sysColState", cell: a => `<span class="pill ${running(a) ? "ok" : "mute"}">${this.t(running(a) ? "sysAppRunning" : "sysAppStopped")}</span>` },
      links.column,
      { key: "version", label: "compColVersion", cell: a => `${this.esc(a.version || "–")}${a.update_available ? ` <span class="pill warn" title="${this.esc(this.t("compUpdateHint", { v: a.version_latest || "" }))}">${this.t("compUpdate")}</span>` : ""}` },
      { key: "latest", label: "compColLatest", cell: a => this.esc(a.version_latest || "–") },
      ...(hasLoad ? [
        { key: "cpu", label: "sysColCpu", dir: "desc", cell: a => this.esc(use(a) ? this.sysAppCpu(use(a)) : "–") },
        { key: "ram", label: "sysColRam", dir: "desc", cell: a => this.esc(use(a) ? this.sysAppRam(use(a)) : "–") },
      ] : []),
      ...(hasSize ? [{ key: "size", label: "sysColData", dir: "desc", cell: a => (use(a)?.size_bytes == null ? "–" : `${this.esc(this.formatBytes(use(a).size_bytes))}${this.sysShare(use(a).size_bytes, max)}`) }] : []),
    ];
    return this.sysList("compapps", apps, {
      sort: "name", dir: "asc",
      sorts: [
        { key: "name", label: "sysColApp", dir: "asc", get: a => a.name }, { key: "state", label: "sysColState", dir: "desc", get: a => (running(a) ? 1 : 0) }, links.sort, { key: "version", label: "compColVersion", dir: "asc", get: a => a.version }, { key: "latest", label: "compColLatest", dir: "asc", get: a => a.version_latest },
        ...(hasLoad ? [{ key: "ram", label: "sysColRam", dir: "desc", get: a => use(a)?.memory_usage ?? null }, { key: "cpu", label: "sysColCpu", dir: "desc", get: a => use(a)?.cpu_percent ?? null }] : []),
        ...(hasSize ? [{ key: "size", label: "sysColData", dir: "desc", get: a => use(a)?.size_bytes ?? null }] : []),
      ],
      filters: [
        { name: "state", label: "sysColState", all: this.t("ovFilterState"), options: [["on", this.t("sysAppRunning")], ["off", this.t("sysAppStopped")]] },
        links.filter,
        ...(apps.some(a => a.update_available) ? [{ name: "update", label: "compColVersion", all: this.t("compUpdate"), options: [["yes", this.t("compFilterUpdate")]] }] : []),
      ],
      filterFns: { usage: links.fn, state: (a, v) => running(a) === (v === "on"), update: a => Boolean(a.update_available) },
      text: a => `${a.name} ${a.object_id}`, tie: a => a.object_id, empty: "compNoApps",
      rowAttrs: a => `data-object="${this.esc(this.objectKey(a))}" tabindex="0" role="button" aria-label="${this.esc(a.name)}"`, columns,
      exportName: "apps", header: [this.t("sysColApp"), "Slug", this.t("sysColState"), this.t("compColVersion"), this.t("compColLatest"), "CPU %", "RAM bytes", "Data bytes", this.t("usageCol")],
      rows: a => [a.name, a.object_id, a.state || "", a.version || "", a.version_latest || "", use(a)?.cpu_percent ?? "", use(a)?.memory_usage ?? "", use(a)?.size_bytes ?? "", links.text(a)],
    });
  }

  // What Home Assistant still waits for (discoveries, set-up requests): information only, no finding; it is left out when there is none.
  openFlowsFold() {
    const flows = this.sysState("flows").data?.flows || [];
    if (!flows.length) return "";
    const kinds = ["discovered", "reconfigure"].map(kind => [kind, flows.filter(f => f.kind === kind).length]).filter(([, n]) => n);
    const row = f => `<div class="row" data-ha-path="/config/integrations" tabindex="0" role="link" aria-label="${this.esc(this.t("flowsOpenHa"))}"><span class="tile mute"><ha-icon icon="${f.kind === "reconfigure" ? "mdi:cog-outline" : "mdi:radar"}"></ha-icon></span><span class="row-text"><strong>${this.esc(f.name)}</strong><small>${this.esc(f.kind === "reconfigure" ? this.t("flowReconfigure") : this.t("flowDiscovered", { source: f.source }))}</small></span><span class="pill mute">${this.t(f.kind === "reconfigure" ? "flowPillReconfigure" : "flowPillDiscovered")}</span></div>`;
    const sub = kinds.map(([kind, n]) => this.t(`flowsCount_${kind}`, { n: this.formatNumber(n) })).join(" · ");
    return `<div class="panel">${this.fold("open_flows", { tone: "mute", title: this.t("flowsTitle"), sub: `${sub} · ${this.t("flowsNote")}`, pill: this.formatNumber(flows.length) }, flows.map(row).join(""), false)}</div>`;
  }

  componentsView() {
    const apps = (this.data?.objects || []).filter(o => o.object_type === "app");
    const ints = this.compIntegrations();
    const core = ints.filter(g => !g.custom), custom = ints.filter(g => g.custom);
    const storage = this.sysState("storage").data;
    // Disk space only once "Storage & system" is loaded; apps without a figure add nothing.
    const sum = list => (list.some(x => x !== null && x !== undefined) ? list.reduce((t, x) => t + (x || 0), 0) : null);
    const appBytes = storage ? sum(apps.map(a => (storage.apps || []).find(u => u.slug === a.object_id)?.size_bytes)) : null;
    const customBytes = storage ? sum(custom.map(g => g.bytes)) : null;
    const size = b => (b === null ? "" : this.t("compSumSize", { size: this.formatBytes(b) }));
    const n = f => this.formatNumber(f);
    const bad = list => list.filter(g => g.status === "problem").length;
    const fact = (count, label, tone) => (count ? { text: count === 1 && TEXT.en[`${label}1`] ? this.t(`${label}1`) : `${n(count)} ${this.t(label, { count })}`, tone } : null);
    const sizeFact = b => (size(b) ? { text: size(b), tone: "mute" } : null);
    const tabs = [
      { id: "apps", icon: "mdi:apps", label: this.t("compTabApps"), hint: this.t("compTabAppsHint"), count: apps.length,
        facts: [fact(apps.filter(a => a.update_available).length, "compSumAppUpdates", "warn"), fact(apps.filter(a => a.state === "started").length, "compSumRunning", "ok"), sizeFact(appBytes)] },
      { id: "core", icon: "mdi:puzzle-outline", label: this.t("compTabCore"), hint: this.t("compTabCoreHint"), count: core.length,
        facts: [fact(bad(core), "compSumProblem", "red")] },
      { id: "custom", icon: "mdi:puzzle-plus-outline", label: this.t("compTabCustom"), hint: this.t("compTabCustomHint"), count: custom.length,
        facts: [fact(bad(custom), "compSumProblem", "red"), fact(custom.filter(g => this.usageOfDomain(g.domain, g.entries).key === "idle").length, "compSumIdle", "warn"), fact(custom.filter(g => g.hacs?.pending_update).length, "compSumUpdates", "warn"), sizeFact(customBytes)] },
    ];
    const hacsSt = this.data?.meta?.hacs_available ? this.sysEnsure("hacs") : null;
    const repos = hacsSt?.data?.repositories || [];
    if (hacsSt) {
      tabs.push({ id: "hacs", icon: "mdi:store-outline", label: this.t("compTabHacs"), hint: this.t("compTabHacsHint"), count: hacsSt.data ? repos.length : null,
        facts: [fact(repos.filter(r => r.removed && !r.removed.ignored).length, "compSumHacsRemoved", "warn"), fact(repos.filter(r => this.archOpen(r)).length, "compSumArchUsed", "warn"), fact(repos.filter(r => r.pending_update).length, "compSumHacsUpdates", "warn"), fact(repos.filter(r => r.category === "integration" && this.usageOfRepo(r).key === "idle").length, "compSumIdle", "warn")] });
    }
    tabs.forEach((t, i) => { tabs[i] = { ...t, facts: t.facts.filter(Boolean), tone: t.facts.some(f => f?.tone === "red") ? "red" : "mute" }; });
    const open = this.viewTabOf("components", tabs, "core");
    if (apps.length || custom.length || repos.length) this.sysEnsure("storage"); // CPU, RAM and data of the apps, folder sizes of custom integrations, the files of the cards
    this.sysEnsure("flows");
    const hacsBody = !hacsSt?.data ? (hacsSt?.error ? `${this.notice("err", hacsSt.error)}` : this.skeleton("hacsLoading")) : `${this.hacsAdvice(repos)}${this.archHint(repos)}${this.compHacsList(repos)}`;
    const body = open === "apps" ? this.compAppsList(apps) : open === "hacs" ? hacsBody : this.compIntegrationsList(open === "custom" ? custom : core, open);
    const st = this.sysState(open === "hacs" ? "hacs" : "storage");
    const bar = this.pageBar({ at: st.at, loading: st.loading, attr: `data-sys-refresh="${open === "hacs" ? "hacs" : "storage"}"` });
    return `<div class="stack">${bar}${this.openFlowsFold()}${this.navTiles("components", tabs, open, this.t("components"), true)}<div class="panel">${body}</div></div>`;
  }
}
