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
  settingsDeleted: "Gelöscht", settingsRenamed: "Umbenannt", settingsNow: "heißt jetzt {id}", settingsDeletedOn: "am {date}", settingsCameFrom: "kam von „{name}“", settingsGone: "gibt es nicht mehr", settingsPlace: "Steht in",
  fixWay_open_settings: "In der Integration ändern", fixWayHint_open_settings: "Dort eine andere Entität wählen.", fixWayHint_open_settings_new: "Dort {id} wählen.",
  settingsOpen: "Integration öffnen", settingsStep1: "Öffne die Integration und wähle bei „{name}“ Konfigurieren.", settingsStep2: "Wähle statt {old} eine Entität, die es gibt.", settingsStep2New: "Wähle statt {old} die Entität {id}.",
  settingsSimilar: "Ähnliche Namen: {ids}", settingsDone: "Geändert, neu prüfen",
  fcRecFixSettings: "Die Einstellungen einer Integration kann nur sie selbst ändern, Housekeeper schreibt dort nichts um.",
  causeSettingsGone: "Diese Integration benutzt in ihren Einstellungen {count} Entitäten, die es nicht mehr gibt.", causeSettingsGone1: "Diese Integration benutzt in ihren Einstellungen 1 Entität, die es nicht mehr gibt.",
  hintSettingsGone: "Öffne bei der Integration „Konfigurieren“ und wähle eine andere Entität.",
});
Object.assign(TEXT.en, {
  settingsUses: "Uses {target} in its settings",
  settingsDeleted: "Deleted", settingsRenamed: "Renamed", settingsNow: "is now called {id}", settingsDeletedOn: "on {date}", settingsCameFrom: "came from “{name}”", settingsGone: "no longer exists", settingsPlace: "Named in",
  fixWay_open_settings: "Change it in the integration", fixWayHint_open_settings: "Pick another entity there.", fixWayHint_open_settings_new: "Pick {id} there.",
  settingsOpen: "Open the integration", settingsStep1: "Open the integration and choose Configure at “{name}”.", settingsStep2: "Instead of {old}, pick an entity that exists.", settingsStep2New: "Instead of {old}, pick the entity {id}.",
  settingsSimilar: "Similar names: {ids}", settingsDone: "Changed, check again",
  fcRecFixSettings: "Only the integration itself can change its settings; Housekeeper rewrites nothing there.",
  causeSettingsGone: "This integration uses {count} entities in its settings that no longer exist.", causeSettingsGone1: "This integration uses 1 entity in its settings that no longer exists.",
  hintSettingsGone: "Open “Configure” at the integration and pick another entity.",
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
    return [e.deleted_at ? this.t("settingsDeletedOn", { date: this.formatDay(e.deleted_at) }) : "", e.platform ? this.t("settingsCameFrom", { name: e.platform }) : ""].filter(Boolean).join(", ") || this.t("settingsGone");
  }

  settingsState(e) { return `${this.t(e.gone === "renamed" ? "settingsRenamed" : "settingsDeleted")}: ${this.settingsFate(e)}`; }

  // The steps by hand on the page Fix, with the look afterwards.
  settingsBody(f, e) {
    const name = this.findObject(this.findingKey(f))?.name || f.object_id;
    const similar = e.gone !== "renamed" && f.suggestions?.length ? `<p class="factnote">${this.esc(this.t("settingsSimilar", { ids: f.suggestions.join(", ") }))}</p>` : "";
    return `<ol class="setsteps"><li>${this.esc(this.t("settingsStep1", { name }))}</li><li>${this.esc(this.t(e.gone === "renamed" ? "settingsStep2New" : "settingsStep2", { old: f.affected_object, id: e.new_id }))}</li></ol>${similar}<div><button type="button" class="btn small" data-fix-self-done><ha-icon icon="mdi:check"></ha-icon>${this.t("settingsDone")}</button></div>`;
  }

  // Tab and card of a reference as text; inside a group the part below the card, because the card is the heading.
  placeText(f, inGroup = false) {
    const e = f.evidence?.[0], p = e?.place;
    if (!p) return e?.location || "";
    if (inGroup && p.card_path && e.location.startsWith(`${p.card_path}/`)) return e.location.slice(p.card_path.length + 1);
    return this.placeParts(p).join(" · ");
  }

  placeParts(p) {
    return [p.view != null ? this.t("brokenView", { view: p.view }) : "",
      p.card ? `${this.t("brokenCard", { card: p.card })}${p.section ? ` (${this.t("brokenSection", { n: p.section })})` : ""}` : ""].filter(Boolean);
  }

  suggestText(f) {
    if (f.runtime_created) return this.t("brokenRuntimeScene");
    const gone = this.settingsGone(f);
    if (gone) return this.settingsState(gone);
    return f.suggestions?.length ? this.t("brokenMaybe", { ids: f.suggestions.join(", ") }) : "";
  }

  // The same as HTML: each suggestion opens the replacement with the missing ID and this one filled in.
  suggestHtml(f) {
    if (f.runtime_created || this.settingsGone(f) || !f.suggestions?.length || !f.affected_object) return this.esc(this.suggestText(f));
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
