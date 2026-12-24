// PersonsMixin: the page "Persons & accounts" under Security. Who belongs to which account, phone and tracker, what to check
// about them, and the long-lived tokens. It only reads, and never says where somebody is or whether somebody is at home.
Object.assign(TEXT.de, {
  persons: "Personen & Konten",
  personsSubtitle: "Wer zu welchem Konto, Handy und Tracker gehört, mit Rolle, Zwei-Faktor und Langzeit-Tokens. Ohne Standorte. Liest nur.",
  persHint: "Personen, Konten, Handys und Tracker, ohne Standorte",
  persLoading: "Personen und Konten werden gelesen …",
  persTabHint: "Personen: {persons} · Konten ohne Person: {accounts}",
  persListHint: "Eine Zeile je Person oder Konto; aufgeklappt steht, was zusammengehört",
  persNone: "Keine Personen und Konten gefunden.",
  persFindNone: "Nichts Auffälliges bei Personen und Konten.",
  persFindT_tracker: "Tracker fehlt",
  persFindX_tracker: "Personen mit einem Tracker, den es nicht mehr gibt: {n}",
  persFindA_tracker: "Über einen fehlenden Tracker erkennt Home Assistant nicht, ob jemand zu Hause ist. Ersetzen geht über das Menü ⋮ der Zeile.",
  persFindT_account_gone: "Konto gibt es nicht mehr",
  persFindX_account_gone: "Personen mit einem gelöschten Konto: {n}",
  persFindA_account_gone: "Weise der Person in Home Assistant ein anderes Konto zu oder nimm es heraus. Bei Personen aus YAML änderst du user_id in der Datei; sonst lädt Home Assistant die Person beim nächsten Start nicht.",
  persFindT_account_off: "Konto abgeschaltet, Person noch benutzt",
  persFindX_account_off: "Personen mit abgeschaltetem Konto, die noch verwendet werden: {n}",
  persFindA_account_off: "Wohnt die Person nicht mehr hier, führt dich „Person geht“ im Menü ⋮ der Zeile. Lösche das Konto zuletzt, denn damit entfernt Home Assistant auch die Handys des Kontos.",
  persFindT_old_phone: "Altes Handy noch eingetragen",
  persFindX_old_phone: "Personen, bei denen ein Handy still ist und ein anderes sich meldet: {n}",
  persFindA_old_phone: "Nach einem Handywechsel bleibt das alte Handy bei der Person und in Benachrichtigungen stehen. „Neues Handy“ im Menü ⋮ der Zeile hilft beim Umstellen.",
  persFindT_silent: "Kein Handy meldet sich",
  persFindX_silent: "Personen, deren Tracker alle zu stillen Handys gehören: {n}",
  persFindA_silent: "Öffne die Companion App auf dem Handy und prüfe, ob sie noch angemeldet ist und Sensoren senden darf.",
  persFindT_views: "Ansicht nur für gelöschte Konten",
  persFindX_views: "Teile von Dashboards, die nur gelöschte Konten sehen dürfen: {n}",
  persFindA_views: "Diese Teile sieht niemand mehr. Ändere die Sichtbarkeit im Dashboard oder entferne sie.",
  persS_tracker: "Tracker fehlt",
  persS_account_gone: "Konto fehlt",
  persS_account_off: "Konto aus",
  persS_old_phone: "altes Handy",
  persS_silent: "still",
  persS_token: "altes Token",
  persS_ok: "in Ordnung",
  persFromUi: "Person aus der Oberfläche",
  persFromYaml: "Person aus YAML",
  persOnlyTokens: "nur Tokens, meldet sich nie an",
  persOnlyAccount: "Konto ohne Person",
  persGroupPersons: "Personen",
  persGroupAccounts: "Konten ohne Person",
  persColName: "Person",
  persColThings: "Handy und Tracker",
  persAllState: "Zustand: alle",
  persAllRole: "Rolle: alle",
  persNoAccount: "kein Konto",
  persNoPhone: "kein Handy",
  persPhones: "{n} Handys",
  persTrackers: "{n} Tracker",
  persTrackers1: "1 Tracker",
  persTokens: "{n} Langzeit-Tokens",
  persTokens1: "1 Langzeit-Token",
  persPhone: "Handy",
  persUsedIn: "Verwendet in",
  persNotify: "Benachrichtigung",
  persCallers: "Aufrufer: {n}",
  persP_ok: "meldet sich",
  persP_quiet: "still seit mindestens {n} Tagen",
  persP_off: "abgeschaltet",
  persP_unknown: "nicht beobachtet",
  persPresent: "vorhanden",
  persAccountUnknown: "Dieses Konto gibt es nicht mehr",
  persShowUses: "Verwendungen anzeigen",
  persShowTokens: "Langzeit-Tokens anzeigen",
  persMoved: "Konten und Langzeit-Tokens stehen unter",
  persFootnote: "Die Verbindungen sind belegt, nicht geraten: Eine Person nennt ihr Konto und ihre Tracker, die Companion App das Konto, mit dem sie angemeldet ist. „Still“ heißt: Kein beobachteter Sensor des Handys hat seit mindestens {days} Tagen etwas gemeldet; die Grenze stellst du unter Regeln & Ziele bei „Companion-App-Gerät meldet sich nicht mehr“ ein. „Nicht beobachtet“ heißt: Housekeeper kann es nicht sagen. Konten ohne Person sind kein Fehler, zum Beispiel für Geräte und Dienste; Konten, die Home Assistant für sich selbst anlegt, fehlen. Die letzte Anmeldung ist die jüngste Nutzung einer Anmeldung im Browser oder in der App, ohne Langzeit-Tokens. Housekeeper zeigt nie, wo jemand ist oder ob jemand zu Hause ist, und liest keine Tokens oder Adressen. Konten ändert nur Home Assistant.",
});
Object.assign(TEXT.en, {
  persons: "Persons & accounts",
  personsSubtitle: "Who belongs to which account, phone and tracker, with role, two-factor and long-lived tokens. No locations. Only reads.",
  persHint: "Persons, accounts, phones and trackers, without locations",
  persLoading: "Reading persons and accounts …",
  persTabHint: "Persons: {persons} · accounts without a person: {accounts}",
  persListHint: "One row per person or account; unfolded it shows what belongs together",
  persNone: "No persons and accounts found.",
  persFindNone: "Nothing unusual about persons and accounts.",
  persFindT_tracker: "Tracker missing",
  persFindX_tracker: "Persons with a tracker that no longer exists: {n}",
  persFindA_tracker: "Through a missing tracker Home Assistant cannot tell whether somebody is at home. Replace it through the menu ⋮ of the row.",
  persFindT_account_gone: "Account no longer exists",
  persFindX_account_gone: "Persons with a deleted account: {n}",
  persFindA_account_gone: "Give the person another account in Home Assistant or take it out. For persons from YAML, change user_id in the file; otherwise Home Assistant does not load the person at the next start.",
  persFindT_account_off: "Account switched off, person still used",
  persFindX_account_off: "Persons with a switched-off account that are still used: {n}",
  persFindA_account_off: "If the person no longer lives here, “Person leaves” in the menu ⋮ of the row guides you. Delete the account last, because Home Assistant then also removes the phones of the account.",
  persFindT_old_phone: "Old phone still listed",
  persFindX_old_phone: "Persons with one phone that is silent and another that reports: {n}",
  persFindA_old_phone: "After changing phones, the old one stays with the person and in notifications. “New phone” in the menu ⋮ of the row helps you move over.",
  persFindT_silent: "No phone reports",
  persFindX_silent: "Persons whose trackers all belong to silent phones: {n}",
  persFindA_silent: "Open the companion app on the phone and check that it is still signed in and may send sensors.",
  persFindT_views: "View only for deleted accounts",
  persFindX_views: "Parts of dashboards only deleted accounts may see: {n}",
  persFindA_views: "Nobody sees these parts any more. Change their visibility in the dashboard or remove them.",
  persS_tracker: "Tracker missing",
  persS_account_gone: "Account missing",
  persS_account_off: "Account off",
  persS_old_phone: "old phone",
  persS_silent: "silent",
  persS_token: "old token",
  persS_ok: "fine",
  persFromUi: "Person from the interface",
  persFromYaml: "Person from YAML",
  persOnlyTokens: "tokens only, never signs in",
  persOnlyAccount: "Account without a person",
  persGroupPersons: "Persons",
  persGroupAccounts: "Accounts without a person",
  persColName: "Person",
  persColThings: "Phone and tracker",
  persAllState: "State: all",
  persAllRole: "Role: all",
  persNoAccount: "no account",
  persNoPhone: "no phone",
  persPhones: "{n} phones",
  persTrackers: "{n} trackers",
  persTrackers1: "1 tracker",
  persTokens: "{n} long-lived tokens",
  persTokens1: "1 long-lived token",
  persPhone: "Phone",
  persUsedIn: "Used in",
  persNotify: "Notification",
  persCallers: "Callers: {n}",
  persP_ok: "reports",
  persP_quiet: "silent for at least {n} days",
  persP_off: "switched off",
  persP_unknown: "not watched",
  persPresent: "present",
  persAccountUnknown: "This account no longer exists",
  persShowUses: "Show uses",
  persShowTokens: "Show long-lived tokens",
  persMoved: "Accounts and long-lived tokens are under",
  persFootnote: "The links are proven, not guessed: a person names its account and its trackers, the companion app the account it is signed in with. “Silent” means no watched sensor of the phone has reported anything for at least {days} days; set the limit under Rules & goals at “Companion app device no longer reports”. “Not watched” means Housekeeper cannot say. Accounts without a person are no mistake, for example for devices and services; accounts Home Assistant makes for itself are left out. The last login is the latest use of a login in the browser or the app, without long-lived tokens. Housekeeper never shows where somebody is or whether somebody is at home, and reads no tokens or addresses. Only Home Assistant changes accounts.",
});

