// Devices and entities that fail again and again: the hint "on purpose?" next to the finding, with a mark prepared for it.
// It only reads what the reliability numbers hold already (see stabilityOf); it never starts the recorder query.
Object.assign(TEXT.de, {
  oftenChip: "Fällt regelmäßig aus", oftenChipAt: "Fällt meist zwischen {from} und {to} Uhr aus",
  oftenTitle: "Absichtlich?", oftenText: "{lines} Wenn das gewollt ist, hält eine Objekt-Notiz es fest, und Housekeeper meldet den Ausfall dann nicht mehr.",
  oftenSet: "Objekt-Notiz mit Zeitfenster setzen", oftenSetPlain: "Objekt-Notiz setzen", oftenSkip: "Nicht mehr fragen",
  oftenDevice: "Mehrere Entitäten dieses Geräts fallen zur selben Zeit aus.", oftenGroup: "{device}: {n} Entitäten", oftenRest: "die übrigen {n} Entitäten bleiben überwacht", oftenRest1: "die übrige Entität bleibt überwacht",
  oftenCardTitle: "Vorschläge für Objekt-Notizen", oftenCardHint: "Fallen regelmäßig aus, haben im Standby keinen Wert oder sind Geräte, die man ausschaltet. Eine Objekt-Notiz blendet ihre Befunde aus.",
  oftenCount: "{n} Vorschläge", oftenFindings1: "1 Befund", oftenFindings: "{n} Befunde", oftenTake: "Notieren", oftenTakeN: "Notieren ({n})", oftenColObject: "Objekt", oftenColPattern: "Muster", oftenColFindings: "Befunde", oftenNone: "Nichts ausgewählt.",
  oftenAllTitle: "Ausgewählte Vorschläge übernehmen?", oftenAllText: "{n} Objekt-Notizen werden gesetzt, mit erkanntem Zeitfenster, wo es eines gibt. Sie blenden {hides} Befunde aus und lassen sich einzeln wieder entfernen.",
  oftenReason: "Vorschlag: fällt regelmäßig aus", oftenReasonOff: "Vorschlag: wird ausgeschaltet", oftenOff: "Wird oft ausgeschaltet", oftenOffAway: "Nur im Router sichtbar", oftenRouter: "Geräte, die nur der Router sieht", oftenRouterCount: "{n} Geräte, gebündelt", oftenSingle: "Einzeln zeigen", oftenBundle: "Router-Geräte bündeln",
});
Object.assign(TEXT.en, {
  oftenChip: "Fails regularly", oftenChipAt: "Usually fails between {from} and {to}",
  oftenTitle: "On purpose?", oftenText: "{lines} If that is intended, an object note records it and Housekeeper stops reporting the outage.",
  oftenSet: "Set an object note with a time window", oftenSetPlain: "Set an object note", oftenSkip: "Do not ask again",
  oftenDevice: "Several entities of this device fail at the same time.", oftenGroup: "{device}: {n} entities", oftenRest: "the other {n} entities stay watched", oftenRest1: "the other entity stays watched",
  oftenCardTitle: "Suggested object notes", oftenCardHint: "They fail regularly, lose their value in standby, or are devices people switch off. An object note hides their findings.",
  oftenCount: "{n} suggestions", oftenFindings1: "1 finding", oftenFindings: "{n} findings", oftenTake: "Note", oftenTakeN: "Note ({n})", oftenColObject: "Object", oftenColPattern: "Pattern", oftenColFindings: "Findings", oftenNone: "Nothing picked.",
  oftenAllTitle: "Note the picked suggestions?", oftenAllText: "{n} object notes are set, with the detected time window where there is one. They hide {hides} findings and can be removed one by one.",
  oftenReason: "Suggested: fails regularly", oftenReasonOff: "Suggested: gets switched off", oftenOff: "Often switched off", oftenOffAway: "Only seen by the router", oftenRouter: "Devices only the router sees", oftenRouterCount: "{n} devices, bundled", oftenSingle: "Show one by one", oftenBundle: "Bundle router devices",
});

const OFTEN_RULES = ["entity.state_unavailable", "entity.state_unknown", "device.down"];
const OFTEN_QUIET_DAYS = 180;
const OFTEN_MARK_DAYS = 90;
const OFTEN_DEVICE_MIN = 3;
const OFTEN_ROUTER_MIN = 3;  // from this many on, devices only a router sees stand in one row
const OFTEN_ROUTER_KEY = "router:";
const OFTEN_ROUTERS = ["fritz", "fritzbox_network"];

