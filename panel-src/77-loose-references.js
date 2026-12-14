// LooseReferencesMixin: findings about things that are no object of the installation: includes of the configuration that lead
// nowhere (yaml_structure.py), voice assistants with a part that is gone and voice commands on entities that are gone
// (assist_check.py). Their objects exist only with a finding and are left out of the inventory. Mixed in in 99-register.js.
Object.assign(TEXT.de, {
  config_file: "Konfigurationsdatei", assistant: "Sprachassistent", intent: "Sprachbefehl",
  missing_file: "Datei", missing_folder: "Ordner", missing_engine: "Bestandteil", missing_target: "Entität",
  looseTitle_missing_file: "Eingebundene Datei fehlt", looseTitle_missing_folder: "Eingebundener Ordner fehlt", looseTitle_missing_target: "Sprachbefehl nennt eine fehlende Entität",
  looseTitle_conversation: "Sprachassistent kann nicht antworten", looseTitle_stt: "Sprachassistent versteht nichts", looseTitle_tts: "Sprachassistent kann nicht sprechen", looseTitle_wake_word: "Aktivierungswort funktioniert nicht",
  loosePart_conversation: "Konversationsagent", loosePart_stt: "Sprache zu Text", loosePart_tts: "Text zu Sprache", loosePart_wake_word: "Aktivierungswort",
  looseState_missing: "fehlt", looseState_disabled: "deaktiviert", looseState_ok: "vorhanden", looseState_waiting: "gerade nicht geladen", looseState_unset: "nicht gesetzt",
  looseChain: "So eingebunden", looseLine: "Zeile {n}", looseWanted: "Gesucht unter", looseSimilar: "Ähnlicher Name", looseSimilarText: "{path} ist vorhanden. Groß- und Kleinschreibung zählt.",
  looseUsers: "Benutzt von", looseNoUsers: "Kein Gerät gefunden. Er kann trotzdem in der App gewählt sein.", loosePreferred: "bevorzugter Assistent", looseEntity: "Fehlende Entität",
  fixWay_restore_include: "Wiederherstellen oder umbenennen", fixWayHint_restore_include: "Was fehlt, wieder unter dem gesuchten Pfad anlegen.", looseRestore: "Es muss genau unter diesem Pfad liegen. Etwas Gelöschtes findest du vielleicht im letzten Backup.", looseCopy: "Pfad kopieren",
  fixWay_remove_include: "Zeile entfernen", fixWayHint_remove_include: "Wenn du den Inhalt nicht mehr brauchst: die Zeile aus der Konfiguration löschen.", looseRemove: "Lösche in {file} die Zeile {n}:",
  fixWay_choose_engine: "Anderen Bestandteil wählen", fixWayHint_choose_engine: "In Home Assistant den Sprachassistenten öffnen und neu auswählen, was fehlt.",
  fixWay_enable_engine: "Entität aktivieren", fixWayHint_enable_engine: "Die deaktivierte Entität in Home Assistant wieder einschalten.",
  fixWay_return_engine: "Integration wieder einrichten", fixWayHint_return_engine: "Bekommt der Bestandteil dieselbe Entitäts-ID, läuft der Sprachassistent wieder.",
  fixWay_edit_intent: "In der YAML-Konfiguration ersetzen", fixWayHint_edit_intent: "Der Sprachbefehl steht in deiner Konfiguration unter „intent_script“.", looseIntent1: "Trag beim Sprachbefehl „{name}“ die richtige Entität ein. Es gibt nicht mehr:", looseIntent2: "Lade in den Entwicklerwerkzeugen „Intent Script“ neu.",
  fcRecFix_missing_file: "Nach dem nächsten Neustart startet Home Assistant sonst nur im Wiederherstellungsmodus, ohne deine Automationen und Integrationen.",
  fcRecFix_missing_folder: "Home Assistant meldet das nicht: Es startet normal und lädt an dieser Stelle nichts.",
  fcRecFix_missing_engine: "Das behebt sich nicht von selbst: Dieser Bestandteil ist gelöscht oder deaktiviert.",
  fcRecFix_missing_target: "Dieser Schritt des Sprachbefehls bleibt ohne Wirkung, bis dort eine vorhandene Entität steht.",
  plain_config_file_missing_file_is: "Deine Konfiguration bindet eine Datei ein, die es nicht gibt.", plain_config_file_missing_file_may: "Gesucht wird {target}. Im Moment läuft Home Assistant noch, nach einem Neustart nur im Wiederherstellungsmodus.",
  plain_config_file_missing_folder_is: "Deine Konfiguration bindet einen Ordner ein, den es nicht gibt.", plain_config_file_missing_folder_may: "Gesucht wird {target}. Home Assistant startet normal, lädt an dieser Stelle aber nichts.",
  plain_assistant_missing_engine_is: "Einem Sprachassistenten fehlt ein Bestandteil.", plain_assistant_missing_engine_may: "Gesucht wird {target}. Anfragen, die ihn brauchen, enden mit einem Fehler.",
  plain_intent_missing_target_is: "Ein eigener Sprachbefehl nennt eine Entität, die es nicht mehr gibt.", plain_intent_missing_target_may: "Gesucht wird {target}. Vielleicht wurde sie umbenannt oder gelöscht.",
  impactFact_no_restart: "verhindert den nächsten normalen Start", impactFact_silent_gap: "ein Teil der Konfiguration wird nicht geladen", impactFact_voice_assistant: "Sprachassistent gestört", impactFact_voice_devices: "Sprachassistent gestört, Geräte: {n}", impactFact_voice_command: "eigener Sprachbefehl",
  pf_config_files: "Konfigurationsdateien", looseShow: "Ansehen", looseFileGone: "Datei fehlt: {name}", looseFolderGone: "Ordner fehlt: {name}", looseUnreadable: "Nicht lesbar: {name}", looseStops: "Home Assistant würde nur im Wiederherstellungsmodus starten.",
});
Object.assign(TEXT.en, {
  config_file: "Configuration file", assistant: "Voice assistant", intent: "Voice command",
  missing_file: "File", missing_folder: "Folder", missing_engine: "Part", missing_target: "Entity",
  looseTitle_missing_file: "Included file is missing", looseTitle_missing_folder: "Included folder is missing", looseTitle_missing_target: "Voice command names a missing entity",
  looseTitle_conversation: "Voice assistant cannot answer", looseTitle_stt: "Voice assistant understands nothing", looseTitle_tts: "Voice assistant cannot speak", looseTitle_wake_word: "Wake word does not work",
  loosePart_conversation: "Conversation agent", loosePart_stt: "Speech-to-text", loosePart_tts: "Text-to-speech", loosePart_wake_word: "Wake word",
  looseState_missing: "missing", looseState_disabled: "disabled", looseState_ok: "present", looseState_waiting: "not loaded right now", looseState_unset: "not set",
  looseChain: "Included like this", looseLine: "Line {n}", looseWanted: "Looked for at", looseSimilar: "Similar name", looseSimilarText: "{path} is there. Upper and lower case matter.",
  looseUsers: "Used by", looseNoUsers: "No device found. It may still be chosen in the app.", loosePreferred: "preferred assistant", looseEntity: "Missing entity",
  fixWay_restore_include: "Restore or rename it", fixWayHint_restore_include: "Put what is missing back at the path it is looked for.", looseRestore: "It has to be at exactly this path. You may find something deleted in the latest backup.", looseCopy: "Copy path",
  fixWay_remove_include: "Remove the line", fixWayHint_remove_include: "If you no longer need the content: delete the line from the configuration.", looseRemove: "In {file}, delete line {n}:",
  fixWay_choose_engine: "Choose another part", fixWayHint_choose_engine: "Open the voice assistant in Home Assistant and choose again what is missing.",
  fixWay_enable_engine: "Enable the entity", fixWayHint_enable_engine: "Switch the disabled entity on again in Home Assistant.",
  fixWay_return_engine: "Set up the integration again", fixWayHint_return_engine: "If the part gets the same entity ID, the voice assistant works again.",
  fixWay_edit_intent: "Replace it in the YAML configuration", fixWayHint_edit_intent: "The voice command is in your configuration under “intent_script”.", looseIntent1: "For the voice command “{name}”, enter the right entity. These no longer exist:", looseIntent2: "Reload “Intent Script” in the developer tools.",
  fcRecFix_missing_file: "Otherwise Home Assistant only starts in recovery mode after the next restart, without your automations and integrations.",
  fcRecFix_missing_folder: "Home Assistant does not report this: it starts normally and loads nothing in this place.",
  fcRecFix_missing_engine: "This does not fix itself: the part is deleted or disabled.",
  fcRecFix_missing_target: "This step of the voice command has no effect until an existing entity is named there.",
  plain_config_file_missing_file_is: "Your configuration includes a file that does not exist.", plain_config_file_missing_file_may: "It looks for {target}. Home Assistant still runs for now, after a restart only in recovery mode.",
  plain_config_file_missing_folder_is: "Your configuration includes a folder that does not exist.", plain_config_file_missing_folder_may: "It looks for {target}. Home Assistant starts normally but loads nothing in this place.",
  plain_assistant_missing_engine_is: "A part of a voice assistant is missing.", plain_assistant_missing_engine_may: "It looks for {target}. Requests that need it end with an error.",
  plain_intent_missing_target_is: "A voice command of your own names an entity that no longer exists.", plain_intent_missing_target_may: "It looks for {target}. It may have been renamed or deleted.",
  impactFact_no_restart: "prevents the next normal start", impactFact_silent_gap: "a part of the configuration is not loaded", impactFact_voice_assistant: "voice assistant disturbed", impactFact_voice_devices: "voice assistant disturbed, devices: {n}", impactFact_voice_command: "voice command of your own",
  pf_config_files: "Configuration files", looseShow: "View", looseFileGone: "File missing: {name}", looseFolderGone: "Folder missing: {name}", looseUnreadable: "Not readable: {name}", looseStops: "Home Assistant would only start in recovery mode.",
});