// What stands out about a person, the worst first, and the tone of its pill; the server finds the first five.
const PERSON_STATES = { tracker: "red", account_gone: "red", account_off: "warn", old_phone: "warn", silent: "warn", nomfa: "warn", inactive: "warn", token: "warn" };

class PersonsMixin {
  // One row per person, then one per account without a person, each with its account, phones and tokens.
  personRows(r) {
    const users = new Map((r.accounts || []).map(u => [u.id, u])), phones = new Map(r.phones.map(p => [p.entry_id, p])), taken = new Set(r.persons.map(p => p.account_id).filter(Boolean));
    const tokens = id => (r.tokens || []).filter(x => id && x.account_id === id);
    return [
      ...r.persons.map(p => ({ ...p, id: p.entity_id, person: true, user: users.get(p.account_id) || null, phones: p.phones.map(id => phones.get(id)).filter(Boolean), tokens: tokens(p.account_id) })),
      ...(r.accounts || []).filter(u => !taken.has(u.id)).map(u => ({ id: `user:${u.id}`, person: false, name: u.name, user: u, trackers: [], used: {}, flags: [], phones: r.phones.filter(p => p.account_id === u.id), tokens: tokens(u.id) })),
    ];
  }

  personStates(p) {
    const u = p.user;
    return [
      ...p.flags,
      ...(u?.active && u.admin && !u.mfa ? ["nomfa"] : []),
      ...(u?.inactive && (u.admin || u.token_count > 0) ? ["inactive"] : []),
      ...(p.tokens.some(x => x.old || !x.account_active) ? ["token"] : []),
    ];
  }

