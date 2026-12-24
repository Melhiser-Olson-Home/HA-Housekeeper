// "Usage" of custom integrations, HACS repositories and apps: who uses them, as far as Home Assistant shows it. A display
// only: no finding, no count, no suggestion to remove anything. "None found" never means "not needed", and the page of each
// object says why. Everything comes from the scan (edges, calls of actions, card types) and the storage report (card files).
Object.assign(TEXT.de, {
  usageCol: "Verwendung", usage_used: "Verwendet", usage_idle: "Nicht eingerichtet", usage_none: "Keine Verwendung gefunden", usage_na: "Nicht prüfbar", usage_link: "Verbunden", usage_nolink: "Keine Verbindung gefunden",
  usagePlaces: "an {n} Stellen", usagePlaces1: "an 1 Stelle", usageDash: "auf {n} Dashboards", usageDash1: "auf 1 Dashboard", usageWith: "mit {names}", usageAll: "Alle {n} ansehen",
  usageX_idle: "Die Integration ist installiert, aber nicht geladen, und es gibt keinen Eintrag. Entweder wurde sie nie eingerichtet, oder nach der Installation fehlt noch ein Neustart. Steht sie in der YAML-Konfiguration, konnte sie nicht starten.",
  usageX_none: "Keine Automation, kein Skript, keine Szene und kein Dashboard nutzt eine Entität, ein Gerät oder eine Aktion dieser Integration. Sie kann trotzdem nützlich sein, zum Beispiel über Benachrichtigungen oder eine eigene Oberfläche.",
  usageX_card: "Kein Dashboard nutzt eine Karte aus diesem Repository. Erweiterungen, die andere Karten oder die Oberfläche verändern, erkennt Housekeeper nicht immer.",
  usageX_naCard: "Housekeeper kann nicht erkennen, welche Karten dieses Repository mitbringt.", usageX_naTheme: "Das gewählte Theme kann pro Gerät im Browser gespeichert sein. Das sieht Housekeeper nicht.", usageX_na: "Für diese Art kann Housekeeper die Verwendung nicht feststellen.",
  usageX_link: "Vermutet aus den Einstellungen der Integration.", usageX_nolink: "Keine Integration verweist auf diese App. Viele Apps werden direkt genutzt, zum Beispiel Dateifreigaben oder Editoren. Das sieht Home Assistant nicht.",
  compSumIdle: "nicht eingerichtet", not_loaded: "Nicht geladen",
});
Object.assign(TEXT.en, {
  usageCol: "Usage", usage_used: "Used", usage_idle: "Not set up", usage_none: "No usage found", usage_na: "Cannot be checked", usage_link: "Connected", usage_nolink: "No connection found",
  usagePlaces: "in {n} places", usagePlaces1: "in 1 place", usageDash: "on {n} dashboards", usageDash1: "on 1 dashboard", usageWith: "with {names}", usageAll: "Show all {n}",
  usageX_idle: "The integration is installed but not loaded, and it has no entry. Either it was never set up, or a restart is still missing after the installation. If it is in the YAML configuration, it could not start.",
  usageX_none: "No automation, script, scene or dashboard uses an entity, a device or an action of this integration. It can still be useful, for example through notifications or an interface of its own.",
  usageX_card: "No dashboard uses a card from this repository. Housekeeper does not always recognise extensions that change other cards or the interface.",
  usageX_naCard: "Housekeeper cannot tell which cards this repository brings.", usageX_naTheme: "The chosen theme can be stored per device in the browser. Housekeeper does not see that.", usageX_na: "Housekeeper cannot determine the usage of this kind.",
  usageX_link: "Assumed from the settings of the integration.", usageX_nolink: "No integration refers to this app. Many apps are used directly, for example file shares or editors. Home Assistant does not see that.",
  compSumIdle: "not set up", not_loaded: "Not loaded",
});

const USAGE_TONE = { used: "ok", link: "ok", idle: "warn", none: "mute", nolink: "mute", na: "mute" };
const USAGE_ORDER = ["idle", "none", "nolink", "na", "link", "used"];
const USAGE_SHOWN = 5; // places on the overview of a page; the tab "Usage" lists all

