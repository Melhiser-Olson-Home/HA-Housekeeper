// ObjectGroupsMixin: the grouped findings list. Every finding stands below the object it belongs to (an entity with a
// device below the device, everything else below itself), from one finding on: at the top stands what a person repairs.
// Only an outage (integration, app, device that is down) stands above what it explains: app › integration › device ›
// findings. A missing target is no head: it cannot be opened or repaired, its callers are. Mixed in by 99-register.js.
Object.assign(TEXT.de, {
  ogOutside: "{n} Folgen passen nicht zu dieser Liste und stehen nur zur Orientierung hier.", ogOutside1: "1 Folge passt nicht zu dieser Liste und steht nur zur Orientierung hier.",
  ogNoValue: "{n} von {m} Entitäten ohne Wert", ogNoValue1: "1 von {m} Entitäten ohne Wert", ogKind: "{label} ({n})",
  ogMatch: "{n} von {m} Befunden der Gruppe passen zum Filter", ogMatch1: "{n} von {m} Befunden der Gruppe passt zum Filter", ogMarkHides: "{mark} · {n} Ausfälle ausgeblendet", ogMarkHides1: "{mark} · 1 Ausfall ausgeblendet",
  ogFindings: "{n} Befunde", ogFindings1: "1 Befund", ogViewCount: "{m} Objekte mit {n} Befunden", ogViewCount1: "1 Objekt mit {n} Befunden", ogViewCountOne: "1 Objekt mit 1 Befund", ogViewOutages: "{o} Ausfälle mit {n} Befunden", ogViewOutage1: "1 Ausfall mit {n} Befunden", ogViewOutageOne: "1 Ausfall mit 1 Befund",
  ogNew: "jüngster: {age}", selectObjectFindings: "Alle Befunde von {name} auswählen", certSpanHint: "Sicherheit des unsichersten bis zum sichersten Befund dieses Objekts", ogOf: "Gerät {name}", ogApart: "{n} weitere Folgen stehen bei „{name}“: Dort ist noch etwas anderes offen.", ogApart1: "1 weitere Folge steht bei „{name}“: Dort ist noch etwas anderes offen.", ogGoto: "Anzeigen",
  sharedTarget: "auch in {n} weiteren", sharedTargetHint: "Alle zeigen, denen dasselbe fehlt", rowStepAction: "{n}. Aktion", rowStepTrigger: "{n}. Auslöser", rowStepCondition: "{n}. Bedingung", fselPart: "{n} von {m}",
});
Object.assign(TEXT.en, {
  ogOutside: "{n} follow-ups do not belong to this list and are only shown here for orientation.", ogOutside1: "1 follow-up does not belong to this list and is only shown here for orientation.",
  ogNoValue: "{n} of {m} entities without a value", ogNoValue1: "1 of {m} entities without a value", ogKind: "{label} ({n})",
  ogMatch: "{n} of {m} findings of the group match the filter", ogMatch1: "{n} of {m} findings of the group matches the filter", ogMarkHides: "{mark} · {n} outages hidden", ogMarkHides1: "{mark} · 1 outage hidden",
  ogFindings: "{n} findings", ogFindings1: "1 finding", ogViewCount: "{m} objects with {n} findings", ogViewCount1: "1 object with {n} findings", ogViewCountOne: "1 object with 1 finding", ogViewOutages: "{o} outages with {n} findings", ogViewOutage1: "1 outage with {n} findings", ogViewOutageOne: "1 outage with 1 finding",
  ogNew: "latest: {age}", selectObjectFindings: "Select all findings of {name}", certSpanHint: "Certainty of the least to the most certain finding of this object", ogOf: "Device {name}", ogApart: "{n} more follow-ups are listed at “{name}”, which has another open problem.", ogApart1: "1 more follow-up is listed at “{name}”, which has another open problem.", ogGoto: "Show",
  sharedTarget: "also in {n} more", sharedTargetHint: "Show everything that misses the same", rowStepAction: "Action {n}", rowStepTrigger: "Trigger {n}", rowStepCondition: "Condition {n}", fselPart: "{n} of {m}",
});

const OG_NO_VALUE = ["unavailable", "unknown"];