  personStateName(state) { return this.t(state === "nomfa" ? "secStateNoMfa" : state === "inactive" ? "secStateInactive" : `persS_${state}`); }

  personsView() {
    return this.sysFrame("persons", "persLoading", (r, head) => {
      if (this.phoneSwap) return this.phoneSwapView(r);
      if (this.personLeaves) return this.personLeavesView(r);
      const rows = this.personRows(r), persons = rows.filter(p => p.person), users = r.accounts || [], tokens = r.tokens || [];
      const admins = users.filter(u => u.active && u.admin), noMfa = admins.filter(u => !u.mfa), oldTokens = tokens.filter(x => x.old || !x.account_active);
      const flagged = flag => persons.filter(p => p.flags.includes(flag));
      const finds = [
        ...["tracker", "account_gone", "account_off", "old_phone", "silent"].map(kind => ({ kind, tone: PERSON_STATES[kind], list: flagged(kind), key: "persFind", body: list => this.personList(`persfind_${kind}`, list, true) })),
        { kind: "nomfa_out", tone: "red", list: noMfa.filter(u => !u.local_only), key: "secFind", body: list => this.secAccounts(list, "secfind_nomfa_out", true) },
        { kind: "nomfa", tone: "warn", list: noMfa.filter(u => u.local_only), key: "secFind", body: list => this.secAccounts(list, "secfind_nomfa", true) },
        { kind: "inactive", tone: "warn", list: users.filter(u => u.inactive && (u.admin || u.token_count > 0)), key: "secFind", body: list => this.secAccounts(list, "secfind_inactive", true) },
        { kind: "tokens", tone: "warn", list: oldTokens, key: "secFind", body: list => this.secTokens(list, "secfind_tokens", true) },
        { kind: "views", tone: "warn", list: r.hidden_views || [], key: "persFind", body: list => list.map(v => `<button class="row rel" data-object="${this.esc(`dashboard:${v.dashboard}`)}">${this.tile("dashboard", "warn")}<span class="row-text"><strong>${this.esc(v.view)}</strong><small>${this.esc(this.findObject(`dashboard:${v.dashboard}`)?.name || v.dashboard)}</small></span></button>`).join("") },
      ].filter(f => f.list.length);
      const red = finds.some(f => f.tone === "red");
      const tabs = [
        { id: "findings", icon: "mdi:shield-alert-outline", label: this.t("secTabFindings"), hint: this.t("secTabFindingsHint"), count: finds.length, tone: red ? "red" : finds.length ? "warn" : "ok" },
        { id: "people", icon: "mdi:account-group-outline", label: this.t("persons"), hint: this.t("persTabHint", { persons: this.formatNumber(persons.length), accounts: this.formatNumber(rows.length - persons.length) }), count: rows.length, tone: "ok" },
        ...(r.tokens ? [{ id: "tokens", icon: "mdi:key-chain-variant", label: this.t("secTabTokens"), hint: this.t("secSumTokensSub", { n: this.formatNumber(oldTokens.length) }), count: tokens.length, tone: oldTokens.length ? "warn" : "ok" }] : []),
      ];
      const open = this.viewTabOf("persons", tabs, finds.length ? "findings" : "people");
      const nav = this.navTiles("persons", tabs, open, this.t("persons"), true), note = { days: this.formatNumber(open === "tokens" ? r.token_days ?? 90 : r.quiet_days) };
      const panel = (title, hint, body, key) => `<div class="panel"><div class="panelhead"><div><h2>${this.t(title)}</h2><p>${this.t(hint)}</p></div></div>${body}${this.howCounted(key, note)}</div>`;
      if (open === "tokens") return `<div class="stack">${head}${nav}${panel("secTabTokens", "secTokHint", this.secTokens(tokens), "secTokFootnote")}</div>`;
      if (open === "people") return `<div class="stack">${head}${nav}${panel("persons", "persListHint", this.personList("persons", rows), "persFootnote")}</div>`;
      const folds = finds.map(f => this.fold(`pers_${f.kind}`, { tone: f.tone, title: this.t(`${f.key}T_${f.kind}`), sub: this.t(`${f.key}X_${f.kind}`, { n: this.formatNumber(f.list.length), admins: this.formatNumber(admins.length) }), pill: this.t("expoWarn") }, `<p class="factnote foldadvice">${this.t(`${f.key}A_${f.kind}`)}</p>${f.body(f.list)}`, false)).join("");
      const body = finds.length ? `<h3 class="expohd">${this.t("expoToCheck")}</h3>${folds}` : `<div class="emptymsg"><ha-icon icon="mdi:check-circle-outline"></ha-icon>${this.t("persFindNone")}</div>`;
      return `<div class="stack">${head}${nav}<div class="panel">${body}${this.howCounted("persFootnote", note)}</div></div>`;
    });
  }

