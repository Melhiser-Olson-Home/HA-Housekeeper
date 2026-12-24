// FcInfoMixin: the block "Why is this here?" of a card of the cleanup. Four rows with fixed labels and a fixed height, so
// the answers of every card stand in the same place; a row with nothing to say reads "No information". A row with a
// detail page behind it opens that tab of the object (the band on top leads back to the cleanup).
const FC_INFO_LOOK = {
  duration: ["clock-outline", "blue"], state: ["pulse", "amber"], links: ["link-variant", "blue"], impact: ["eye-off-outline", "blue"],
  type: ["shape-outline", "blue"], assign: ["map-marker-outline", "blue"], rec: ["lightbulb-on-outline", "blue"], pattern: ["chart-timeline-variant", "amber"], often: ["repeat", "red"], mean: ["clock-outline", "blue"], hides: ["eye-off-outline", "green"],
};
Object.assign(TEXT.de, {
  fcGroupSelf: "Das Gerät selbst", fcGroupSince: "seit {span}", fcRowsMore: "{n} weitere anzeigen",
  fcUsersHead: "Wer verwendet das?", fcUsersCount1: "{n} Objekt", fcUsersCount: "{n} Objekte", fcUsersNone: "Housekeeper findet keine Verwendung.", fcUsersVia: "verwendet „{name}“", fcUsersDevice: "verwendet das Gerät",
});
Object.assign(TEXT.en, {
  fcGroupSelf: "The device itself", fcGroupSince: "for {span}", fcRowsMore: "Show {n} more",
  fcUsersHead: "What uses it?", fcUsersCount1: "{n} object", fcUsersCount: "{n} objects", fcUsersNone: "Housekeeper finds no use of it.", fcUsersVia: "uses “{name}”", fcUsersDevice: "uses the device",
});
// Rows of a list on a card that show before the rest is folded.
const FC_ROWS_SHOWN = 3;
const FC_ROWS_PHONE = 2;  // a phone shows fewer, so the answers come sooner
const FC_USER_ICONS = { automation: "mdi:robot-outline", script: "mdi:script-text-outline", dashboard: "mdi:view-dashboard-outline", nodered_flow: "mdi:sitemap-outline" };

Object.assign(TEXT.de, {
  plainSince_entity_state_unknown: "Seit {span} kommt kein Wert an.", plain_entity_state_unknown_may_long: "Entweder kommt er nicht an, oder in diesem Zustand gibt es keinen.",
  plain_entity_state_unknown_may_parts: "Das Gerät liefert andere Werte. Manche Entitäten haben nur in bestimmten Zuständen einen Wert.",
  plainSince_entity_state_unavailable: "Seit {span} nicht erreichbar.", plainSince_device_down: "Das Gerät antwortet seit {span} nicht.",
});
Object.assign(TEXT.en, {
  plainSince_entity_state_unknown: "No value has arrived for {span}.", plain_entity_state_unknown_may_long: "Either it does not arrive, or there is none in this state.",
  plain_entity_state_unknown_may_parts: "The device delivers other values. Some entities have a value only in certain states.",
  plainSince_entity_state_unavailable: "Not reachable for {span}.", plainSince_device_down: "The device has not answered for {span}.",
});

Object.assign(TEXT.de, {
  fcSilentOff: "{n} Entitäten sind nicht erreichbar{since}.", fcSilentNone: "{n} Entitäten liefern keinen Wert{since}.", fcSilentMix: "{n} Entitäten liefern nichts{since}.",
  fcSilentCounts: "{off} nicht erreichbar · {none} ohne Wert", fcSilentDead: "Keine Entität dieses Geräts liefert einen Wert{since}.", fcSilentDeadMay: "Oft ist es ausgeschaltet, ohne Strom oder nicht im Netz.",
  fcSilentSince: ", seit {span}", fcSilentRange: "{from} bis {to}",
  fcSilentAlive1: "{n} andere Entität liefert Werte. Manches läuft nur zeitweise.",
  fcSilentAlive: "{n} andere liefern Werte. Manches läuft nur zeitweise.",
  fcSilentHead: "Diese Entitäten ({n})", fcSilentOrder: "Längste Ausfälle zuerst",
  fcManySame: "{n} Befunde derselben Art an diesem Objekt.", fcManyMixed: "{n} verschiedene Befunde an diesem Objekt.", fcManyMay: "Jeder steht unten einzeln. Deine Antwort gilt für alle.", fcManyHead: "Diese Befunde ({n})",
});
Object.assign(TEXT.en, {
  fcSilentOff: "{n} entities are not reachable{since}.", fcSilentNone: "{n} entities deliver no value{since}.", fcSilentMix: "{n} entities deliver nothing{since}.",
  fcSilentCounts: "{off} not reachable · {none} without a value", fcSilentDead: "No entity of this device delivers a value{since}.", fcSilentDeadMay: "Often it is switched off, without power or off the network.",
  fcSilentSince: ", for {span}", fcSilentRange: "{from} to {to}",
  fcSilentAlive1: "{n} other entity delivers values. Some things run only at times.",
  fcSilentAlive: "{n} others deliver values. Some things run only at times.",
  fcSilentHead: "These entities ({n})", fcSilentOrder: "Longest outages first",
  fcManySame: "{n} findings of one kind on this object.", fcManyMixed: "{n} different findings on this object.", fcManyMay: "Each is listed below. Your answer applies to all.", fcManyHead: "These findings ({n})",
});