class ObjectGroupsMixin {
  // The object a finding belongs to in the grouped list: an entity with a device belongs to the device, all else to itself.
  ownerKey(f) {
    const key = this.findingKey(f);
    if (key.startsWith("entity:")) {
      const device = this.findObject(key)?.device_id;
      if (device && this.findObject(`device:${device}`)) return `device:${device}`;
    }
    return key;
  }

  causeById(id) {
    if (!this._causeMap || this._causeMapOf !== this.data?.causes) { this._causeMapOf = this.data?.causes; this._causeMap = new Map(this.causeList().map(c => [c.id, c])); }
    return this._causeMap.get(id);
  }

  // A follow-up is explained by a cause: an outage below it, and also the own finding of a cause that hangs below
  // another one (a device that is down because its integration is). It is not counted again.
  isFollowUp(f) {
    if (!f.cause_id) return false;
    return !CAUSE_OWN_RULES.includes(f.rule_id) || Boolean(this.causeById(f.cause_id)?.parent_id);
  }

  // A follow-up of an outage: below a real cause. The callers of a missing target (a virtual cause) are not: each of them
  // is its own job, so they count as findings of their own.
  isOutageFollower(f) { return this.isFollowUp(f) && !this.causeById(f.cause_id)?.virtual; }

  // The objects a topic tile counts, the sites of work: the object of every finding of its own; of a follow-up, its cause
  // when that has no finding of its own to stand for it (an integration that is down shows only through its entities).
  // The same rule runs on the server for the curves (`make_checkpoint` in history.py).
  topicSites(list) {
    const sites = new Set();
    for (const f of list) {
      if (!this.isOutageFollower(f)) { sites.add(this.ownerKey(f)); continue; }
      // The top of the chain stands for it: a device that is down below an integration is no job of its own.
      let c = this.causeById(f.cause_id);
      for (let n = 0; c?.parent_id && n < 20; n++) { const up = this.causeById(c.parent_id); if (!up) break; c = up; }
      if (c && !c.virtual && !c.finding_key) sites.add(`${c.object_type}:${c.object_id}`);
    }
    return sites;
  }

  // What a tile of a topic counts. The main number is the sites of work; the findings and the follow-ups that hang on
  // the causes stand beneath it. Of the outages only the real ones count: a missing target (virtual) is a topic of its own.
  // The same figures serve the findings page and the overview, so the two never differ.
  topicFigures(name, open) {
    const mine = open.filter(f => this.findingTopic(f) === name);
    return { mine, follows: mine.filter(f => this.isOutageFollower(f)).length, objects: Math.max(this.topicSites(mine).size, mine.length ? 1 : 0), outages: name === "down" ? this.countedOutages().length : 0 };
  }

  // The line beneath the main number of a topic tile: what it counts, the findings, and the follow-ups that hang on them.
  topicSub({ mine, follows, outages, objects }, name) {
    const n = this.formatNumber(mine.length), f = this.formatNumber(follows);
    const found = this.t(mine.length === 1 ? "tileFindings1" : "tileFindings", { n });
    const tail = !follows ? "" : outages && name === "down" ? this.t(outages === 1 ? "tileOutages1" : "tileOutages", { o: this.formatNumber(outages), n: f }) : this.t("findingsOfFollow", { n: f });
    return [objects === 1 ? "" : this.t("tileObjects"), found, tail].filter(Boolean).join(" · ");
  }

  // In the flat list a finding of an entity names the device it belongs to.
  ownerNote(f) {
    const owner = this.ownerKey(f);
    if (!this.showFollowers || owner === this.findingKey(f)) return "";
    return ` · ${this.esc(this.t("ogOf", { name: this.findObject(owner)?.name || owner.slice(7) }))}`;
  }

  // The outage a finding follows, undefined for one that stands for itself (a missing target explains, but is no outage).
  outageOf(f) { const c = f.cause_id ? this.causeById(f.cause_id) : null; return c && !c.virtual ? c : undefined; }