// Each rule with the way it recommends (fix_ways.py), and the types of objects that exist only with such a finding.
const LOOSE_RULES = { "config_file.missing_file": "restore_include", "config_file.missing_folder": "restore_include", "assistant.missing_engine": "choose_engine", "intent.missing_target": "edit_intent" };
const LOOSE_TYPES = ["config_file", "assistant", "intent"];

class LooseReferencesMixin {
  looseGone(f) { return LOOSE_RULES[f?.rule_id] ? f.evidence?.[0] || {} : null; }

  // Such an object has no page of its own: it opens its finding, of which there is one for each.
  looseOpen(obj) {
    const f = LOOSE_TYPES.includes(obj.object_type) && (this.data?.findings || []).find(x => this.findingKey(x) === this.objectKey(obj));
    if (f) this.openFix(f.key);
    return Boolean(f);
  }

  looseTitle(f) {
    const e = this.looseGone(f), rule = f.rule_id.split(".")[1];
    if (rule === "missing_engine" && !e.location) return this.t("plain_assistant_missing_engine_is"); // a past finding no longer says which part
    return this.t(`looseTitle_${rule === "missing_engine" ? e.location : rule}`);
  }

  // The second line of a row: the file and line, the part that is gone, or the place of the voice command.
  looseText(f, e) {
    if (f.rule_id.startsWith("config_file.")) return (e.chains || []).map(c => `${c.at(-1).file}, ${this.t("looseLine", { n: c.at(-1).line })}`).join(" · ");
    return f.rule_id === "assistant.missing_engine" ? `${this.t(`loosePart_${e.location}`)}: ${this.t(`looseState_${e.reason}`)}` : (e.entities || []).map(x => x.entity_id).join(", ");
  }