class FcInfoMixin {
  // The first of the wanted tabs the object has, else its overview.
  fcTabFor(item, key, wanted) {
    const ids = this.detailTabs(item, key).map(tab => tab[0]);
    return wanted.find(id => ids.includes(id)) || "overview";
  }

  fcInfoRows(f, key, obj) {
    const cause = this.causeList().find(c => c.finding_key === f.key || (c.object_type === obj?.object_type && c.object_id === obj?.object_id));
    const none = this.t("fcInfoNone");
    // Duration: an outage counts its hours and says when it gets worse; anything else says since when it is known.
    const outage = Boolean(cause) || OUTAGE_RULES.includes(f.rule_id);
    const duration = (outage && this.outageLineOf(f)) || (f.first_detected_at ? this.t("fcSince", { age: this.agoText(f.first_detected_at) }) : "");
    // State: what the integration says and its log; for an entity how often it fails, else its state.
    let state = "";
    if (cause?.kind === "integration_down") state = [cause.state ? this.t("causeState", { state: cause.state }) : "", cause.error || "", this.logLine(cause.log)].filter(Boolean).join(" · ");
    else if (this.oftenFor(f)) { const w = this.oftenWindow(this.oftenFor(f).info); state = w ? this.t("oftenChipAt", w) : this.t("oftenChip"); }
    else if (obj?.object_type === "entity" && typeof obj.state === "string") state = obj.state;
    // What hangs on it: the follow-ups and what uses it; nothing is an answer as well.
    const followers = cause ? this.causeTotal(cause) : 0, uses = ["automation", "script", "dashboard", "nodered_flow"].filter(k => cause?.consumers?.[k]).map(k => this.tCount(`causeUses_${k}`, cause.consumers[k]));
    // Only real use counts: that a device or an integration provides an entity is not somebody using it.
    const edges = !obj ? 0 : ["device", "entity"].includes(obj.object_type) ? this.fcUsers(key).length : new Set(this.edgesTo(key).filter(e => USAGE_RELATIONS.includes(e.relation)).map(e => e.source)).size;
    const links = [followers ? this.t(followers === 1 ? "causeFollowers1" : "causeFollowers", { n: this.formatNumber(followers) }) : "", ...uses, !followers && !uses.length && edges ? this.t(edges === 1 ? "fcInfoUsedBy1" : "fcInfoUsedBy", { n: this.formatNumber(edges) }) : ""].filter(Boolean).join(" · ");
    const row = (id, label, text, tabs, tone = "") => ({ id, label: this.t(label), text: text || none, empty: !text, tone: text ? tone : "", tab: obj && text ? this.fcTabFor(obj, key, tabs) : "" });
    return [
      row("duration", "fcInfoDuration", duration, ["history", "reliability", "overview"]),
      row("state", "fcInfoState", state, ["diagnosis", "reliability", "overview"]),
      links || !outage ? row("links", "fcInfoLinks", links || this.t("fcInfoNothing"), ["relations", "used", "members", "overview"], links ? "" : "ok") : row("links", "fcInfoLinks", this.t("fcInfoNothing"), ["relations", "used", "members", "overview"], "ok"),
      row("impact", "fcInfoImpact", this.fcImpactWhy(f), ["overview"]),
    ];
  }

  // The key of the everyday words of a rule; a rule without words of its own that points at something gone, or has a
  // part that never takes effect, uses the words of its family.
  fcPlainId(f) {
    const [domain, rule = ""] = String(f.rule_id).split("."), own = `${domain}_${rule}`;
    if (TEXT.en[`plain_${own}_is`]) return own;
    if (rule.startsWith("missing_")) return "missing";
    if (rule.startsWith("dead_")) return "dead";
    return TEXT.en[`plain_automation_${rule}_is`] ? `automation_${rule}` : "";
  }

  // What is the matter and what may be behind it, as two sentences; ``outage`` says that it is an outage of a device or an entity.
  fcPlainParts(f, key, obj) {
    const id = this.fcPlainId(f);
    if (!id) return { what: this.findingTitle(f), may: "", outage: false };
    // An outage of a device or an entity says how long in its sentence, once.
    const outage = OUTAGE_RULES.includes(f.rule_id) && ["device", "entity"].includes(obj?.object_type), since = Date.parse(f.first_detected_at);
    const hours = since ? Math.max(0, (Date.now() - since) / 3600000) : 0, long = outage && hours >= 24;
    const head = outage && since && TEXT.en[`plainSince_${id}`] ? this.t(`plainSince_${id}`, { span: this.spanText(hours) }) : this.t(`plain_${id}_is`);
    const may = f.value_at_times && TEXT.en[`plain_${id}_may_parts`] ? `plain_${id}_may_parts` : long && TEXT.en[`plain_${id}_may_long`] ? `plain_${id}_may_long` : `plain_${id}_may`;
    const named = id === "missing" && f.affected_object && ["automation", "script", "dashboard", "nodered_flow"].includes(obj?.object_type) ? obj.object_type : "";
    return { what: named ? this.t(`fcBroken_${named}`, { target: f.affected_object }) : head, may: this.t(named ? "fcBrokenMay" : may, { target: f.affected_object || "?" }), outage };
  }

