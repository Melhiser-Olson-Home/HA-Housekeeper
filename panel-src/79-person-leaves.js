// The checklist "Person leaves" on the page Persons & accounts: switch the account off, change what uses the person and
// the phones, delete last. Housekeeper reads the steps off the last scan and ticks them; accounts it never changes.
// Mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  plvMenu: "Person geht …", plvFor: "Person geht: {name}", plvHint: "In dieser Reihenfolge geht nichts unbemerkt kaputt. Housekeeper hakt ab, was erledigt ist, sobald du neu scannst.",
  plvLast: "Lösche das Konto erst zum Schluss. Mit dem Konto verschwindet aus Home Assistant auch: {list}.",
  plvOff: "Konto abschalten", plvOffTodo: "Schalte „Aktiv“ beim Benutzer aus. Anmeldung und Tokens wirken dann nicht mehr, die Handys bleiben eingetragen. Das lässt sich rückgängig machen.",
  plvOffDone: "{name} kann sich nicht mehr anmelden.", plvOffNone: "Die Person hat kein Konto.", plvOffOwner: "Das Konto des Besitzers lässt sich nicht abschalten oder löschen.", plvOffUnknown: "Housekeeper konnte die Konten nicht lesen.",
  plvUses: "Verwendungen ändern", plvUsesTodo: "Ersetze jede Stelle unten in der Liste oder entferne sie selbst.", plvUsesDone: "Der letzte Scan findet keine Verwendung mehr.", plvUsesMaybe: "Übrig sind nur unsichere Stellen. Sieh sie dir kurz an.",
  plvDelete: "Person und Konto löschen", plvDeleteWait: "Das machst du in Home Assistant, sobald Schritt 2 erledigt ist.", plvDeleteTodo: "Lösche in Home Assistant zuerst die Person, dann das Konto. Scanne danach neu.",
  plvDeleteYaml: "Nimm die Person in der YAML-Datei heraus und lösche dann das Konto. Scanne danach neu.", plvDeleteAccount: "Die Person ist gelöscht, das Konto gibt es noch.", plvDeletePerson: "Das Konto ist gelöscht, die Person gibt es noch.",
  plvDeleteOwner: "Lösche in Home Assistant nur die Person, das Konto des Besitzers bleibt.", plvDeleteDone: "Person und Konto sind gelöscht.",
  plvDone: "erledigt", plvOpen: "{n} offen", plvTodo: "offen", plvWaits: "wartet auf Schritt 2", plvNot: "entfällt", plvCheck: "prüfen",
  plvList: "Wo die Person noch verwendet wird", plvListHint: "Person, Handys und ihre Entitäten in Automationen, Skripten und Dashboards", plvColWhere: "Stelle", plvColWhat: "Benutzt", plvAll: "Benutzt: alle", plvKind_person: "Person", plvKind_notify: "Benachrichtigung", plvKind_entity: "Entität", plvKind_device: "Handy als Gerät",
  plvReplace: "Ersetzen …", plvUnsure: "unsicher", plvLimits: "Templates in YAML-Dateien, externe Programme und Node-RED sieht Housekeeper nicht. Prüfe sie selbst.", plvOpenPersons: "Personen öffnen",
});
Object.assign(TEXT.en, {
  plvMenu: "Person leaves …", plvFor: "Person leaves: {name}", plvHint: "In this order nothing breaks unnoticed. Housekeeper ticks off what is done as soon as you scan again.",
  plvLast: "Delete the account last. With the account, this also disappears from Home Assistant: {list}.",
  plvOff: "Switch off the account", plvOffTodo: "Switch off “Active” for the user. Login and tokens then no longer work, the phones stay listed. This can be undone.",
  plvOffDone: "{name} can no longer sign in.", plvOffNone: "The person has no account.", plvOffOwner: "The account of the owner cannot be switched off or deleted.", plvOffUnknown: "Housekeeper could not read the accounts.",
  plvUses: "Change the uses", plvUsesTodo: "Replace each place in the list below or remove it yourself.", plvUsesDone: "The last scan finds no more use.", plvUsesMaybe: "Only uncertain places are left. Have a quick look at them.",
  plvDelete: "Delete person and account", plvDeleteWait: "You do this in Home Assistant as soon as step 2 is done.", plvDeleteTodo: "In Home Assistant, delete the person first, then the account. Then scan again.",
  plvDeleteYaml: "Take the person out of the YAML file, then delete the account. Then scan again.", plvDeleteAccount: "The person is deleted, the account still exists.", plvDeletePerson: "The account is deleted, the person still exists.",
  plvDeleteOwner: "In Home Assistant, delete only the person; the account of the owner stays.", plvDeleteDone: "Person and account are deleted.",
  plvDone: "done", plvOpen: "{n} open", plvTodo: "open", plvWaits: "waits for step 2", plvNot: "not needed", plvCheck: "check",
  plvList: "Where the person is still used", plvListHint: "Person, phones and their entities in automations, scripts and dashboards", plvColWhere: "Place", plvColWhat: "Uses", plvAll: "Uses: all", plvKind_person: "Person", plvKind_notify: "Notification", plvKind_entity: "Entity", plvKind_device: "Phone as a device",
  plvReplace: "Replace …", plvUnsure: "uncertain", plvLimits: "Housekeeper does not see templates in YAML files, external programs and Node-RED. Check them yourself.", plvOpenPersons: "Open persons",
});