  // The tree of the grouped list: the visible findings below their objects, the objects below their outages.
  // An automation or script hangs below an outage only while that explains all its findings; with another problem it
  // stands for itself, and the outage names it (`apart`). That goes by all findings, so a filter never moves it.
  // `all` is the list without the filters, for "2 of 6 findings match"; `keepCauses` keeps a cause that explains
  // nothing visible (the open list without filters shows every outage). A watched one with nothing visible is not open.
  objectTree(list, all, keepCauses) {
    const nodes = new Map();
    const node = key => {
      let n = nodes.get(key);
      if (!n) { n = { key, findings: [], kids: [], parent: null, cause: null, total: 0, causes: new Set(), apart: [] }; nodes.set(key, n); }
      return n;
    };
    const causeKey = c => `${c.object_type}:${c.object_id}`;
    for (const f of list) node(this.ownerKey(f)).findings.push(f);
    for (const f of list) node(this.ownerKey(f)).causes.add(this.outageOf(f)?.id);
    for (const f of all) { const n = node(this.ownerKey(f)); n.total += 1; n.causes.add(this.outageOf(f)?.id); }
    for (const c of this.causeList()) if (!c.virtual) node(causeKey(c)).cause = c;
    for (const n of nodes.values()) {
      let above = n.cause?.parent_id && this.causeById(n.cause.parent_id);
      if (!above) {
        // An object whose findings a cause explains hangs below it; with several, below the one that explains most.
        const outages = [...new Set(n.findings.map(f => this.outageOf(f)).filter(c => c && c !== n.cause))];
        if (/^(automation|script):/.test(n.key) && n.causes.size > 1) {
          for (const c of outages) node(causeKey(c)).apart.push({ key: n.key, count: n.findings.filter(f => f.cause_id === c.id).length });
          continue;
        }
        above = outages.sort((a, b) => this.causeTotal(b) - this.causeTotal(a))[0];
      }
      if (!above) continue;
      const parent = node(causeKey(above));
      let up = parent, loop = false;
      while (up) { if (up === n) { loop = true; break; } up = up.parent; }
      if (!loop) n.parent = parent;
    }
    for (const n of nodes.values()) if (n.parent) n.parent.kids.push(n);
    const count = n => (n._count ??= n.findings.length + n.kids.reduce((s, k) => s + count(k), 0));
    const keep = n => count(n) > 0 || (keepCauses && n.cause && !this.isQuiet(n.cause));
    const prune = n => { n.kids = n.kids.filter(keep); n.kids.forEach(prune); return n; };
    return [...nodes.values()].filter(n => !n.parent && keep(n)).map(prune);
  }

  // Every finding of a node and the nodes below it.
  nodeFindings(n) { return [...n.findings, ...n.kids.flatMap(k => this.nodeFindings(k))]; }
  nodeTotal(n) { return n.total + n.kids.reduce((s, k) => s + this.nodeTotal(k), 0); }
  nodeOwn(n) { return n.cause?.finding_key && this.data.findings.find(f => f.key === n.cause.finding_key); }

  // What the columns of a head show: the worst impact; certainty and since as the own value, the value of the one
  // finding, or the span. `pick` is the end of a span a sort uses: "desc" the high one, "asc" the low one.
  nodeFacts(n) {
    if (n._facts) return n._facts;
    const list = this.nodeFindings(n), own = this.nodeOwn(n), one = own || (list.length === 1 ? list[0] : null);
    const rank = Math.max(IMPACT_RANK[n.cause?.impact] ?? 0, ...list.map(f => IMPACT_RANK[f.impact] ?? 0));
    const impact = Object.keys(IMPACT_RANK).find(k => IMPACT_RANK[k] === rank) || "none";
    // The level of the head: the most urgent of the cause and of the findings below it.
    // Under a level tab only what is under it is listed, so the head names that level.
    const tab = this.view === "findingsNav" && !this.findingStatus && list.length ? this.findingLevel : "";
    const level = tab || [...(n.cause ? [this.levelOf(n.cause)] : []), ...list.map(f => this.levelOf(f))].filter(Boolean).reduce((m, l) => ((URGENCY_RANK[l] ?? 0) > (URGENCY_RANK[m] ?? -1) ? l : m), "");
    const conf = one ? [one.confidence, one.confidence] : [Math.min(...list.map(f => f.confidence ?? 0)), Math.max(...list.map(f => f.confidence ?? 0))];
    const times = (one ? [one.first_detected_at] : list.map(f => f.first_detected_at)).filter(Boolean).sort();
    const topics = new Set([...list, ...(own ? [own] : [])].map(f => this.findingTopic(f)));
    return (n._facts = { list, own, one, impact, level, topic: topics.size === 1 ? [...topics][0] : null, conf: list.length || own ? conf : [null, null], since: [times[0] || null, times[times.length - 1] || null] });
  }