  fcSection(label, side, body) { return `<div class="fcsec"><p class="fcseclab"><strong>${label}</strong>${side ? `<span>${side}</span>` : ""}</p>${body}</div>`; }

  // Who uses the object (for a device also its entities), each by name; nothing found is said as that.
  fcUsersSection(key, obj, targets = null) {
    const users = this.fcUsers(key, targets).map(u => {
      const o = this.findObject(u.source), first = this.findObject(u.targets[0]);
      const via = u.targets[0] === key ? (obj?.object_type === "device" ? this.t("fcUsersDevice") : "") : first ? `${this.t("fcUsersVia", { name: first.name || first.object_id })}${u.targets.length > 1 ? ` +${u.targets.length - 1}` : ""}` : "";
      return this.fcRow(u.source, FC_USER_ICONS[o.object_type] || "mdi:link-variant", "blue", o.name || o.object_id, [this.t(o.object_type), via].filter(Boolean).join(" · "));
    });
    if (!users.length) return `<p class="fcfacts fcnone">${this.t("fcUsersNone")}</p>`;
    return this.fcSection(this.t("fcUsersHead"), this.tCount("fcUsersCount", users.length), this.fcRowList(`u:${key}`, users));
  }

  // The finding a card of several speaks about: one on the object itself, if all of those are of one rule.
  fcMainFinding(unit, key) {
    const own = unit.filter(f => this.findingKey(f) === key);
    return own.length && own.every(f => f.rule_id === own[0].rule_id) ? own[0] : null;
  }

  // An outage is said in a word; the exact finding of an entity is one click away.
  fcShortSaid(f) { return OUTAGE_RULES.includes(f.rule_id) && TEXT.en[f.classification] ? this.t(f.classification) : this.findingTitle(f); }

  // What uses the object, and for a device also its entities: each user once, with the objects it uses. ``targets``
  // narrows it to some of them.
  fcUsers(key, targets = null) {
    const obj = this.findObject(key);
    if (!obj) return [];
    const own = obj.object_type === "device" ? this.data.objects.filter(o => o.object_type === "entity" && o.device_id === obj.object_id).map(o => this.objectKey(o)) : [];
    const mine = new Set(targets || [key, ...own]), users = new Map();
    for (const target of mine) for (const edge of this.edgesTo(target)) {
      if (mine.has(edge.source) || !USAGE_RELATIONS.includes(edge.relation) || !this.findObject(edge.source)) continue;
      (users.get(edge.source) || users.set(edge.source, new Set()).get(edge.source)).add(target);
    }
    return [...users].map(([source, targets]) => ({ source, targets: [...targets] }));
  }

  // One row of a list on a card; the whole row opens its object.
  fcRow(key, icon, tone, name, sub, side = "") {
    return `<button type="button" class="fcitem" data-object="${this.esc(key)}"><span class="fcii fcii-${tone}"><ha-icon icon="${icon}"></ha-icon></span><span><b>${this.esc(name)}</b><small>${this.esc(sub)}</small></span>${side ? `<em>${this.esc(side)}</em>` : "<em></em>"}</button>`;
  }

  fcPhone() { try { return Boolean(globalThis.matchMedia?.("(max-width:600px)").matches); } catch (_) { return false; } }

  fcRowList(id, rows) {
    const shown = this.fcPhone() ? FC_ROWS_PHONE : FC_ROWS_SHOWN;
    if (rows.length <= shown + 1) return `<div class="fcitems">${rows.join("")}</div>`;
    return `<div class="fcitems">${rows.slice(0, shown).join("")}<details class="fcitemsrest" data-fc-rows="${this.esc(id)}"${this.fcRowsOpen === id ? " open" : ""}><summary>${this.t("fcRowsMore", { n: this.formatNumber(rows.length - shown) })}</summary>${rows.slice(shown).join("")}</details></div>`;
  }