  personList(id, rows, bare = false) {
    const roles = p => (p.user ? this.accountRoles(p.user) : []), states = p => this.personStates(p), all = [...Object.keys(PERSON_STATES), "ok"];
    const fold = p => `per:${id}:${p.id}`, isOpen = p => this.foldOpen(fold(p), false);
    const origin = p => this.t(p.person ? (p.yaml ? "persFromYaml" : "persFromUi") : !p.user.logins && p.user.token_count ? "persOnlyTokens" : "persOnlyAccount");
    const things = p => [
      p.phones.length > 1 ? this.t("persPhones", { n: this.formatNumber(p.phones.length) }) : p.phones[0]?.name || this.t("persNoPhone"),
      p.trackers.length ? this.tCount("persTrackers", p.trackers.length) : "", !p.person && p.tokens.length ? this.tCount("persTokens", p.tokens.length) : "",
    ].filter(Boolean);
    const columns = [
      { key: "name", label: "persColName", cell: p => `<div class="statcell">${this.expandBtn("data-inc-more", fold(p), isOpen(p), this.t(isOpen(p) ? "incClose" : "incOpen"))}<ha-icon class="incicon" icon="${p.person ? "mdi:account-outline" : "mdi:account-key-outline"}"></ha-icon><div><strong>${this.esc(p.name)}</strong><small class="u-dim u-block">${this.esc(origin(p))}</small></div></div>` },
      { key: "account", label: "secColAccount", sortable: false, cell: p => (p.user ? `${this.accPills(roles(p))}<small class="u-dim u-block">${this.esc(this.t("secColMfa"))}: ${this.t(p.user.mfa ? "secMfaOn" : "secMfaOff")}</small>` : `<span class="muted">${this.t(p.account_id ? "persAccountUnknown" : "persNoAccount")}</span>`) },
      { key: "things", label: "persColThings", sortable: false, cell: p => { const [first, ...rest] = things(p); return `${this.esc(first)}${rest.length ? `<small class="u-dim u-block">${this.esc(rest.join(" · "))}</small>` : ""}`; } },
      { key: "state", label: "sortStatus", dir: "asc", cell: p => states(p).map(s => `<span class="pill ${PERSON_STATES[s]}">${this.esc(this.personStateName(s))}</span>`).join(" ") || `<span class="pill ok">${this.t("persS_ok")}</span>` },
      { key: "menu", label: "rowMenu", menu: true, narrow: true, sortable: false, cell: p => this.rowMenuHtml(this.personMenu(p)) },
    ];
    const groups = !bare && rows.some(p => p.person) && rows.some(p => !p.person);
    return this.sysList(id, rows, {
      sort: "name", dir: "asc", cls: "acc", tie: p => p.id, bare,
      rank: p => (p.person ? 0 : 1),
      before: groups ? (p, cols, i, page) => (i && page[i - 1].person === p.person ? "" : `<tr class="static daygroup"><td colspan="${cols}">${this.t(p.person ? "persGroupPersons" : "persGroupAccounts")}</td></tr>`) : null,
      after: p => (isOpen(p) ? `<tr class="static remhist"><td colspan="${columns.length}"><div class="incdetail perchain">${this.personChain(p)}</div></td></tr>` : ""),
      sorts: [{ key: "name", label: "persColName", dir: "asc", get: p => p.name }, { key: "state", label: "sortStatus", dir: "asc", get: p => all.indexOf(states(p)[0] || "ok") }],
      filters: [
        { name: "state", label: "sortStatus", all: this.t("persAllState"), options: all.map(s => [s, this.personStateName(s)]) },
        { name: "role", label: "secColRole", all: this.t("persAllRole"), options: [["admin", this.t("secRoleAdmin")], ["user", this.t("secRoleUser")], ["none", this.t("persNoAccount")]] },
      ],
      filterFns: { state: (p, v) => (v === "ok" ? !states(p).length : states(p).includes(v)), role: (p, v) => (p.user ? (p.user.admin ? "admin" : "user") : "none") === v },
      text: p => [p.name, p.id, p.user?.name, ...roles(p), ...p.phones.map(x => x.name), ...p.trackers.map(x => x.entity_id)].join(" "), empty: "persNone",
      rowAttrs: p => `data-inc-row="${this.esc(fold(p))}" tabindex="0" role="button" aria-expanded="${isOpen(p)}"`, columns,
      exportName: bare ? undefined : "persons-accounts", header: [this.t("persColName"), this.t("secColAccount"), this.t("secColRole"), this.t("secColMfa"), this.t("secColLogin"), this.t("persPhone"), this.t("missing_tracker"), this.t("sortStatus")],
      rows: p => [p.name, p.user?.name || "", roles(p).join("; "), p.user ? this.t(p.user.mfa ? "secMfaOn" : "secMfaOff") : "", p.user?.last_login || "", p.phones.map(x => x.name).join("; "), p.trackers.map(x => x.entity_id).join("; "), states(p).map(s => this.personStateName(s)).join("; ") || this.t("persS_ok")],
    });
  }