  groupNodeName(n) { return n.cause ? n.cause.name : this.findObject(n.key)?.name || n.key.slice(n.key.indexOf(":") + 1); }

  // The line below the head: the cause and what it explains, or what the object has, by kind; a filter and a mark say so.
  nodeSub(n) {
    const f = this.nodeFacts(n), parts = [];
    if (n.cause) {
      const total = this.causeTotal(n.cause);
      if (total && n.cause.kind !== "device_down") parts.push(this.tCount("causeExplains", total));
      parts.push(this.causeShort(n.cause));
    }
    const own = n.findings.filter(x => x !== f.own && !(n.cause && x.cause_id === n.cause.id));
    if (!n.cause && f.list.length === 1 && !n.kids.length) {
      const x = f.list[0], name = this.findObject(this.findingKey(x))?.name;
      parts.push(this.findingKey(x) !== n.key && name ? `${name}: ${this.findingTitle(x)}` : this.findingTitle(x));
    } else parts.push(...this.nodeKinds(n, own));
    const total = this.nodeTotal(n);
    if (total > f.list.length) parts.push(this.t(f.list.length === 1 ? "ogMatch1" : "ogMatch", { n: this.formatNumber(f.list.length), m: this.formatNumber(total) }));
    const object = this.findObject(n.key);
    if (object?.mark) {
      const hidden = this.data.findings.filter(x => x.ignored_by === "mark" && this.ownerKey(x) === n.key).length;
      parts.push(hidden ? this.t(hidden === 1 ? "ogMarkHides1" : "ogMarkHides", { mark: this.markLine(object.mark), n: this.formatNumber(hidden) }) : this.markLine(object.mark));
    }
    return parts.filter(Boolean).join(" · ");
  }

  // The entities of a device as the list and the details count them: `live` are those that can deliver (not disabled,
  // hidden or orphaned), `silent` those of them without a value (unavailable or unknown).
  deviceEntityCounts(id) {
    const all = (this.data.objects || []).filter(o => o.object_type === "entity" && o.device_id === id);
    const live = all.filter(o => ["active", "unavailable", "unknown"].includes(o.status));
    return { all, live: live.length, silent: live.filter(o => ["unavailable", "unknown"].includes(o.status)).length, orphaned: all.filter(o => o.status === "orphaned").length };
  }

  // "3 of 8 entities without a value · Orphaned (2) · Duplicate (1)": the outages of a device against the entities
  // that say something about it, the rest by kind.
  nodeKinds(n, list) {
    const parts = [], rest = new Map();
    let blank = list;
    if (n.key.startsWith("device:")) {
      const id = n.key.slice(7);
      blank = list.filter(x => x.rule_id.startsWith("entity.") && OG_NO_VALUE.includes(x.classification));
      if (blank.length) {
        const m = this.deviceEntityCounts(id).live;
        parts.push(this.t(blank.length === 1 ? "ogNoValue1" : "ogNoValue", { n: this.formatNumber(blank.length), m: this.formatNumber(Math.max(m, blank.length)) }));
      }
      blank = list.filter(x => !blank.includes(x));
    }
    for (const x of blank) { const label = this.reasonLabel(this.findingReason(x)); rest.set(label, (rest.get(label) || 0) + 1); }
    for (const [label, count] of rest) parts.push(this.t("ogKind", { label, n: this.formatNumber(count) }));
    return parts;
  }