  // A card of a device whose findings are all entities without a value, none on the device itself: what is silent, since
  // when (youngest to oldest, in hours), and how many other entities of the device deliver. Else null.
  fcSilent(unit, key, obj) {
    if (obj?.object_type !== "device" || unit.length < 2 || !unit.every(f => ["entity.state_unavailable", "entity.state_unknown"].includes(f.rule_id) && this.findingKey(f) !== key)) return null;
    const keys = unit.map(f => this.findingKey(f)), silent = new Set(keys);
    const alive = this.data.objects.filter(o => o.object_type === "entity" && o.device_id === obj.object_id && o.status === "active" && o.state !== "unknown" && !silent.has(this.objectKey(o))).length;
    const hours = unit.map(f => Date.parse(f.first_detected_at)).filter(Boolean).map(t => Math.max(0, (Date.now() - t) / 3600000));
    const none = unit.filter(f => f.rule_id === "entity.state_unknown").length;
    return { alive, keys, none, off: unit.length - none, young: hours.length ? Math.min(...hours) : null, old: hours.length ? Math.max(...hours) : null };
  }

  // "seit 8 bis 27 Tagen": the unit is said once where both share it.
  fcSpanRange(young, old) {
    const from = this.spanText(young), to = this.spanText(old), [a, b] = [from.split(" "), to.split(" ")];
    if (from === to) return to;
    return this.t("fcSilentRange", { from: a.length === 2 && a[1] === b[1] ? a[0] : from, to });
  }

  // Who uses the object (for a device also its entities), as the list behind a chip of the head; none is a quiet chip.
  fcUsersList(key, obj, targets = null) {
    const users = this.fcUsers(key, targets);
    const rows = users.map(u => {
      const o = this.findObject(u.source), first = this.findObject(u.targets[0]);
      const via = u.targets[0] === key ? (obj?.object_type === "device" ? this.t("fcUsersDevice") : "") : first ? `${this.t("fcUsersVia", { name: first.name || first.object_id })}${u.targets.length > 1 ? ` +${u.targets.length - 1}` : ""}` : "";
      return this.fcRow(u.source, FC_USER_ICONS[o.object_type] || "mdi:link-variant", "blue", o.name || o.object_id, [this.t(o.object_type), via].filter(Boolean).join(" · "));
    });
    const one = users.length === 1 ? this.findObject(users[0].source) : null;
    const text = !users.length ? this.t("fcUsedNone") : one ? this.t("fcUsedBy", { name: one.name || one.object_id }) : this.t("fcUsedByN", { n: this.formatNumber(users.length) });
    return { id: "users", icon: "mdi:cog-outline", text, head: this.t("fcUsersHead"), note: users.length ? this.tCount("fcUsersCount", users.length) : this.t("fcUsersNone"), rows };
  }

  // What a card of several findings says: the sentence of what is wrong, what may be behind it, the findings of the card and
  // who uses the object, each list behind a chip of the head. For the silent entities of a device, how many and since when.
  fcGroupFacts(unit, key, obj, main) {
    const n = this.formatNumber(unit.length), since = f => Date.parse(f.first_detected_at);
    const age = f => (since(f) ? this.t("fcGroupSince", { span: this.spanText(Math.max(0, (Date.now() - since(f)) / 3600000)) }) : "");
    const g = main ? null : this.fcSilent(unit, key, obj);
    if (g) {
      const when = g.young === null ? "" : this.t("fcSilentSince", { span: g.alive ? this.fcSpanRange(g.young, g.old) : this.spanText(g.young) });
      const what = this.t(!g.alive ? "fcSilentDead" : !g.none ? "fcSilentOff" : !g.off ? "fcSilentNone" : "fcSilentMix", { n, since: when });
      const may = g.alive ? this.tCount("fcSilentAlive", g.alive) : this.t("fcSilentDeadMay");
      const at = f => since(f) || Infinity;
      const rows = [...unit].sort((a, b) => at(a) - at(b)).map(f => {
        const k = this.findingKey(f), o = this.findObject(k), domain = f.object_id.split(".")[0];
        return this.fcRow(k, "mdi:flash-outline", "mute", o?.name || f.object_id, `${this._hass?.localize?.(`component.${domain}.title`) || this.t("entity")} · ${this.fcShortSaid(f)}`, age(f));
      });
      const counts = g.off && g.none ? ` · ${this.t("fcSilentCounts", { off: this.formatNumber(g.off), none: this.formatNumber(g.none) })}` : "";
      // While the device still delivers, only the use of the silent entities matters.
      return { what, may, group: g, lists: [{ id: "group", icon: "mdi:format-list-bulleted", text: this.t("fcSilentHead", { n }), head: this.t("fcSilentHead", { n }), note: `${this.t("fcSilentOrder")}${counts}`, rows }, this.fcUsersList(key, obj, g.alive ? g.keys : null)] };
    }
    const id = main ? this.fcPlainId(main) : "";
    const same = unit.every(f => f.rule_id === unit[0].rule_id);
    const what = id ? this.t(`plain_${id}_is`) : this.t(same ? "fcManySame" : "fcManyMixed", { n });
    const may = id ? this.t(main.value_at_times && TEXT.en[`plain_${id}_may_parts`] ? `plain_${id}_may_parts` : `plain_${id}_may`, { target: main.affected_object || "?" }) : this.t("fcManyMay");
    const ordered = [...unit].sort((a, b) => Number(this.findingKey(b) === key) - Number(this.findingKey(a) === key));
    const rows = ordered.map(f => {
      const k = this.findingKey(f), o = this.findObject(k), self = k === key;
      const name = self && obj?.object_type === "device" ? this.t("fcGroupSelf") : o?.name || f.object_id;
      const sub = self || !o ? this.findingTitle(f) : `${this.t(o.object_type)} · ${this.fcShortSaid(f)}`;
      return this.fcRow(k, self ? "mdi:alert-circle-outline" : "mdi:flash-outline", self ? "red" : "mute", name, sub, age(f));
    });
    const head = this.t(main ? "fcGroupHead" : "fcManyHead", { n });
    return { what, may, group: null, lists: [{ id: "group", icon: "mdi:format-list-bulleted", text: this.t("fcLogN", { n }), head, note: main ? this.t("fcGroupNote") : "", rows }, this.fcUsersList(key, obj)] };
  }