  // The line below the name in the list of the findings: what is wrong and where. The name is already the path or the command.
  looseLine(f) {
    const e = this.looseGone(f);
    return [this.looseTitle(f), f.rule_id === "assistant.missing_engine" ? f.affected_object : "", this.looseText(f, e)].filter(Boolean).join(" · ");
  }

  // Why it has its level: its one fact, as the general text speaks of automations and dashboards.
  looseReach(f) {
    const fact = this.looseGone(f) && f.impact_facts?.[0];
    const text = fact ? this.t(`impactFact_${fact.fact}`, { n: fact.n ?? "" }) : "";
    return text && text[0].toUpperCase() + text.slice(1);
  }

  // The line of an include as it stands in the file.
  looseInclude(step) { return `${step.key ? `${step.key}: ` : ""}${step.tag} ${step.target}`; }

  // The lines below the head of the page Fix.
  looseLines(f, e, line) {
    const code = text => `<code>${this.esc(text)}</code>`;
    if (f.rule_id.startsWith("config_file.")) return [
      line("file-tree-outline", this.t("looseChain"), (e.chains || []).flat().filter((s, i, all) => all.findIndex(x => x.file === s.file && x.line === s.line) === i).map(s => `${code(s.file)}, ${this.esc(this.t("looseLine", { n: s.line }))}: ${code(this.looseInclude(s))}`).join("<br>")),
      line("map-marker-outline", this.t("looseWanted"), code(e.full_path)),
      e.similar ? line("lightbulb-on-outline", this.t("looseSimilar"), this.esc(this.t("looseSimilarText", { path: e.similar }))) : "",
    ];
    const fate = e.platform || e.deleted_at ? ` · ${this.esc(this.settingsState(e))}` : "";
    if (f.rule_id === "intent.missing_target") return [...(e.entities || []).map(x => line("shape-outline", this.t("looseEntity"), `${code(x.entity_id)}${x.platform ? ` · ${this.esc(this.settingsState(x))}` : ""}`)), line("map-marker-outline", this.t("cardWhere"), code(e.location))];
    const tone = { missing: "red", disabled: "warn", ok: "ok" };
    const users = [...(e.devices || []), e.preferred ? this.t("loosePreferred") : ""].filter(Boolean);
    return [
      ...(e.parts || []).map(p => line({ conversation: "robot-outline", stt: "microphone-outline", tts: "volume-high", wake_word: "bell-ring-outline" }[p.part], this.t(`loosePart_${p.part}`),
        `<span class="pill ${tone[p.state] || "mute"}">${this.t(`looseState_${p.state}`)}</span>${p.engine ? ` ${code(p.engine)}` : ""}${p.engine === f.affected_object && p.part === e.location ? fate : ""}`)),
      line("devices", this.t("looseUsers"), this.esc(users.join(", ") || this.t("looseNoUsers"))),
    ];
  }