  // Sort the nodes of one level by the column the list is sorted by; a span gives the end that fits the direction.
  sortNodes(nodes) {
    const st = this.lv.findings, desc = st.dir === "desc", sign = desc ? -1 : 1, { natural, ids } = this.collators();
    const value = n => {
      const f = this.nodeFacts(n);
      switch (st.sort) {
        case "name": return this.groupNodeName(n);
        case "id": return n.key;
        case "since": return f.since[desc ? 1 : 0];
        case "certainty": return f.conf[desc ? 1 : 0];
        case "topic": return f.topic ? TOPIC_ORDER.indexOf(f.topic) : null;
        case "rule": return f.own?.rule_id || f.list[0]?.rule_id || n.cause?.kind;
        default: return (URGENCY_RANK[f.level] ?? 0) * 10 + (IMPACT_RANK[f.impact] ?? 0) + (f.conf[1] || 0) / 2;
      }
    };
    return nodes.map(n => ({ n, v: value(n) })).sort((a, b) => {
      const emptyA = a.v == null || a.v === "", emptyB = b.v == null || b.v === "";
      if (emptyA !== emptyB) return emptyA ? 1 : -1;
      const order = typeof a.v === "number" && typeof b.v === "number" ? a.v - b.v : natural.compare(String(a.v ?? ""), String(b.v ?? ""));
      return order * sign || ids.compare(a.n.key, b.n.key);
    }).map(x => x.n);
  }

  // Every fold id of the tree, for "Open all": also those below a closed head.
  nodeFoldIds(nodes) { return nodes.flatMap(n => [`og:${n.key}`, ...this.nodeFoldIds(n.kids)]); }

  // The rows of a node in the findings table: its head, and while open the nodes and findings below it, indented.
  nodeRows(n, depth = 0) {
    // An object with a single finding of its own is that finding's row: no head that says the same again.
    if (!n.cause && !n.kids.length && n.findings.length === 1 && this.findingKey(n.findings[0]) === n.key && !n.key.startsWith("dashboard:")) return this.findingTableRow(n.findings[0], depth, false, true, null, { own: true, follow: this.standsApart(n, n.findings[0]) }).replace(/^<tr class="[^"]*"/, m => `${m} data-og="${this.esc(n.key)}"`);
    const f = this.nodeFacts(n), id = `og:${n.key}`, open = this.foldOpen(id, false), object = this.findObject(n.key);
    const keys = f.list.map(x => x.key);
    (this._findGroups ||= {})[id] = keys;
    const title = n.cause ? this.causeTitle(n.cause) : this.groupNodeName(n);
    const tone = this.levelTone(f.level, n.cause ? "red" : this.tone(f.list[0]?.classification));
    const type = n.cause ? n.cause.object_type : n.key.split(":")[0];
    // The head of an outage selects only its own finding, never the follow-ups below it. The head of an object
    // selects all findings of the object, those of its entities too, and is ticked while all of them are.
    const pick = n.cause ? this.causeBox(n.cause) : keys.length ? `<input type="checkbox" class="selbox" data-fsel-group="${this.esc(id)}" ${keys.every(k => this.findSel.has(k)) ? "checked" : ""} aria-label="${this.esc(this.t("selectObjectFindings", { name: this.groupNodeName(n) }))}">` : "";
    const fold = `<button type="button" class="finding-fold" data-fold="${this.esc(id)}" aria-expanded="${open}" aria-label="${this.esc(this.t(open ? "foldGroupClose" : "foldGroupOpen", { name: this.groupNodeName(n) }))}"><ha-icon class="foldarrow" icon="mdi:chevron-${open ? "down" : "right"}"></ha-icon></button>`;
    const total = n.cause ? this.causeTotal(n.cause) : 0;
    const label = `${this.tile(type, tone)}<span class="finding-name"><strong>${this.esc(title)}</strong><small>${this.esc(this.nodeSub(n))}</small>${this.placeRow(n.cause ? `${n.cause.object_type}:${n.cause.object_id}` : n.key)}</span>${total ? `<span class="pill red">${this.esc(this.tCount("causeFollowers", total))}</span>` : ""}`;
    const link = object ? `<button type="button" class="finding-link" data-object="${this.esc(n.key)}">${label}</button>` : `<button type="button" class="finding-link" data-fold="${this.esc(id)}">${label}</button>`;
    const conf = f.conf[0] == null ? "–" : f.conf[0] === f.conf[1] ? `${Math.round(f.conf[0] * 100)} %` : `<span title="${this.esc(this.t("certSpanHint"))}">${Math.round(f.conf[0] * 100)}–${Math.round(f.conf[1] * 100)} %</span>`;
    const since = f.since[0] && f.since[1] && f.since[0] !== f.since[1] ? `${this.ageCell(f.since[0])}<small class="ognew">${this.esc(this.t("ogNew", { age: this.relTime(f.since[1]) }))}</small>` : this.ageCell(f.since[0]);
    // What a person reads first: the reason in words, or how many findings the object has; the rule ID small below.
    const rule = f.own ? `<span class="finding-label" title="${this.esc(f.own.rule_id)}">${this.t("chip_outage")}</span>` : `<span class="finding-label">${this.esc(this.t(f.list.length === 1 ? "ogFindings1" : "ogFindings", { n: this.formatNumber(f.list.length) }))}</span>`;
    const menu = n.cause ? this.causeMenu(n.cause, f.own) : f.list.length === 1 ? this.rowMenu(f.list[0]) : object ? this.objectMenu(n.key, MARK_TYPES.includes(type) && !object.mark, true, { id, list: f.list }) : "";
    const head = `<tr class="finding-data finding-cause og lvl${Math.min(depth, 3)}" data-og="${this.esc(n.key)}"><td class="selcol">${pick}</td><td><div class="finding-link-group">${fold}${link}</div></td><td class="tech" data-label="${this.t("sortTopic")}">${f.topic ? this.esc(this.t(`topic_${f.topic}`)) : `<span class="muted">–</span>`}</td><td data-label="${this.t("sortImpact")}">${this.impactChip(f.level) || `<span class="muted">–</span>`}</td><td class="tech" data-label="${this.t("sortCertainty")}">${conf}</td><td data-label="${this.t("sortSince")}">${since}</td><td class="tech" data-label="${this.t("sortRuleGrouped")}">${rule}</td><td class="finding-action">${menu}</td></tr>`;
    const decision = n.cause && f.own ? this.rowDecide(f.own) : "";
    const decide = decision ? `<tr class="finding-detail"><td colspan="8">${decision}</td></tr>` : "";
    if (!open) return head + decide;
    const own = n.findings.filter(x => x !== f.own);
    const cards = n.key.startsWith("dashboard:") ? this.groupBroken(own) : own;
    // What the head already says (topic, level, one certainty, one date) is dimmed in the rows below it.
    const same = { topic: f.topic, level: f.level, conf: f.conf[0] != null && f.conf[0] === f.conf[1] ? f.conf[0] : undefined, since: f.since[0] && (!f.since[1] || f.since[0] === f.since[1]) ? this.ageCell(f.since[0]) : undefined };
    const below = cards.map(x => (x.members ? this.cardRows(x, depth + 1) : this.findingTableRow(x, depth + 1, false, false, same, { problem: this.findingKey(x) === n.key, follow: this.standsApart(n, x) }))).join("");
    return head + decide + this.sortNodes(n.kids).map(k => this.nodeRows(k, depth + 1)).join("") + below + this.apartRows(n) + this.outsideRows(n, depth + 1);
  }

