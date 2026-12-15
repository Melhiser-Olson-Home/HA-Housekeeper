// BrokenCardsMixin: where a broken dashboard reference sits (tab and card instead of a raw path), the close names that
// do exist, and one row per card instead of one per reference. Mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  brokenView: "Tab „{view}“", brokenCard: "Karte {card}", brokenSection: "Abschnitt {n}", brokenMaybe: "Vielleicht: {ids}", brokenRuntimeScene: "Diese Szene legt eine Automation oder ein Skript selbst an (scene.create); sie existiert erst nach dem ersten Lauf und nach jedem Neustart wieder erst dann.",
  brokenCount: "{n} defekte Referenzen", brokenCardLabel: "Karte", brokenOrphanShort: "wirkt verwaist",
  brokenOrphanHint: "Die Karte {card} (Tab „{view}“) wirkt verwaist: {missing} von {total} Referenzen sind defekt. Prüfe, ob du sie ganz entfernen kannst, statt jede Zeile einzeln zu reparieren.",
  brokenOrphan: "Die Karte wirkt verwaist: {missing} von {total} Referenzen sind defekt. Prüfen, ob sie ganz entfernt werden kann, statt jede Zeile einzeln zu reparieren.",
});
Object.assign(TEXT.en, {
  brokenView: "Tab “{view}”", brokenCard: "Card {card}", brokenSection: "Section {n}", brokenMaybe: "Maybe: {ids}", brokenRuntimeScene: "An automation or script creates this scene itself (scene.create); it only exists after that action has run, and again only after the next run following a restart.",
  brokenCount: "{n} broken references", brokenCardLabel: "Card", brokenOrphanShort: "looks abandoned",
  brokenOrphanHint: "The card {card} (tab “{view}”) looks abandoned: {missing} of {total} references are broken. Check whether you can remove it as a whole instead of repairing each line.",
  brokenOrphan: "The card looks abandoned: {missing} of {total} references are broken. Check whether it can be removed as a whole instead of repairing each line.",
});
// An entity that is gone but still named in the settings of an integration: only the integration itself can change them.
Object.assign(TEXT.de, {
  settingsUses: "Benutzt {target} in den Einstellungen",
  settingsDeleted: "Gelöscht", settingsRenamed: "Umbenannt", settingsNow: "heißt jetzt {id}", settingsDeletedOn: "am {date}", settingsCameFrom: "kam von „{name}“", settingsGone: "gibt es nicht mehr", settingsPlace: "Steht in", settingsSpot: "Einstellung {key}", settingsSpotEntry: "{key}, {n}. Eintrag",
  fixWay_open_settings: "In der Integration ändern", fixWayHint_open_settings: "Dort eine andere Entität wählen.", fixWayHint_open_settings_new: "Dort {id} wählen.",
  settingsOpen: "Integration öffnen", settingsStep1: "Öffne die Integration und wähle bei „{name}“ Konfigurieren.", settingsStep2: "Wähle statt {old} eine Entität, die es gibt.", settingsStep2New: "Wähle statt {old} die Entität {id}.",
  settingsSimilar: "Ähnliche Namen: {ids}", settingsDone: "Geändert, neu prüfen",
  fcRecFixSettings: "Die Einstellungen einer Integration kann nur sie selbst ändern, Housekeeper schreibt dort nichts um.",
  causeSettingsGone: "Diese Integration benutzt in ihren Einstellungen {count} Entitäten, die es nicht mehr gibt.", causeSettingsGone1: "Diese Integration benutzt in ihren Einstellungen 1 Entität, die es nicht mehr gibt.",
  hintSettingsGone: "Öffne bei der Integration „Konfigurieren“ und wähle eine andere Entität.",
});
Object.assign(TEXT.en, {
  settingsUses: "Uses {target} in its settings",
  settingsDeleted: "Deleted", settingsRenamed: "Renamed", settingsNow: "is now called {id}", settingsDeletedOn: "on {date}", settingsCameFrom: "came from “{name}”", settingsGone: "no longer exists", settingsPlace: "Named in", settingsSpot: "Setting {key}", settingsSpotEntry: "{key}, entry {n}",
  fixWay_open_settings: "Change it in the integration", fixWayHint_open_settings: "Pick another entity there.", fixWayHint_open_settings_new: "Pick {id} there.",
  settingsOpen: "Open the integration", settingsStep1: "Open the integration and choose Configure at “{name}”.", settingsStep2: "Instead of {old}, pick an entity that exists.", settingsStep2New: "Instead of {old}, pick the entity {id}.",
  settingsSimilar: "Similar names: {ids}", settingsDone: "Changed, check again",
  fcRecFixSettings: "Only the integration itself can change its settings; Housekeeper rewrites nothing there.",
  causeSettingsGone: "This integration uses {count} entities in its settings that no longer exist.", causeSettingsGone1: "This integration uses 1 entity in its settings that no longer exists.",
  hintSettingsGone: "Open “Configure” at the integration and pick another entity.",
});