class UsageMixin {
  // domain -> the objects outside it that use one of its entities, devices or entries, or call one of its actions,
  // each with how: the targets per kind of reference, and whether it calls an action.
  usageIndex() {
    return this.memo("usageIndex", [], () => {
      const found = new Map(), entryDomain = new Map();
      const objects = this.data?.objects || [];
      for (const o of objects) if (o.object_type === "config_entry") entryDomain.set(o.object_id, o.domain);
      const domainsOf = o => {
        if (!o) return [];
        if (o.object_type === "config_entry") return [o.domain];
        if (o.object_type === "device") return (o.config_entry_ids || []).map(id => entryDomain.get(id)).filter(Boolean);
        return o.object_type === "entity" ? [entryDomain.get(o.config_entry_id) || o.platform].filter(Boolean) : [];
      };
      const add = (domain, key, relation, target) => {
        const source = this.findObject(key);
        if (!source || domainsOf(source).includes(domain)) return; // a group of the integration itself is no use from outside
        if (!found.has(domain)) found.set(domain, new Map());
        const use = found.get(domain).get(key) || { source, targets: {}, calls: false };
        found.get(domain).set(key, use);
        if (relation) (use.targets[relation] ||= new Set()).add(target); else use.calls = true;
      };
      for (const o of objects) {
        const domains = domainsOf(o);
        if (!domains.length) continue;
        for (const edge of this.edgesTo(this.objectKey(o))) if (USAGE_RELATIONS.includes(edge.relation)) domains.forEach(d => add(d, edge.source, edge.relation, this.objectKey(o)));
      }
      for (const [action, keys] of Object.entries(this.data?.action_calls || {})) for (const key of keys) add(action.split(".")[0], key);
      return found;
    });
  }

  usageUses(domain) { return [...(this.usageIndex().get(domain)?.values() || [])]; }

  usageSources(domain) { return this.usageUses(domain).map(u => u.source); }

  // The custom integrations Home Assistant found in the folder, by domain; null when that is unknown.
  customInstalled() {
    const list = this.data?.meta?.custom_installed;
    return Array.isArray(list) && list.length ? this.memo("customInstalled", [list], () => new Map(list.map(c => [c.domain, c]))) : null;
  }

  // { key, sources, why, unit }: what is known about the use of an integration.
  usageOfDomain(domain, entries) {
    const installed = this.customInstalled();
    if (installed && !installed.get(domain)?.loaded && !entries.some(e => e.status !== "ignored")) return { key: "idle", sources: [], why: "idle" };
    const sources = this.usageSources(domain);
    return sources.length ? { key: "used", sources, unit: "usagePlaces" } : { key: "none", sources, why: "none" };
  }

  // The same for a repository; null while the storage report that names the card files is still being read.
  usageOfRepo(r) {
    const na = why => ({ key: "na", sources: [], why });
    // For an archived repository the list of HACS says itself who uses it, so that it agrees with the rule.
    const known = r.archived ? (r.used_by || []).map(k => this.findObject(k)).filter(Boolean) : [];
    if (known.length) return { key: "used", sources: known, unit: r.category === "integration" ? "usagePlaces" : "usageDash" };
    if (r.category === "integration") {
      if (!r.domain || !this.customInstalled()) return na("na");
      return this.usageOfDomain(r.domain, this.findObject(`integration:${r.domain}`)?.entries || []);
    }
    if (r.category !== "plugin") return na(r.category === "theme" ? "naTheme" : "na");
    const st = this.sysState("storage");
    if (!st.data) return st.error ? na("naCard") : null;
    const folder = `/${String(r.full_name).split("/").pop().toLowerCase()}/`;
    const own = (st.data.cards || []).filter(c => ["/hacsfiles", "/local/community"].some(base => String(c.url).toLowerCase().startsWith(base + folder)));
    const names = new Set(own.flatMap(c => c.elements || []));
    const dashboards = (this.data?.objects || []).filter(o => o.object_type === "dashboard" && o.health);
    // The scan reads a script more closely than the list of its elements, so what it found counts as well.
    const seen = new Set(own.flatMap(c => c.used_by || []));
    const sources = dashboards.filter(d => seen.has(this.objectKey(d)) || (d.health.custom_types || []).some(x => names.has(x)));
    if (!sources.length && (!names.size || !dashboards.length || own.some(c => c.status === "unknown"))) return na("naCard");
    return sources.length ? { key: "used", sources, unit: "usageDash" } : { key: "none", sources, why: "card" };
  }

  // An app: only whether an integration seems to hang on it. Home Assistant sees nothing of its direct use.
  usageOfApp(a) {
    const sources = this.edgesTo(this.objectKey(a)).filter(e => e.relation === "CONNECTED").map(e => this.findObject(e.source)).filter(Boolean);
    return sources.length ? { key: "link", sources, why: "link" } : { key: "nolink", sources, why: "nolink" };
  }