  // A follow-up of an outage whose object does not hang below that outage.
  standsApart(n, f) { const c = this.outageOf(f); return Boolean(c && !n.parent && c !== n.cause); }

  // The follow-ups of an outage that stand at an object with another problem: the red counter counts them, so the open
  // outage says where they are.
  apartRows(n) {
    return (n.apart || []).map(x => {
      const name = this.findObject(x.key)?.name || x.key.slice(x.key.indexOf(":") + 1);
      return `<tr class="finding-detail ctxnote"><td colspan="8"><span class="factnote">${this.esc(this.tCount("ogApart", x.count, { name }))} <button type="button" class="link" data-og-goto="${this.esc(x.key)}">${this.t("ogGoto")}</button></span></td></tr>`;
    }).join("");
  }

  // Opens the head of an object in the grouped list, on the page it is on, and brings it into view.
  gotoObjectGroup(key) {
    const at = (this._nodeOrder || []).indexOf(key);
    if (at < 0) return;
    this.pages.findings = Math.floor(at / this.pageSize) + 1;
    this.folds = { ...this.folds, [`og:${key}`]: true };
    this.render();
    requestAnimationFrame(() => {
      const row = [...(this.shadowRoot?.querySelectorAll("[data-og]") || [])].find(el => el.dataset.og === key);
      row?.scrollIntoView?.({ block: "center" });
      row?.querySelector(".finding-fold, .finding-link")?.focus?.({ preventScroll: true });
    });
  }