class PersonLeavesMixin {
  // What goes is noted at the start: once person and account are deleted, only this says what to look for.
  personLeavesStart(id) {
    const p = this.personRows(this.sysState("persons").data).find(x => x.id === id);
    if (!p) return;
    // Home Assistant deletes the phones signed in with the account; a tracker of a router or of another account stays.
    const phones = p.phones.filter(x => p.account_id && x.account_id === p.account_id), devices = new Set(phones.map(x => x.device_id).filter(Boolean));
    const entities = (this.data?.objects || []).filter(o => o.object_type === "entity" && devices.has(o.device_id)).map(o => o.object_id);
    this.personLeaves = {
      id, name: p.name, yaml: p.yaml, account_id: p.account_id, scan: this.data?.meta?.scanned_at || "",
      goes: [...phones.map(x => x.name), ...(p.tokens.length ? [this.tCount("persTokens", p.tokens.length)] : [])],
      targets: [["person", id], ...phones.filter(x => x.notify).map(x => ["notify", x.notify]), ...entities.map(e => ["entity", e]), ...[...devices].map(d => ["device", d])],
    };
    this.render();
  }

  // One row per place and thing it uses. The person itself goes too, so what it uses does not count.
  personLeavesUses() {
    const lv = this.personLeaves, rows = new Map();
    const add = (kind, target, source, sure) => {
      if (source === `entity:${lv.id}`) return;
      const key = `${source}|${target}`, known = rows.get(key);
      if (known) known.sure ||= sure; else rows.set(key, { id: key, kind, target, source, sure });
    };
    for (const [kind, target] of lv.targets) {
      if (kind === "notify") for (const source of this.data?.action_calls?.[target] || []) add(kind, target, source, true);
      else for (const e of this.edgesTo(`${kind === "device" ? "device" : "entity"}:${target}`)) if (USAGE_RELATIONS.includes(e.relation)) add(kind, target, e.source, (e.confidence || "certain") === "certain");
    }
    return [...rows.values()].map(u => { const object = this.findObject(u.source); return { ...u, object, name: object?.name || u.source.split(":").slice(1).join(":"), what: u.kind === "device" ? this.findObject(`device:${u.target}`)?.name || u.target : u.target }; });
  }

  personLeavesList(uses) {
    const kinds = [...new Set(uses.map(u => u.kind))];
    const type = u => this.t(this.isHelper(u.object || {}) || u.source.startsWith("config_entry:") ? "helperKind" : u.object?.object_type || u.source.split(":")[0]);
    const menu = u => [
      // A phone named as a device is the one thing no plan can replace.
      u.kind === "device" ? null : ["mdi:swap-horizontal", "plvReplace", u.kind === "notify" ? `data-leaves-call="${this.esc(u.target)}"` : `data-act-replace="${this.esc(u.target)}"`],
      ...(u.object ? this.objectRowMenu({ key: u.source }) : []),
    ].filter(Boolean);
    return this.sysList("personleaves", uses, {
      sort: "name", dir: "asc", tie: u => u.id, empty: "plvUsesDone",
      sorts: [{ key: "name", label: "plvColWhere", dir: "asc", get: u => u.name }, { key: "what", label: "plvColWhat", dir: "asc", get: u => `${u.kind} ${u.what}` }],
      filters: kinds.length > 1 ? [{ name: "kind", label: "plvColWhat", all: this.t("plvAll"), options: kinds.map(k => [k, this.t(`plvKind_${k}`)]) }] : [],
      filterFns: { kind: (u, v) => u.kind === v },
      text: u => `${u.name} ${u.source} ${u.what}`,
      columns: [
        { key: "name", label: "plvColWhere", cell: u => `<strong>${this.esc(u.name)}</strong><small class="u-dim u-block">${this.esc(type(u))}</small>` },
        { key: "what", label: "plvColWhat", cell: u => `${this.t(`plvKind_${u.kind}`)}${u.sure ? "" : ` <span class="pill warn">${this.t("plvUnsure")}</span>`}<small class="u-dim u-block">${this.esc(u.what)}</small>` },
        { key: "menu", label: "rowMenu", menu: true, narrow: true, sortable: false, cell: u => this.rowMenuHtml(menu(u)) },
      ],
    });
  }