  usageNote(u) {
    const n = u.sources.length;
    if (u.key === "link") return this.t("usageWith", { names: [...new Set(u.sources.map(s => s.name || s.object_id))].join(", ") });
    return u.key === "used" ? (n === 1 ? this.t(`${u.unit}1`) : this.t(u.unit, { n: this.formatNumber(n) })) : "";
  }

  usagePill(u) { return `<span class="pill ${USAGE_TONE[u.key]}">${this.t(`usage_${u.key}`)}</span>`; }

  // Column, sort and filter of a list; `of` gives the usage of a row, or null while it is not known yet.
  usageParts(items, of) {
    const key = item => of(item)?.key || "", present = new Set(items.map(key));
    return {
      column: { key: "usage", label: "usageCol", cell: item => { const u = of(item), note = u && this.usageNote(u); return u ? `${this.usagePill(u)}${note ? `<small class="placeline">${this.esc(note)}</small>` : ""}` : "–"; } },
      sort: { key: "usage", label: "usageCol", dir: "asc", get: item => USAGE_ORDER.indexOf(key(item)) * 1e6 + (of(item)?.sources.length || 0) },
      filter: { name: "usage", label: "usageCol", all: this.t("usageCol"), options: USAGE_ORDER.filter(k => present.has(k)).map(k => [k, this.t(`usage_${k}`)]) },
      fn: (item, v) => key(item) === v,
      text: item => { const u = of(item); return u ? [this.t(`usage_${u.key}`), this.usageNote(u)].filter(Boolean).join(", ") : ""; },
    };
  }

  usageRow(o, note) { return `<div class="row usagerow" data-object="${this.esc(this.objectKey(o))}" tabindex="0" role="button">${this.tile(o.object_type)}<span class="row-text"><strong>${this.esc(o.name || o.object_id)}</strong><small>${this.esc(note)}</small></span></div>`; }

  // The card on top of a page: the places, or why there are none. `tab` names the tab that lists all of them.
  usageCard(u, tab = "") {
    if (!u) return `<section class="panel"><div class="panelhead"><h2>${this.t("usageCol")}</h2></div><div class="pad">–</div></section>`;
    const n = u.sources.length, shown = tab ? u.sources.slice(0, USAGE_SHOWN) : u.sources;
    const rows = shown.map(o => this.usageRow(o, this.t(o.object_type))).join("");
    const all = tab && n > shown.length ? `<div class="pad"><button type="button" class="link" data-detail-tab-go="${tab}">${this.t("usageAll", { n: this.formatNumber(n) })}</button></div>` : "";
    const why = u.why ? `<div class="pad"><p class="factnote">${this.esc(this.t(`usageX_${u.why}`))}</p></div>` : "";
    const note = u.key === "used" ? `<p>${this.esc(this.usageNote(u))}</p>` : "";
    return `<section class="panel"><div class="panelhead"><div><h2>${this.t("usageCol")}</h2>${note}</div>${this.usagePill(u)}</div>${why}${rows}${all}${u.key === "na" ? "" : `<div class="pad"><button type="button" class="link" data-removal>${this.t("rmTitle")}</button></div>`}</section>`;
  }

  // The page of a repository without a page of its own (card, theme, ...): an object made from the list of HACS.
  repositoryObject(id) {
    const r = (this.sysState("hacs").data?.repositories || []).find(x => x.id === id);
    return r ? { object_type: "repository", object_id: r.id, name: r.name, repo: r } : undefined;
  }

  repositoryDetail(item) {
    if (this.detailTab === "removal") { const page = this.removalPage(item); if (page) return page; }
    const r = item.repo, back = this.trail.length ? this.trail[this.trail.length - 1].name : this.t(this.view);
    if (r.category === "plugin") this.sysEnsure("storage");
    return `<div class="crumbs"><button class="btn" data-action="back"><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("backToName", { name: this.esc(back) })}</button><span class="trail">${this.t(this.view)} › ${this.t("hacsColRepo")}</span></div>
      <div class="panel detailhead">${this.tile("repository")}<div><div class="headpills"><span class="pill mute">${this.esc(this.hacsKind(r))}</span></div><h1>${this.esc(r.name)}</h1><span class="id">${this.esc(r.full_name)}</span></div></div>
      <div class="stack">${this.archCard(r)}${this.usageCard(this.usageOfRepo(r))}${this.intHacsCard(r)}</div>`;
  }
}