  // The reasons behind the impact; the level itself is the chip above and is not said twice.
  fcImpactWhy(f) {
    return (f.impact_facts || []).filter(x => x.fact !== "outage_age").map(x => this.t(`impactFact_${x.fact}`, { n: x.n ?? "", id: x.id ?? "", why: this.t(`impactWhy_${x.why}`) })).join(" · ");
  }

  // What the object is and where it belongs, so nobody has to open the detail page to know which one it is.
  fcObjectKind(obj) {
    if (!obj) return "";
    const kind = this.t(obj.object_type);
    const sub = obj.object_type === "device" ? [obj.manufacturer, obj.model].filter(Boolean).join(" ") : obj.object_type === "entity" && String(obj.object_id).includes(".") ? String(obj.object_id).split(".")[0] : "";
    return [kind, sub].filter(Boolean).join(" · ");
  }

  // The line under the name of a card: what the object is, then the area and the integration it belongs to, each a link to its own page.
  // A part that is the object itself or has no page of its own stays plain text.
  // ``named``: the title of the card already says the device, so the line leaves it out.
  fcObjectLine(obj, named = false) {
    if (!obj) return "";
    const link = (id, text) => this.findObject(id) ? `<button type="button" class="linkbtn" data-object="${this.esc(id)}">${this.esc(text)}</button>` : this.esc(text);
    const device = obj.object_type === "device" ? obj : obj.device_id ? this.findObject(`device:${obj.device_id}`) : null;
    const areaId = obj.object_type === "area" ? "" : obj.area_id || device?.area_id, area = areaId ? this.findObject(`area:${areaId}`) : null;
    const entryIds = obj.object_type === "config_entry" ? [] : [...new Set([obj.config_entry_id, ...(device?.config_entry_ids || [])].filter(Boolean))].slice(0, 2);
    const entries = entryIds.map(id => [id, this.findObject(`config_entry:${id}`)]).filter(([, e]) => e).map(([id, e]) => link(`config_entry:${id}`, e.integration_name || e.name || e.domain));
    const own = !named && obj.object_type === "entity" && device ? `${this.esc(this.t("device"))} ${link(`device:${device.object_id}`, device.name || device.object_id)}` : "";
    const platform = !entries.length && obj.object_type === "entity" && obj.platform ? [this.esc(obj.platform)] : [];
    return [this.esc(own || named ? this.t(obj.object_type) : this.fcObjectKind(obj)), own, area && area.name !== obj.name ? link(`area:${areaId}`, area.name) : "", ...entries, ...platform].filter(Boolean).join(" · ");
  }

  // The object in the title of a card: the link ``name`` (html) says ``plain``. An entity of a device stands behind its
  // device, as a name like "Power" says little alone; one whose name begins with the device's says it already.
  fcCardName(obj, name, plain) {
    const device = obj?.object_type === "entity" && obj.device_id ? this.findObject(`device:${obj.device_id}`) : null;
    const said = device?.name || "", named = Boolean(said) && !String(plain).toLocaleLowerCase(this.lang).startsWith(said.toLocaleLowerCase(this.lang));
    if (!named) return { html: name, plain, named };
    return { html: `<button type="button" class="link" data-object="${this.esc(`device:${device.object_id}`)}">${this.esc(said)}</button> · ${name}`, plain: `${said} · ${plain}`, named };
  }

  fcInfoBlock(f, key, obj, rec) { return this.fcInfoHtml([...this.fcInfoRows(f, key, obj), ...(rec ? [this.fcRecRow(rec)] : [])], key); }