  // What to do by hand, beside the picked way.
  looseBody(slug, f, e) {
    const copy = (text, label) => `<div><button type="button" class="btn small" data-copy-id="${this.esc(text)}"><ha-icon icon="mdi:content-copy"></ha-icon>${this.t(label)}</button></div>`;
    if (slug === "edit_intent") return `<ol class="setsteps"><li>${this.esc(this.t("looseIntent1", { name: f.object_id }))} ${(e.entities || []).map(x => `<code>${this.esc(x.entity_id)}</code>`).join(", ")}</li><li>${this.esc(this.t("looseIntent2"))}</li></ol>${copy(f.affected_object, "copyId")}`;
    if (slug === "restore_include") return `<p class="factnote">${this.esc(this.t("looseRestore"))}</p><p><code>${this.esc(e.full_path)}</code></p>${copy(e.full_path || "", "looseCopy")}`;
    return (e.chains || []).map(c => c.at(-1)).map(last => `<p class="factnote">${this.esc(this.t("looseRemove", { file: last.file, n: last.line }))}</p><p><code>${this.esc(this.looseInclude(last))}</code></p>`).join("");
  }

  // The line "Configuration files" before an update: what is missing, and what that means for the next start.
  looseFilesText(items) {
    const key = { missing_file: "looseFileGone", missing_folder: "looseFolderGone", unreadable: "looseUnreadable" };
    const names = items.slice(0, 5).map(i => this.t(key[i.reason], { name: i.name })), more = items.length - names.length;
    if (more > 0) names.push(`+ ${this.formatNumber(more)}`);
    return this.esc(`${names.join(" · ")}${items.some(i => i.reason !== "missing_folder") ? ` · ${this.t("looseStops")}` : ""}`);
  }

  // The finding of the first of them, where the last scan has it already; a missing file goes before a folder.
  looseFinding(items) {
    const found = ["missing_file", "missing_folder"].flatMap(reason => items.filter(i => i.reason === reason))
      .map(i => (this.data?.findings || []).find(f => f.rule_id === `config_file.${i.reason}` && f.object_id === i.name));
    return found.find(Boolean) || null;
  }
}