class OftenMixin {
  // The "no thanks" answers (key -> time in ms) are kept on the server; the browser's own list of earlier versions is brought over once.
  oftenDismissed() {
    this.ensureOften();
    return { ...(this._oftenServer || {}), ...(this._oftenSkip || {}) };
  }

  ensureOften() {
    if (this._oftenRequested || !this._hass?.callWS || Date.now() < (this._oftenRetryAt || 0)) return;
    this._oftenRequested = true;
    (async () => {
      try {
        const reply = await this._hass.callWS({ type: "ha_housekeeper/often" });
        this._oftenServer = Object.fromEntries(Object.entries(reply?.skipped || {}).map(([k, at]) => [k, Date.parse(at)]));
        let stored = {};
        try { stored = JSON.parse(globalThis.localStorage?.getItem("ha_housekeeper.often") || "{}") || {}; } catch (_) { stored = {}; }
        const old = Object.entries(stored).filter(([k, ms]) => Number.isFinite(ms) && !(k in this._oftenServer));
        if (old.length) {
          const answers = {};
          old.forEach(([k, ms]) => { (answers[new Date(Math.min(ms, Date.now())).toISOString()] ||= []).push(k); });
          for (const [at, keys] of Object.entries(answers)) await this._hass.callWS({ type: "ha_housekeeper/often_skip", skip: true, keys, at });
          old.forEach(([k, ms]) => { this._oftenServer[k] = ms; });
        }
        try { globalThis.localStorage?.removeItem("ha_housekeeper.often"); } catch (_) { /* no storage */ }
        this.render();
      } catch (_) { this._oftenRequested = false; this._oftenRetryAt = Date.now() + 30000; }  // asks again in half a minute, not with every drawing
    })();
  }

  async oftenSend(skip, keys, source) {
    try { await this._hass.callWS({ type: "ha_housekeeper/often_skip", skip, keys, source }); } catch (err) { this.failed?.(err); }
  }

  // { info, days, device, members } for an entity or a device that falls out regularly, else null; a dismissed one stays quiet
  // for a while. For a device, members are the entities that fail together at the same hour.
  oftenOut(type, id) {
    const key = `${type}:${id}`, skipped = this.oftenDismissed()[key];
    if (skipped && Date.now() - skipped < OFTEN_QUIET_DAYS * 86400000) return null;
    const regular = info => info && (info.pattern_hour !== null && info.pattern_hour !== undefined || ["flapping", "unstable"].includes(info.level));
    if (type === "entity") {
      const s = this.stabilityOf({ object_id: id });
      return s?.info && regular(s.info) ? { info: s.info, days: s.r.window_days, device: false } : null;
    }
    if (type !== "device") return null;
    const members = (this.data?.objects || []).filter(o => o.object_type === "entity" && o.device_id === id);
    const byHour = new Map();
    for (const o of members) {
      const s = this.oftenOut("entity", o.object_id), h = s?.info.pattern_hour;
      if (h !== null && h !== undefined) byHour.set(h, [...(byHour.get(h) || []), { ...s, id: o.object_id }]);
    }
    const best = [...byHour.values()].sort((a, b) => b.length - a.length)[0];
    return best && best.length >= OFTEN_DEVICE_MIN ? { info: best[0].info, days: best[0].days, device: true, members: best.map(s => s.id) } : null;
  }

  oftenFor(finding) {
    if (!finding || finding.ignored || !OFTEN_RULES.includes(finding.rule_id)) return null;
    return this.oftenOut(finding.rule_id === "device.down" ? "device" : "entity", finding.object_id);
  }

  oftenWindow(info) {
    if (info.pattern_hour === null || info.pattern_hour === undefined) return null;
    const pad = n => String(n % 24).padStart(2, "0");
    return { from: `${pad(info.pattern_hour)}:00`, to: `${pad(info.pattern_hour + 2)}:00` };
  }

  // A small chip in the row of the finding.
  oftenChip(finding) {
    const often = this.oftenFor(finding);
    if (!often) return "";
    const w = this.oftenWindow(often.info);
    return ` · <span class="nw">${this.esc(w ? this.t("oftenChipAt", w) : this.t("oftenChip"))}</span>`;
  }