  // The rows of a suggestion of stage 2: the pattern, how often, how long, and what the mark would hide. "How often" opens the reliability of the object.
  fcOftenInfo(item, r, rec) {
    const info = item.often?.info || {}, none = this.t("fcInfoNone"), obj = this.findObject(r.link);
    const often = info.episodes ? this.t("fcInfoEpisodes", { n: this.formatNumber(info.episodes), days: item.often.days || "" }) : "";
    const mean = info.mean_seconds ? this.t("fcInfoMean", { span: this.spanText(info.mean_seconds / 3600) }) : "";
    const hides = item.hides ? this.t(item.hides === 1 ? "fcInfoHides1" : "fcInfoHides", { n: this.formatNumber(item.hides) }) : this.t("fcInfoHidesNone");
    const row = (id, label, text, tabs) => ({ id, label: this.t(label), text: text || none, empty: !text, tab: obj && text && tabs ? this.fcTabFor(obj, r.link, tabs) : "" });
    return this.fcInfoHtml([row("pattern", "fcInfoPattern", r.pattern), row("often", "fcInfoOften", often, ["reliability", "overview"]), row("mean", "fcInfoMean_", mean), row("hides", "fcInfoImpact", hides), ...(rec ? [this.fcRecRow(rec)] : [])], r.link);
  }

  // The row of the recommendation: the answer in bold, then the reason; it opens nothing.
  fcInfoRowHtml(r) {
    const look = FC_INFO_LOOK.rec;
    return `<div class="fcirow static fcirec"><span class="fcii fcii-${look[1]}"><ha-icon icon="mdi:${look[0]}"></ha-icon></span><span>${this.esc(r.label)}</span><span><strong>${this.esc(r.head)}</strong> ${this.esc(r.text)}</span><i></i></div>`;
  }

  // A row with nothing to say ("No information") is not shown: it opens nothing and tells nothing.
  fcInfoHtml(list, key) {
    const shown = list.filter(r => r.rec || !r.empty);
    if (!shown.length) return "";
    const rows = shown.map(r => {
      if (r.rec) return this.fcInfoRowHtml(r);
      const look = FC_INFO_LOOK[r.id] || FC_INFO_LOOK.duration, pill = !r.empty && r.id === "hides";
      const text = `<span class="fcii fcii-${look[1]}"><ha-icon icon="mdi:${look[0]}"></ha-icon></span><span>${this.esc(r.label)}</span><span class="${r.empty ? "fcino" : r.tone ? `fci${r.tone}` : ""}">${pill ? `<span class="fcipill">${this.esc(r.text)}</span>` : this.esc(r.text)}</span>`;
      return r.tab ? `<button type="button" class="fcirow" data-fc-info="${this.esc(`${key}|${r.tab}`)}" title="${this.esc(r.text)}" aria-label="${this.esc(`${r.label}: ${r.text}`)}">${text}<ha-icon icon="mdi:chevron-right"></ha-icon></button>` : `<div class="fcirow static">${text}<i></i></div>`;
    }).join("");
    return `<div class="fcinfo${list.some(r => r.rec) ? " hasrec" : ""}" role="group" aria-label="${this.esc(this.t("fcInfoTitle"))}">${rows}</div>`;
  }