  // A new scan may have ticked a step: accounts and persons are then read again.
  personLeavesRefresh() {
    const lv = this.personLeaves, scan = this.data?.meta?.scanned_at || "";
    if (lv.scan === scan) return;
    lv.scan = scan;
    setTimeout(() => this.sysLoad("persons"), 0);
  }

  personLeavesView(r) {
    this.personLeavesRefresh();
    const lv = this.personLeaves, uses = this.personLeavesUses(), sure = uses.filter(u => u.sure).length;
    const here = r.persons.some(p => p.entity_id === lv.id), unread = !r.accounts, user = (r.accounts || []).find(u => u.id === lv.account_id);
    const button = (path, label) => `<button class="btn" data-ha-path="${path}"><ha-icon icon="mdi:home-outline"></ha-icon>${this.t(label)}</button>`;
    const users = button("/config/users", "secOpenUsers"), persons = button("/config/person", "plvOpenPersons");
    const step = (n, title, text, pill, tone, buttons = "") => `<div class="row static leavestep"><span class="tile ${tone}">${tone === "ok" ? '<ha-icon icon="mdi:check"></ha-icon>' : n}</span><span class="row-text"><strong>${this.t(title)}</strong><small>${text}</small>${buttons ? `<span class="leavebtns">${buttons}</span>` : ""}</span><span class="pill ${tone}">${pill}</span></div>`;
    const off = !lv.account_id ? [this.t("plvOffNone"), this.t("plvNot"), "ok"]
      : unread ? [this.t("plvOffUnknown"), this.t("plvCheck"), "warn", users]
        : !user || !user.active ? [this.esc(this.t("plvOffDone", { name: lv.name })), this.t("plvDone"), "ok"]
          : user.owner ? [this.t("plvOffOwner"), this.t("plvNot"), "mute"]
            : [this.t("plvOffTodo"), this.t("plvTodo"), "warn", users];
    const change = sure ? [this.t("plvUsesTodo"), this.t("plvOpen", { n: this.formatNumber(uses.length) }), "warn"] : uses.length ? [this.t("plvUsesMaybe"), this.t("plvCheck"), "warn"] : [this.t("plvUsesDone"), this.t("plvDone"), "ok"];
    const account = Boolean(user && !user.owner) || (unread && Boolean(lv.account_id));
    const remove = !here && !account ? [this.t("plvDeleteDone"), this.t("plvDone"), "ok"]
      : sure ? [this.t("plvDeleteWait"), this.t("plvWaits"), "mute"]
        : [this.t(!here ? "plvDeleteAccount" : lv.yaml ? "plvDeleteYaml" : user?.owner ? "plvDeleteOwner" : lv.account_id && !account ? "plvDeletePerson" : "plvDeleteTodo"), this.t("plvTodo"), "warn", `${here && !lv.yaml ? persons : ""}${account ? users : ""}`];
    const warn = account && lv.goes.length ? this.notice("warn", this.t("plvLast", { list: lv.goes.join(", ") })) : "";
    const list = uses.length ? `<div class="panel"><div class="panelhead"><div><h2>${this.t("plvList")}</h2><p>${this.t("plvListHint")}</p></div></div>${this.personLeavesList(uses)}</div>` : "";
    return `<div class="stack"><div class="crumbs"><button class="btn" data-leaves-close><ha-icon icon="mdi:arrow-left"></ha-icon>${this.t("nphBack")}</button></div>${warn}
      <div class="panel"><div class="panelhead"><div><h2>${this.esc(this.t("plvFor", { name: lv.name }))}</h2><p>${this.t("plvHint")}</p></div></div>${step(1, "plvOff", ...off)}${step(2, "plvUses", ...change)}${step(3, "plvDelete", ...remove)}<p class="factnote pad">${this.t(this.noderedRead() ? "plvLimitsNr" : "plvLimits")}</p></div>${list}</div>`;
  }

  bindPersonLeaves(root) {
    root.querySelectorAll("[data-person-leaves]").forEach(el => el.onclick = ev => { ev.stopPropagation(); this.personLeavesStart(el.dataset.personLeaves); });
    root.querySelector("[data-leaves-close]")?.addEventListener("click", () => { this.personLeaves = null; this.render(); });
    root.querySelectorAll("[data-leaves-call]").forEach(el => el.onclick = () => this.startCleanup("replace_wizard", () => { this.rw = null; Object.assign(this.rwState(), { call: true, calls: [{ old: el.dataset.leavesCall, target: "" }] }); }));
  }
}