  // The follow-ups of an outage that the list leaves out (a status or a filter is set): the red counter on the head counts them, so
  // opened, the head shows them too, dimmed and without a box, under a line that says why they are here.
  outsideRows(n, depth) {
    const c = n.cause;
    if (!c) return "";
    const ids = new Set([c.id]);
    for (let grew = true; grew;) { grew = false; for (const x of this.causeList()) if (!ids.has(x.id) && ids.has(x.parent_id)) { ids.add(x.id); grew = true; } }
    const shown = new Set(this._findAll || []);
    const list = (this.data?.findings || []).filter(f => ids.has(f.cause_id) && f.key !== c.finding_key && !f.ignored && !shown.has(f.key));
    if (!list.length) return "";
    const note = `<tr class="finding-detail ctxnote"><td colspan="8"><span class="factnote">${this.esc(this.tCount("ogOutside", list.length))}</span></td></tr>`;
    return note + list.map(f => this.findingTableRow(f, depth).replace('<tr class="finding-data', '<tr class="finding-data ctxrow').replace(/<td class="selcol">.*?<\/td>/, '<td class="selcol"></td>')).join("");
  }

  // A card of a dashboard with several broken references: a head of its own, the references below it.
  cardRows(g, depth) {
    const f = g.members[0], p = f.evidence[0].place, keys = g.members.map(m => m.key), id = `bg:${g.group}`, open = this.foldOpen(id, false);
    (this._findGroups ||= {})[id] = keys;
    const title = [...this.placeParts(p)].join(" › ") || f.object_id;
    const sub = [this.t("brokenCount", { n: keys.length }), this.isOrphan(p) ? this.t("brokenOrphanShort") : ""].filter(Boolean).join(" · ");
    const fold = `<button type="button" class="finding-fold" data-fold="${this.esc(id)}" aria-expanded="${open}" aria-label="${this.esc(this.t(open ? "foldGroupClose" : "foldGroupOpen", { name: title }))}"><ha-icon class="foldarrow" icon="mdi:chevron-${open ? "down" : "right"}"></ha-icon></button>`;
    const head = `<tr class="finding-data finding-cause og lvl${Math.min(depth, 3)}"><td class="selcol"><input type="checkbox" class="selbox" data-fsel-group="${this.esc(id)}" ${keys.every(k => this.findSel.has(k)) ? "checked" : ""} aria-label="${this.esc(title)}"></td><td><div class="finding-link-group">${fold}<button type="button" class="finding-link" data-fold="${this.esc(id)}">${this.tile("dashboard", this.levelTone(this.levelOf(f), "red"))}<span class="finding-name"><strong>${this.esc(title)}</strong><small>${this.esc(sub)}</small></span></button></div></td><td class="tech" data-label="${this.t("sortTopic")}">${this.esc(this.t(`topic_${this.findingTopic(f)}`))}</td><td data-label="${this.t("sortImpact")}">${this.impactChip(this.levelOf(f)) || "–"}</td><td class="tech" data-label="${this.t("sortCertainty")}">${f.confidence == null ? "–" : `${Math.round(f.confidence * 100)} %`}</td><td data-label="${this.t("sortSince")}">${this.ageCell(f.first_detected_at)}</td><td class="tech" data-label="${this.t("sortRuleGrouped")}"><span class="finding-label" title="${this.esc(f.rule_id)}">${this.esc(this.reasonLabel(this.findingReason(f)))}</span></td><td class="finding-action"></td></tr>`;
    const hint = open && this.isOrphan(p) ? `<tr class="finding-detail"><td colspan="8"><div class="hintbox"><ha-icon icon="mdi:lightbulb-on-outline"></ha-icon><div><p>${this.esc(this.t("brokenOrphan", { missing: p.card_missing, total: p.card_refs }))}</p></div></div></td></tr>` : "";
    return head + hint + (open ? g.members.map(m => this.findingTableRow(m, depth + 1, true, false, null, { problem: true })).join("") : "");
  }
}