  personMenu(p) {
    const users = ["mdi:home-outline", "secOpenUsers", 'data-ha-path="/config/users"'], known = p.person && this.findObject(`entity:${p.id}`), key = this.esc(`entity:${p.id}`);
    const tracker = p.trackers.find(x => x.finding && this.findingByKey(x.finding));
    return [
      tracker ? ["mdi:wrench-outline", this.byHandGone(this.findingByKey(tracker.finding)) ? "fixWay_person_yaml" : "fixWay_replace_tracker", `data-fix-open="${this.esc(tracker.finding)}"`] : null,
      this.phoneSwapFits(p) ? ["mdi:cellphone-arrow-down", "nphMenu", `data-phone-swap="${this.esc(p.id)}"`] : null,
      p.person ? ["mdi:account-arrow-right-outline", "plvMenu", `data-person-leaves="${this.esc(p.id)}"`] : null,
      known ? ["mdi:open-in-new", "polOpenObject", `data-object="${key}"`] : null,
      known && Object.keys(p.used).length ? ["mdi:source-fork", "persShowUses", `data-graph-open="${key}"`] : null,
      p.tokens.length ? ["mdi:key-chain-variant", "persShowTokens", 'data-view-tab="persons|tokens"'] : null,
      p.person ? ["mdi:home-outline", "fixWay_open_person", 'data-ha-path="/config/person"'] : null,
      p.user ? users : null,
    ].filter(Boolean);
  }