// A person with a device tracker that is gone.
Object.assign(TEXT.de, {
  missing_tracker: "Gerätetracker",
  trackerUses: "Benutzt {target} als Gerätetracker",
  trackerMissing: "Fehlt",
  trackerSince: "seit {date} durchgehend",
  fixWay_replace_tracker: "Tracker ersetzen",
  fixWayHint_replace_tracker: "Trägt bei der Person einen anderen Tracker ein, mit Vorschau.",
  fixWay_open_person: "Person in Home Assistant öffnen",
  fixWayHint_open_person: "Dort kannst du den Tracker selbst ändern oder entfernen.",
  fixWay_person_yaml: "In der YAML-Datei ändern",
  fixWayHint_person_yaml: "Dort trägst du den Tracker von Hand ein.",
  trackerStep1: "Öffne den Abschnitt person: in deiner Konfiguration.",
  trackerStep2: "Trage bei „{name}“ statt {old} einen Tracker ein, den es gibt, oder nimm ihn heraus.",
  trackerStep2New: "Trage bei „{name}“ statt {old} den Tracker {id} ein.",
  trackerStep3: "Lade die Personen in Home Assistant neu.",
  fcRecFixTracker: "Über diesen Tracker erkennt Home Assistant nicht mehr, ob die Person zu Hause ist.",
  fcRecFixTrackerYaml: "Diese Person ist in YAML angelegt, Housekeeper schreibt dort nichts um.",
  causeTrackerGone: "Diese Person benutzt {count} Gerätetracker, die es nicht mehr gibt.",
  causeTrackerGone1: "Diese Person benutzt 1 Gerätetracker, den es nicht mehr gibt.",
  hintTrackerGone: "Ersetze den Tracker oder nimm ihn bei der Person heraus.",
  plain_entity_missing_tracker_is: "Eine Person benutzt einen Gerätetracker, den es nicht mehr gibt.",
  plain_entity_missing_tracker_may: "Gesucht wird {target}. Meist wurde das Handy gewechselt oder der Tracker umbenannt.",
  source_person_yaml: "Person ist in YAML angelegt",
  reason_tracks_person: "Eine Person benutzt diesen Gerätetracker. Home Assistant nimmt ihn dort sonst ohne Hinweis heraus.",
});
Object.assign(TEXT.en, {
  missing_tracker: "Device tracker",
  trackerUses: "Uses {target} as a device tracker",
  trackerMissing: "Missing",
  trackerSince: "since {date} without a break",
  fixWay_replace_tracker: "Replace the tracker",
  fixWayHint_replace_tracker: "Enters another tracker for the person, with a preview.",
  fixWay_open_person: "Open the person in Home Assistant",
  fixWayHint_open_person: "There you can change or remove the tracker yourself.",
  fixWay_person_yaml: "Change it in the YAML file",
  fixWayHint_person_yaml: "There you enter the tracker by hand.",
  trackerStep1: "Open the section person: in your configuration.",
  trackerStep2: "At “{name}”, enter a tracker that exists instead of {old}, or take it out.",
  trackerStep2New: "At “{name}”, enter the tracker {id} instead of {old}.",
  trackerStep3: "Reload the persons in Home Assistant.",
  fcRecFixTracker: "Through this tracker Home Assistant can no longer tell whether the person is at home.",
  fcRecFixTrackerYaml: "This person is set up in YAML; Housekeeper rewrites nothing there.",
  causeTrackerGone: "This person uses {count} device trackers that no longer exist.",
  causeTrackerGone1: "This person uses 1 device tracker that no longer exists.",
  hintTrackerGone: "Replace the tracker or take it out of the person.",
  plain_entity_missing_tracker_is: "A person uses a device tracker that no longer exists.",
  plain_entity_missing_tracker_may: "It looks for {target}. Usually the phone was changed or the tracker was renamed.",
  source_person_yaml: "the person is set up in YAML",
  reason_tracks_person: "A person uses this device tracker. Home Assistant would otherwise take it out there without a notice.",
});

class BrokenCardsMixin {
  // What the scan knows of an entity that is gone from the settings of an integration (no helper); null for any other finding.
  settingsGone(f) {
    const e = f?.evidence?.[0];
    return e?.integration_settings ? e : null;
  }

  // What became of it: "is now called sensor.x" or "on 30 Nov 2026, came from “eltako”".
  settingsFate(e) {
    if (e.gone === "renamed") return this.t("settingsNow", { id: e.new_id });
    if (e.gone === "missing") return this.t("trackerSince", { date: this.formatDate(e.since) });
    return [e.deleted_at ? this.t("settingsDeletedOn", { date: this.formatDay(e.deleted_at) }) : "", e.platform ? this.t("settingsCameFrom", { name: e.platform }) : ""].filter(Boolean).join(", ") || this.t("settingsGone");
  }

  // "options/room_co2/3" as a person reads it: "Setting room_co2, entry 4" (the path counts from 0). A sub-entry starts with its title.
  settingsSpot(path) {
    const [root, ...rest] = String(path || "").split("/");
    if (!rest.length) return root;
    let key = "";
    for (const part of rest) key = /^\d+$/.test(part) && key ? this.t("settingsSpotEntry", { key, n: Number(part) + 1 }) : [key, part].filter(Boolean).join(" › ");
    const text = this.t("settingsSpot", { key });
    return ["data", "options"].includes(root) ? text : `${root} · ${text}`;
  }