  // Devices people switch off (the scan says which) with an open outage and no note: one suggestion per hardware,
  // for all its linked devices that have no note yet.
  oftenSwitchedOff() {
    const out = new Map(), seen = new Set();
    let dismissed;
    const router = d => { const domains = (d.config_entry_ids || []).map(e => this.findObject(`config_entry:${e}`)?.domain); return domains.length > 0 && domains.every(x => OFTEN_ROUTERS.includes(x)); };
    const quiet = id => { const at = (dismissed ||= this.oftenDismissed())[`device:${id}`]; return at && Date.now() - at < OFTEN_QUIET_DAYS * 86400000; };
    for (const f of this.data?.findings || []) {
      if (!f.switch_off || f.ignored || f.watching || !OFTEN_RULES.includes(f.rule_id)) continue;
      const id = f.rule_id === "device.down" ? f.object_id : this.findObject(`entity:${f.object_id}`)?.device_id;
      const device = id && this.findObject(`device:${id}`);
      if (!device || seen.has(id)) continue;
      const group = [device, ...(device.linked || []).map(x => this.findObject(`device:${x}`)).filter(Boolean)];
      group.forEach(d => seen.add(d.object_id));
      const open = group.filter(d => !d.mark);
      if (!open.length || group.some(d => quiet(d.object_id))) continue;
      // The row is named after a device an integration brings, not after what the router saw of it.
      const main = open.find(d => !router(d)) || open.find(d => d.object_id === id) || open[0];
      const members = open.map(d => d.object_id);
      out.set(`device:${main.object_id}`, { key: `device:${main.object_id}`, off: true, members, router: group.every(router), hides: members.reduce((n, x) => n + this.oftenHidden(`device:${x}`), 0) });
    }
    return out;
  }

  // The bundle of router devices stands for its members; every other key for itself.
  oftenExpand(keys) {
    return keys.flatMap(key => (key === OFTEN_ROUTER_KEY ? [...this.oftenSwitchedOff().values()].filter(s => s.router).map(s => s.key) : [key]));
  }

  // The entities a suggestion "group:<device>" stands for: those that fail together and carry no mark yet.
  oftenMembers(key) {
    const id = key.slice("group:".length);
    return (this.oftenOut("device", id)?.members || []).filter(e => !this.findObject(`entity:${e}`)?.mark);
  }

  // The findings a mark "offline on purpose" on the object would hide: of a device also those of its entities.
  oftenHidden(key) {
    if (key.startsWith("group:")) return this.oftenMembers(key).reduce((n, e) => n + this.oftenHidden(`entity:${e}`), 0);
    const [type, ...rest] = key.split(":"), id = rest.join(":");
    const outage = f => !f.ignored && ["unavailable", "unknown", "stale"].includes(f.classification);
    return (this.data?.findings || []).filter(f => type === "device"
      ? (f.rule_id === "device.down" && f.object_id === id && !f.ignored) || (outage(f) && this.findObject(`entity:${f.object_id}`)?.device_id === id)
      : outage(f) && f.object_id === id).length;
  }

  // The suggestions gathered, most findings first: a device only when it is down completely, the entities of a device that
  // fail together as one group (the mark goes on each of them, the others stay watched), else one per entity.
  oftenSuggestions() {
    const out = this.oftenSwitchedOff(), off = new Set([...out.values()].flatMap(s => s.members));
    for (const f of this.data?.findings || []) {
      if (off.has(f.rule_id === "device.down" ? f.object_id : this.findObject(`entity:${f.object_id}`)?.device_id)) continue;
      let often = this.oftenFor(f);
      if (!often) continue;
      let key = f.rule_id === "device.down" ? `device:${f.object_id}` : `entity:${f.object_id}`;
      const device = key.startsWith("entity:") && this.findObject(key)?.device_id;
      const together = device && this.findObject(`device:${device}`) && this.oftenOut("device", device);
      if (together?.members?.includes(f.object_id) && this.oftenMembers(`group:${device}`).length > 1) { key = `group:${device}`; often = together; }
      if (out.has(key) || this.findObject(key)?.mark) continue;
      out.set(key, { key, often, hides: this.oftenHidden(key) });
    }
    return [...out.values()].sort((a, b) => b.hides - a.hides || a.key.localeCompare(b.key));
  }

  // The rows of the card: the router devices in one bundle while there are many and it is closed.
  oftenShown(items) {
    const routers = items.filter(s => s.router);
    if (routers.length < OFTEN_ROUTER_MIN || this.oftenRoutersOpen) return items;
    return [...items.filter(s => !s.router), { key: OFTEN_ROUTER_KEY, router: true, count: routers.length, hides: routers.reduce((n, s) => n + s.hides, 0) }];
  }