  // Unfolded: the account, each phone and tracker with its state, the tokens, and what uses the person. Never where somebody is.
  personChain(p) {
    const line = (label, title, sub, pill = "", tone = "mute") => `<div class="row static"><span class="row-text"><strong>${this.esc(label)}: ${title}</strong>${sub ? `<small>${sub}</small>` : ""}</span>${pill ? `<span class="pill ${tone}">${this.esc(pill)}</span>` : ""}</div>`;
    const u = p.user, login = u && (!u.logins && u.token_count ? this.t("secLoginTokens") : u.last_login ? this.formatDate(u.last_login) : this.t("secLoginNever"));
    const account = u
      ? line(this.t("secColAccount"), this.esc(u.name), this.esc([...this.accountRoles(u), `${this.t("secColMfa")}: ${this.t(u.mfa ? "secMfaOn" : "secMfaOff")}`, `${this.t("secColLogin")}: ${login}`].join(" · ")), u.active ? "" : this.t("secRoleOff"), "warn")
      : line(this.t("secColAccount"), this.t(p.account_id ? "persAccountUnknown" : "persNoAccount"), "", p.account_id ? this.t("missing") : "", "red");
    const name = x => (x.device_id && this.findObject(`device:${x.device_id}`) ? `<button class="link" data-object="${this.esc(`device:${x.device_id}`)}">${this.esc(x.name)}</button>` : this.esc(x.name));
    const phones = p.phones.map(x => line(this.t("persPhone"), name(x), x.notify ? this.esc([`${this.t("persNotify")}: ${x.notify}`, x.notify_used ? this.t("persCallers", { n: this.formatNumber(x.notify_used) }) : ""].filter(Boolean).join(" · ")) : "", this.t(`persP_${x.state}`, { n: this.formatNumber(x.days || 0) }), { ok: "ok", quiet: "warn" }[x.state] || "mute")).join("");
    const trackers = p.trackers.map(x => {
      const f = x.finding && this.findingByKey(x.finding);
      return line(this.t("missing_tracker"), this.esc(x.entity_id), f ? this.esc(this.suggestText(f)) : "", this.t(x.present ? "persPresent" : "missing"), x.present ? "ok" : f ? "red" : "warn");
    }).join("");
    const tokens = p.tokens.map(x => line(this.t("secColToken"), this.esc(x.name), "", this.t("secTokDays", { n: this.formatNumber(x.days) }), x.old || !x.account_active ? "warn" : "mute")).join("");
    const used = Object.keys(p.used).length ? line(this.t("persUsedIn"), this.esc(this.stormUsedText(p.used)), "") : "";
    return account + phones + trackers + tokens + used;
  }
}