  goneLabel(e) { return this.t({ renamed: "settingsRenamed", missing: "trackerMissing" }[e.gone] || "settingsDeleted"); }

  settingsState(e) { return `${this.goneLabel(e)}: ${this.settingsFate(e)}`; }

  // The same for a device tracker a person names although it is gone. A person from YAML is changed by hand.
  trackerGone(f) { return f?.rule_id === "entity.missing_tracker" ? f.evidence?.[0] || {} : null; }

  byHandGone(f) { return Boolean(this.settingsGone(f) || this.trackerGone(f)?.person_yaml); }

  trackerBody(f, e) {
    const name = this.findObject(this.findingKey(f))?.name || f.object_id;
    const steps = [this.t("trackerStep1"), this.t(e.gone === "renamed" ? "trackerStep2New" : "trackerStep2", { name, old: f.affected_object, id: e.new_id }), this.t("trackerStep3")];
    return `<ol class="setsteps">${steps.map(s => `<li>${this.esc(s)}</li>`).join("")}</ol>`;
  }

  // The steps by hand on the page Fix, with the look afterwards.
  settingsBody(f, e) {
    const name = this.findObject(this.findingKey(f))?.name || f.object_id;
    const similar = e.gone !== "renamed" && f.suggestions?.length ? `<p class="factnote">${this.esc(this.t("settingsSimilar", { ids: f.suggestions.join(", ") }))}</p>` : "";
    return `<ol class="setsteps"><li>${this.esc(this.t("settingsStep1", { name }))}</li><li>${this.esc(this.t(e.gone === "renamed" ? "settingsStep2New" : "settingsStep2", { old: f.affected_object, id: e.new_id }))}</li></ol>${similar}<div><button type="button" class="btn small" data-fix-self-done><ha-icon icon="mdi:check"></ha-icon>${this.t("settingsDone")}</button></div>`;
  }

  // Tab and card of a reference as text; inside a group the part below the card, because the card is the heading.
  placeText(f, inGroup = false) {
    const e = f.evidence?.[0], p = e?.place;
    if (this.cardGone(f)) return this.cardGoneText(e);
    if (this.choiceGone(f)) return this.choicePlaces(e).join(", ");
    if (this.looseGone(f)) return this.looseText(f, e);
    if (!p) return this.settingsGone(f) && !this.findTech() ? this.settingsSpot(e.location) : e?.location || "";
    if (inGroup && p.card_path && e.location.startsWith(`${p.card_path}/`)) return e.location.slice(p.card_path.length + 1);
    return this.placeParts(p).join(" · ");
  }

  placeParts(p) {
    return [p.view != null ? this.t("brokenView", { view: p.view }) : "",
      p.card ? `${this.t("brokenCard", { card: p.card })}${p.section ? ` (${this.t("brokenSection", { n: p.section })})` : ""}` : ""].filter(Boolean);
  }

  suggestText(f) {
    if (f.runtime_created) return this.t("brokenRuntimeScene");
    const gone = this.settingsGone(f) || this.trackerGone(f);
    if (gone) return this.settingsState(gone);
    return f.suggestions?.length ? this.t("brokenMaybe", { ids: f.suggestions.join(", ") }) : "";
  }

  // The same as HTML: each suggestion opens the replacement with the missing ID and this one filled in.
  suggestHtml(f) {
    if (f.runtime_created || this.settingsGone(f) || this.trackerGone(f) || !f.suggestions?.length || !f.affected_object) return this.esc(this.suggestText(f));
    const ids = f.suggestions.map(id => `<button type="button" class="linkbtn" data-act-replace="${this.esc(f.affected_object)}" data-repl-new="${this.esc(id)}">${this.esc(id)}</button>`);
    return this.t("brokenMaybe", { ids: ids.join(", ") });
  }

  // One entry per card for broken dashboard references with a known card; a card with a single one stays a plain row.
  groupBroken(list) {
    const groups = new Map(), out = [];
    for (const f of list) {
      const p = f.evidence?.[0]?.place;
      if (f.classification === "broken_reference" && f.rule_id.startsWith("dashboard.") && p?.card_path) {
        const id = `${f.object_id}|${p.card_path}`;
        let g = groups.get(id);
        if (!g) { g = { group: id, members: [] }; groups.set(id, g); out.push(g); }
        g.members.push(f);
      } else out.push(f);
    }
    return out.map(x => (x.members?.length === 1 ? x.members[0] : x));
  }

  // More than half of the card's references are gone (and at least two): the card itself is the problem.
  isOrphan(p) { return p.card_missing >= 2 && p.card_missing * 2 > p.card_refs; }

  // The diagnosis row of a card: one line for all its broken references instead of one each.
  brokenGroupRow(g) {
    const p = g.members[0].evidence[0].place;
    return this.check(this.t("brokenCardLabel"), "red", [...this.placeParts(p), this.t("brokenCount", { n: g.members.length })].join(" · "), this.t("missing"));
  }
}