  // One suggestion as a row: the object or group, the pattern in words, how many findings it hides.
  oftenRowOf({ key, often, hides, off, router, count, members: hardware }) {
      if (key === OFTEN_ROUTER_KEY) return { key, link: "", type: "device", title: this.t("oftenRouter"), id: this.t("oftenRouterCount", { n: this.formatNumber(count) }), note: "", pattern: this.t("oftenOffAway"), hides };
      if (off) {
        const item = this.findObject(key);
        const from = hardware.map(id => { const entry = this.findObject(`config_entry:${this.findObject(`device:${id}`)?.config_entry_ids?.[0]}`); return entry?.name || entry?.domain || ""; });
        return { key, link: key, type: "device", title: item?.name || key, id: [...new Set(from.filter(Boolean))].join(" · "), note: "", pattern: this.t(router ? "oftenOffAway" : "oftenOff"), hides };
      }
      const group = key.startsWith("group:"), link = group ? `device:${key.slice(6)}` : key, item = this.findObject(link), w = this.oftenWindow(often.info);
      const members = group ? this.oftenMembers(key) : [];
      const names = members.slice(0, 3).map(e => this.findObject(`entity:${e}`)?.name || e).join(", ") + (members.length > 3 ? " …" : "");
      // The other entities of the device that say something about it: they stay watched.
      const rest = group ? (this.data?.objects || []).filter(o => o.object_type === "entity" && o.device_id === item?.object_id && ["active", "unavailable", "unknown"].includes(o.status) && !members.includes(o.object_id)).length : 0;
      const restText = rest ? (rest === 1 ? this.t("oftenRest1") : this.t("oftenRest", { n: this.formatNumber(rest) })) : "";
      const title = group ? this.tCount("oftenGroup", members.length, { device: item?.name || link }) : item?.name || key;
      return { key, link, type: item?.object_type || "entity", title, id: group ? names : link.split(":").slice(1).join(":"), note: restText, pattern: w ? this.t("oftenChipAt", w) : this.t("oftenChip"), hides };
  }

  // The card above the findings list: a fold with the count in its head, inside a list like every other one. Picked
  // rows are marked or left out from the selection bar; one row alone through its menu. A click on a row opens the object.
  // The picked suggestions: what to do with them, in the bar of the list beside the search.
  oftenTools(n) {
    return `${this.selTools("often", n, "data-often-clear")}${this.oftenRoutersOpen ? `<button type="button" class="btn quiet" data-often-bundle>${this.t("oftenBundle")}</button>` : ""}${n ? `<button type="button" class="btn quiet" data-often-skip-picked>${this.t("oftenSkip")}</button><button type="button" class="btn primary" data-often-picked>${this.t("oftenTakeN", { n: this.formatNumber(n) })}</button>` : ""}`;
  }