  bindFcInfo(root) {
    root.querySelectorAll("[data-fc-info]").forEach(el => el.onclick = () => {
      const [key, tab] = [el.dataset.fcInfo.slice(0, el.dataset.fcInfo.lastIndexOf("|")), el.dataset.fcInfo.slice(el.dataset.fcInfo.lastIndexOf("|") + 1)], obj = this.findObject(key);
      if (obj) { this._pendingTab = tab; this.openObject(obj); }
    });
  }
}
Object.assign(TEXT.de, {
  fcInfoTitle: "Warum steht das hier?", fcInfoDuration: "Dauer", fcInfoState: "Zustand", fcInfoLinks: "Daran hängt", fcInfoImpact: "Stufe",
  fcInfoPattern: "Muster", fcInfoOften: "Häufigkeit", fcInfoMean_: "Dauer", fcInfoEpisodes: "{n} Ausfälle in {days} Tagen", fcInfoMean: "Im Schnitt {span} pro Ausfall",
  fcInfoHides: "Die Objekt-Notiz blendet {n} Befunde aus", fcInfoHides1: "Die Objekt-Notiz blendet 1 Befund aus", fcInfoHidesNone: "Die Objekt-Notiz blendet keinen Befund aus",
  fcInfoNone: "Keine Angabe", fcInfoNothing: "Nichts hängt daran", fcInfoUsedBy: "Von {n} Objekten verwendet", fcInfoUsedBy1: "Von 1 Objekt verwendet",
});
Object.assign(TEXT.en, {
  fcInfoTitle: "Why is this here?", fcInfoDuration: "Duration", fcInfoState: "State", fcInfoLinks: "Depends on it", fcInfoImpact: "Level",
  fcInfoPattern: "Pattern", fcInfoOften: "Frequency", fcInfoMean_: "Duration", fcInfoEpisodes: "{n} outages in {days} days", fcInfoMean: "{span} per outage on average",
  fcInfoHides: "The object note hides {n} findings", fcInfoHides1: "The object note hides 1 finding", fcInfoHidesNone: "The object note hides no finding",
  fcInfoNone: "No information", fcInfoNothing: "Nothing depends on it", fcInfoUsedBy: "Used by {n} objects", fcInfoUsedBy1: "Used by 1 object",
});
// Every rule in everyday words: what is the matter, and what may be behind it. A test asks for both for each rule.
Object.assign(TEXT.de, {
  fcDetailsHead: "Details",
  plain_config_entry_not_loaded_is: "Die Integration lässt sich nicht einrichten.",
  plain_config_entry_not_loaded_may: "Meist ist das Gerät oder der Anbieter nicht erreichbar, oder nach einem Update passt etwas nicht mehr.",
  plain_config_entry_reauth_is: "Ein Dienst möchte, dass du dich neu anmeldest.",
  plain_config_entry_reauth_may: "Das Passwort oder die Freigabe ist abgelaufen oder wurde beim Anbieter geändert.",
  plain_device_down_is: "Ein Gerät antwortet nicht.",
  plain_device_down_may: "Oft ist es ausgesteckt, ohne Strom oder nicht im Netz.",
  plain_entity_state_unavailable_is: "Etwas meldet sich nicht.",
  plain_entity_state_unavailable_may: "Das zugehörige Gerät kann aus, ohne Strom oder nicht erreichbar sein.",
  plain_entity_state_unknown_is: "Etwas liefert keinen Wert.",
  plain_entity_state_unknown_may: "Nach einem Neustart oder in manchen Zuständen ist das normal. Sollte dort ein Wert stehen, kommt er nicht an.",
  plain_entity_stale_is: "Ein Sensor hat lange nichts Neues gemeldet.",
  plain_entity_stale_may: "Die Batterie kann leer oder die Verbindung weg sein. Manche Sensoren melden auch nur selten.",
  plain_app_stopped_in_use_is: "Eine App läuft nicht, obwohl sie gebraucht wird.",
  plain_app_stopped_in_use_may: "Sie wurde angehalten, ist abgestürzt oder startet nach einem Update nicht.",
  plain_entity_missing_member_is: "Eine Gruppe oder ein Helfer enthält etwas, das es nicht mehr gibt.",
  plain_entity_missing_member_may: "Gesucht wird {target}. Meist wurde das Gerät ersetzt oder umbenannt.",
  plain_config_entry_missing_attribute_is: "Eine Einstellung nutzt eine Angabe, die es dort nicht gibt.",
  plain_config_entry_missing_attribute_may: "Meist hat sich das Gerät oder seine Integration nach einem Update geändert.",
  plain_automation_blocked_is: "Eine Automation lässt sich nicht laden.",
  plain_automation_blocked_may: "In ihr steckt ein Fehler, oder sie braucht etwas, das fehlt.",
  plain_automation_goal_missed_is: "Eine Automation erreicht nicht, was sie erreichen soll.",
  plain_automation_goal_missed_may: "Sie läuft zwar, aber das erwartete Ergebnis tritt zu oft nicht ein.",
  plain_automation_run_failing_is: "Eine Automation oder ein Skript bricht oft mit einem Fehler ab.",
  plain_automation_run_failing_may: "Ein Gerät darin ist nicht erreichbar, oder ein Schritt passt nicht mehr.",
  plain_automation_never_ok_is: "Eine Automation oder ein Skript ist noch nie fehlerfrei durchgelaufen.",
  plain_automation_never_ok_may: "Meist stimmt ein Schritt nicht oder zeigt auf das Falsche.",
  plain_entity_device_missing_is: "Ein Eintrag gehört zu einem Gerät, das es nicht mehr gibt.",
  plain_entity_device_missing_may: "Das ist meist ein Rest von einem entfernten Gerät.",
  plain_entity_config_entry_missing_is: "Ein Eintrag gehört zu einer Integration, die es nicht mehr gibt.",
  plain_entity_config_entry_missing_may: "Das ist meist ein Rest von einer entfernten Integration.",
  plain_entity_state_missing_is: "Ein Eintrag ist angelegt, wird aber von nichts mit Leben gefüllt.",
  plain_entity_state_missing_may: "Meist ein Rest, oder die Einrichtung, die ihn anlegt, wurde geändert.",
  plain_entity_not_provided_is: "Ein Eintrag wird von seiner Integration nicht mehr geliefert.",
  plain_entity_not_provided_may: "Die Funktion wurde entfernt, umbenannt oder in der Einrichtung abgeschaltet.",
  plain_entity_possible_duplicate_is: "Etwas scheint doppelt vorhanden zu sein.",
  plain_entity_possible_duplicate_may: "Oft bleibt nach einem Neu-Einrichten der alte Eintrag übrig, während der neue läuft.",
  plain_automation_never_triggered_is: "Eine Automation hat noch nie ausgelöst.",
  plain_automation_never_triggered_may: "Sie ist neu, ihr Anlass kam noch nicht vor, oder der Auslöser stimmt nicht.",
  plain_automation_stale_is: "Eine Automation hat lange nicht mehr ausgelöst.",
  plain_automation_stale_may: "Sie wird vielleicht nicht mehr gebraucht, oder ihr Auslöser kommt nicht mehr vor.",
  plain_automation_disabled_long_is: "Eine Automation ist schon lange ausgeschaltet.",
  plain_automation_disabled_long_may: "Vielleicht wurde sie vergessen oder durch eine andere ersetzt.",
  plain_missing_is: "Etwas zeigt auf etwas, das es nicht mehr gibt.",
  plain_missing_may: "Gesucht wird {target}. Meist wurde es entfernt, ersetzt oder umbenannt.",
  plain_dead_is: "Ein Teil einer Automation oder eines Skripts kann nie greifen.",
  plain_dead_may: "Eine Bedingung widerspricht sich, oder davor steht etwas, das immer abbricht.",
});
// Every rule in everyday words: what is the matter, and what may be behind it. A test asks for both for each rule.
Object.assign(TEXT.en, {
  fcDetailsHead: "Details",
  plain_config_entry_not_loaded_is: "The integration cannot be set up.",
  plain_config_entry_not_loaded_may: "Usually the device or provider cannot be reached, or something no longer fits after an update.",
  plain_config_entry_reauth_is: "A service wants you to sign in again.",
  plain_config_entry_reauth_may: "The password or permission has expired or was changed at the provider.",
  plain_device_down_is: "A device does not answer.",
  plain_device_down_may: "Often it is unplugged, without power or off the network.",
  plain_entity_state_unavailable_is: "Something does not report.",
  plain_entity_state_unavailable_may: "The device behind it may be off, without power or out of reach.",
  plain_entity_state_unknown_is: "Something delivers no value.",
  plain_entity_state_unknown_may: "After a restart or in some states this is normal. If there should be a value, it does not arrive.",
  plain_entity_stale_is: "A sensor has not reported anything new for a long time.",
  plain_entity_stale_may: "The battery may be empty or the connection gone. Some sensors only report rarely.",
  plain_app_stopped_in_use_is: "An app is not running although it is needed.",
  plain_app_stopped_in_use_may: "It was stopped, crashed or does not start after an update.",
  plain_entity_missing_member_is: "A group or helper contains something that no longer exists.",
  plain_entity_missing_member_may: "It looks for {target}. Usually the device was replaced or renamed.",
  plain_config_entry_missing_attribute_is: "A setting uses a detail that is not there.",
  plain_config_entry_missing_attribute_may: "Usually the device or its integration changed with an update.",
  plain_automation_blocked_is: "An automation cannot be loaded.",
  plain_automation_blocked_may: "There is a fault in it, or it needs something that is missing.",
  plain_automation_goal_missed_is: "An automation does not reach what it should.",
  plain_automation_goal_missed_may: "It runs, but the expected result too often does not happen.",
  plain_automation_run_failing_is: "An automation or script often stops with an error.",
  plain_automation_run_failing_may: "A device in it cannot be reached, or a step no longer fits.",
  plain_automation_never_ok_is: "An automation or script has never run through without an error.",
  plain_automation_never_ok_may: "Usually a step is wrong or points at the wrong thing.",
  plain_entity_device_missing_is: "An entry belongs to a device that no longer exists.",
  plain_entity_device_missing_may: "This is usually left over from a removed device.",
  plain_entity_config_entry_missing_is: "An entry belongs to an integration that no longer exists.",
  plain_entity_config_entry_missing_may: "This is usually left over from a removed integration.",
  plain_entity_state_missing_is: "An entry exists, but nothing fills it with life.",
  plain_entity_state_missing_may: "Usually a leftover, or the setup that creates it was changed.",
  plain_entity_not_provided_is: "An entry is no longer delivered by its integration.",
  plain_entity_not_provided_may: "The function was removed, renamed or switched off in the setup.",
  plain_entity_possible_duplicate_is: "Something seems to exist twice.",
  plain_entity_possible_duplicate_may: "After setting up again the old entry often stays while the new one works.",
  plain_automation_never_triggered_is: "An automation has never been triggered.",
  plain_automation_never_triggered_may: "It is new, its occasion has not happened yet, or the trigger is wrong.",
  plain_automation_stale_is: "An automation has not been triggered for a long time.",
  plain_automation_stale_may: "It may no longer be needed, or its trigger no longer happens.",
  plain_automation_disabled_long_is: "An automation has been switched off for a long time.",
  plain_automation_disabled_long_may: "It may be forgotten or replaced by another one.",
  plain_missing_is: "Something points at something that no longer exists.",
  plain_missing_may: "It looks for {target}. Usually it was removed, replaced or renamed.",
  plain_dead_is: "A part of an automation or script can never take effect.",
  plain_dead_may: "A condition contradicts itself, or something before it always stops.",
});
Object.assign(TEXT.de, {
  fcAskHead: "{name}: {what}", fcUsedBy: "Genutzt von: {name}", fcUsedByN: "Genutzt von {n} Objekten", fcUsedNone: "von nichts genutzt",
  fcOwnPage: "Auf eigener Seite behandeln",
});
Object.assign(TEXT.en, {
  fcAskHead: "{name}: {what}", fcUsedBy: "Used by: {name}", fcUsedByN: "Used by {n} objects", fcUsedNone: "used by nothing",
  fcOwnPage: "Handle on its own page",
});