  oftenCard() {
    this.ensureStability?.();
    const items = this.oftenSuggestions();
    if (!items.length) return "";
    const open = this.foldOpen("often", false), sel = (this.oftenSel ||= new Set());
    const entries = this.oftenShown(items);
    for (const key of [...sel]) if (!entries.some(s => s.key === key)) sel.delete(key);
    const rows = entries.map(s => this.oftenRowOf(s));
    const menu = r => `<details class="rowmenu"><summary aria-label="${this.esc(this.t("rowMenu"))}"><ha-icon icon="mdi:dots-vertical"></ha-icon></summary><div class="menupop">${r.key === OFTEN_ROUTER_KEY ? `<button type="button" class="menuitem" data-often-open><ha-icon icon="mdi:unfold-more-horizontal"></ha-icon>${this.t("oftenSingle")}</button>` : ""}<button type="button" class="menuitem" data-often-take="${this.esc(r.key)}"><ha-icon icon="mdi:bookmark-plus-outline"></ha-icon>${this.t("oftenTake")}</button><button type="button" class="menuitem" data-often-skip="${this.esc(r.key)}"><ha-icon icon="mdi:close"></ha-icon>${this.t("oftenSkip")}</button></div></details>`;
    const shown = this.selOnlyOn("often", sel.size) ? rows.filter(r => sel.has(r.key)) : rows;
    const list = this.sysList("often", shown, {
      lead: this.oftenTools(sel.size), sort: "hides", dir: "desc", tie: r => r.key, empty: "oftenNone", text: r => `${r.title} ${r.id} ${r.pattern}`,
      sorts: [{ key: "name", label: "sortName", dir: "asc", get: r => r.title }, { key: "pattern", label: "oftenColPattern", dir: "asc", get: r => r.pattern }, { key: "hides", label: "oftenColFindings", dir: "desc", get: r => r.hides }],
      rowAttrs: r => `${r.link ? `data-object="${this.esc(r.link)}"` : "data-often-open"} tabindex="0" role="button" aria-label="${this.esc(r.title)}"`,
      columns: [
        { key: "sel", label: "selectPage", narrow: true, sortable: false,
          allBox: page => { const ids = (this._oftenVisible = page.map(r => r.key)), n = ids.filter(k => sel.has(k)).length; return `<input type="checkbox" class="selbox" data-often-page ${n && n === ids.length ? "checked" : ""} ${n && n < ids.length ? "data-partial" : ""} aria-label="${this.esc(this.t("selectPage"))}">`; },
          cell: r => `<input type="checkbox" class="selbox" data-often-sel="${this.esc(r.key)}" ${sel.has(r.key) ? "checked" : ""} aria-label="${this.esc(r.title)}">` },
        { key: "name", label: "oftenColObject", dir: "asc", cell: r => `<div class="statcell">${this.tile(r.type, "warn")}<div>${this.nameCell(r.title, r.id)}${r.note ? `<small class="muted">${this.esc(r.note)}</small>` : ""}</div></div>` },
        { key: "pattern", label: "oftenColPattern", dir: "asc", cell: r => this.esc(r.pattern) },
        { key: "hides", label: "oftenColFindings", dir: "desc", cell: r => this.formatNumber(r.hides) },
        { key: "menu", label: "rowMenu", menu: true, narrow: true, sortable: false, cell: menu },
      ],
    });
    const top = `<button class="row foldhead" data-fold="often" aria-expanded="${open}"><span class="tile warn"><ha-icon icon="mdi:${open ? "chevron-down" : "chevron-right"}"></ha-icon></span><span class="row-text"><strong>${this.t("oftenCardTitle")}</strong><small>${this.esc(this.t("oftenCardHint"))}</small></span><span class="pill warn">${this.esc(this.tCount("oftenCount", entries.length))}</span></button>`;
    return `<div class="panel"><div class="fold${open ? " open" : ""}">${top}${open ? `<div class="foldbody">${list}</div>` : ""}</div></div>`;
  }

  oftenFindings(n) { return n === 1 ? this.t("oftenFindings1") : this.t("oftenFindings", { n: this.formatNumber(n) }); }

  // Set the suggested mark: offline on purpose. A regular failure gets its window and is asked again after 90 days; a
  // device people switch off keeps its note without a date.
  // Returns the objects that got the note ("type:id").
  async takeOften(keys) {
    const items = new Map(this.oftenSuggestions().map(s => [s.key, s]));
    let failed = 0, last = null;
    const set = [];
    for (const key of this.oftenExpand(keys)) {
      const s = items.get(key);
      if (!s) continue;
      const w = s.off ? null : this.oftenWindow(s.often.info);
      // A group is marked entity by entity: the entities of the device that keep working stay watched.
      for (const target of s.off ? s.members.map(id => `device:${id}`) : key.startsWith("group:") ? this.oftenMembers(key).map(e => `entity:${e}`) : [key]) {
        const [object_type, ...rest] = target.split(":");
        const msg = { type: "ha_housekeeper/mark_set", object_type, object_id: rest.join(":"), kind: "expected_offline", reason: this.t(s.off ? "oftenReasonOff" : "oftenReason"), source: "cleanup" };
        if (!s.off) msg.days = OFTEN_MARK_DAYS;
        if (w) msg.window = { mode: "time", from: w.from, to: w.to };
        try { await this._hass.callWS(msg); set.push(target); } catch (err) { failed += 1; last = err; }
      }
    }
    if (failed) this.failed(last);
    try { await this.refreshData(); } catch (err) { this.failed(err); }
    this.render();
    return set;
  }

  // One note is set at once, several after a question that names the notes and findings.
  askOften(keys, done = () => {}) {
    const all = this.oftenExpand(keys), items = this.oftenSuggestions().filter(s => all.includes(s.key));
    if (!items.length) return;
    const take = () => { done(); this.takeOften(items.map(s => s.key)); };
    const hides = items.reduce((n, s) => n + s.hides, 0), marks = items.reduce((n, s) => n + (s.off ? s.members.length : s.key.startsWith("group:") ? this.oftenMembers(s.key).length : 1), 0);
    if (items.length === 1) return take();
    this.confirmAsk(this.t("oftenAllText", { n: this.formatNumber(marks), hides: this.formatNumber(hides) }), take, { title: this.t("oftenAllTitle"), yes: this.t("oftenTake"), danger: false });
  }

  // The card of the tab "Actions": what the numbers say, and the mark prepared for it.
  oftenRows(item) {
    if (item.mark || !["entity", "device"].includes(item.object_type)) return [];
    const finding = (this.data?.findings || []).find(f => !f.ignored && OFTEN_RULES.includes(f.rule_id) && f.object_id === item.object_id);
    const often = finding && this.oftenFor(finding);
    if (!often) return [];
    const key = this.objectKey(item), w = this.oftenWindow(often.info);
    const lines = [...this.unstableLines(often.info, often.days), often.device ? this.t("oftenDevice") : ""].filter(Boolean).join(" ");
    const buttons = `<button class="btn" data-often-set="${this.esc(key)}"><ha-icon icon="mdi:bookmark-plus-outline"></ha-icon>${this.t(w ? "oftenSet" : "oftenSetPlain")}</button><button class="btn quiet" data-often-skip="${this.esc(key)}">${this.t("oftenSkip")}</button>`;
    return [this.actRow(this.t("oftenTitle"), this.t("oftenText", { lines }), buttons)];
  }

  openOftenMark(key) {
    const [type, ...rest] = key.split(":"), often = this.oftenOut(type, rest.join(":"));
    this.openMark(key);
    if (!this.markForm) return;
    const w = often && this.oftenWindow(often.info);
    Object.assign(this.markForm, { kind: "expected_offline", days: OFTEN_MARK_DAYS, setDays: true, ...(w ? { wmode: "time", from: w.from, to: w.to } : {}) });
    this.render();
  }

  // "Do not ask again" holds for the entities of a group, not for the device: another entity that fails later is asked about.
  // The objects a "no thanks" quiets: every member of a device that is off, every entity of a group.
  oftenSkipKeys(picked) {
    const off = this.oftenSwitchedOff();
    return this.oftenExpand(picked).flatMap(key => (off.has(key) ? off.get(key).members.map(id => `device:${id}`) : key.startsWith("group:") ? this.oftenMembers(key).map(e => `entity:${e}`) : [key]));
  }

  skipOften(key, source = "list") { this.skipOftenMany([key], source); }

  // Several at once: one answer to the server and one drawing, not one of each per key.
  skipOftenMany(picked, source = "list") {
    const keys = this.oftenSkipKeys(picked);
    for (const k of keys) (this._oftenSkip ||= {})[k] = Date.now();
    this.oftenSend(true, keys, source);
    this.render();
  }

  bindOften(root) {
    root.querySelectorAll("[data-often-set]").forEach(el => el.onclick = () => this.openOftenMark(el.dataset.oftenSet));
    root.querySelectorAll("[data-often-skip]").forEach(el => el.onclick = () => this.skipOften(el.dataset.oftenSkip));
    root.querySelectorAll("[data-often-take]").forEach(el => el.onclick = () => this.askOften([el.dataset.oftenTake]));
    root.querySelectorAll("[data-often-open]").forEach(el => el.onclick = () => { this.oftenRoutersOpen = true; this.render(); });
    root.querySelector("[data-often-bundle]")?.addEventListener("click", () => { this.oftenRoutersOpen = false; this.render(); });
    // The picked suggestions: one is marked at once, several after a question that names the marks and findings.
    const sel = () => (this.oftenSel ||= new Set());
    root.querySelectorAll("[data-often-sel]").forEach(el => el.onchange = () => { this.pickRows("often", el.dataset.oftenSel, el.checked, sel(), this._oftenVisible); this.render(); });
    const pageBox = root.querySelector("[data-often-page]");
    if (pageBox) { pageBox.indeterminate = pageBox.hasAttribute("data-partial"); pageBox.onchange = ev => { (this._oftenVisible || []).forEach(k => (ev.target.checked ? sel().add(k) : sel().delete(k))); this.render(); }; }
    root.querySelector("[data-often-clear]")?.addEventListener("click", () => { sel().clear(); this.render(); });
    root.querySelector("[data-often-skip-picked]")?.addEventListener("click", () => { const keys = [...sel()]; sel().clear(); this.skipOftenMany(keys); });
    root.querySelector("[data-often-picked]")?.addEventListener("click", () => this.askOften([...sel()], () => sel().clear()));
  }
}
