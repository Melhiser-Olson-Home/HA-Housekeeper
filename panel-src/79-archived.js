// ArchivedMixin: integrations and cards whose repository is archived although something still uses them: the line above the
// list of HACS, the block on the detail page and the opened row of the rule hacs_archived. Who uses them comes with the
// repositories (see archived.py), so the list and the rule always agree. Mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  compSumArchUsed: "archiviert, benutzt", hacsStateArchUsed: "Archiviert, in Verwendung",
  archHintOne: "1 archiviertes Repository wird noch benutzt", archHintMany: "{n} archivierte Repositories werden noch benutzt",
  archHintX: "Sie funktionieren weiter, werden aber nicht mehr gepflegt. Such dir in Ruhe einen Ersatz, bevor ein Update von Home Assistant sie stört.", archOnly: "Nur diese zeigen",
  archTitle: "Wird nicht mehr gepflegt", archWhat: "Das Repository ist archiviert. Es kommen keine Updates mehr, auch keine für neue Versionen von Home Assistant. Installiertes läuft vorerst weiter.",
  archRiskInt: "Nach einem Update von Home Assistant kann die Integration ausfallen, ohne dass sie noch jemand anpasst. Dann fehlen den Stellen, die sie benutzen, die Werte.",
  archRiskCard: "Nach einem Update von Home Assistant kann die Karte einen Fehler zeigen. Automationen sind davon nicht betroffen.",
  archNone: "Housekeeper findet keine Stelle, die es benutzt. Brauchst du es nicht mehr, kannst du es entfernen.", archNa: "Ob es noch benutzt wird, kann Housekeeper nicht feststellen.",
  archNext: "Ein Nachfolger steht oft in der Beschreibung des Repositorys. Housekeeper kennt ihn nicht.",
  archKnow: "Ist mir bekannt", archKnown: "Bekannt", archKnownNote: "Du hast das als bekannt vermerkt. Es zählt nicht mehr mit.", archUnknow: "Wieder melden", archUsers: "Wird benutzt von", archUsed: "verwendet",
});
Object.assign(TEXT.en, {
  compSumArchUsed: "archived, in use", hacsStateArchUsed: "Archived, in use",
  archHintOne: "1 archived repository is still in use", archHintMany: "{n} archived repositories are still in use",
  archHintX: "They keep working but are no longer maintained. Take your time to find a replacement before an update of Home Assistant breaks them.", archOnly: "Show only these",
  archTitle: "No longer maintained", archWhat: "The repository is archived. There will be no more updates, not even for new versions of Home Assistant. What is installed keeps running for now.",
  archRiskInt: "After an update of Home Assistant the integration can fail, and nobody will fix it. The places that use it then miss their values.",
  archRiskCard: "After an update of Home Assistant the card can show an error. Automations are not affected.",
  archNone: "Housekeeper finds no place that uses it. If you no longer need it, you can remove it.", archNa: "Housekeeper cannot tell whether it is still in use.",
  archNext: "A successor is often named in the description of the repository. Housekeeper does not know it.",
  archKnow: "I know about this", archKnown: "Known", archKnownNote: "You marked this as known. It no longer counts.", archUnknow: "Report again", archUsers: "Used by", archUsed: "used",
});

class ArchivedMixin {
  // Archived and used by something; `open` leaves out what the person marked as known.
  archUsed(r) { return Boolean(r?.archived && r.used_by?.length); }

  archOpen(r) { return this.archUsed(r) && !r.known; }

  archHint(rows) {
    const n = rows.filter(r => this.archOpen(r)).length;
    if (!n || this.lfList(this.lv?.hacsrepos?.f?.state).includes("archused")) return "";
    return `<div class="archhint"><div><strong>${n === 1 ? this.t("archHintOne") : this.t("archHintMany", { n: this.formatNumber(n) })}</strong><small>${this.t("archHintX")}</small></div><button type="button" class="btn" data-lf-set="hacsrepos|state|archused">${this.t("archOnly")}</button></div>`;
  }

  // "I know about this" or its way back; the key is the one of the rule, so both places follow.
  archKnowAttr(key, on) { return `data-arch-know="${this.esc(key)}" data-arch-value="${on ? 1 : 0}"`; }

  archMenu(r) {
    if (!this.archUsed(r) || !r.known_key) return null;
    return r.known ? ["mdi:eye-outline", "archUnknow", this.archKnowAttr(r.known_key, false)] : ["mdi:check", "archKnow", this.archKnowAttr(r.known_key, true)];
  }

  archGitHub(name) {
    return name ? `<a class="btn" href="${this.esc(`https://github.com/${name}`)}" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:github"></ha-icon>${this.t("intHacsGitHub")}</a>` : "";
  }

  // The block on top of the page of an integration or a repository; nothing while it is maintained.
  archCard(r) {
    if (!r?.archived) return "";
    const used = this.archUsed(r), card = r.category === "plugin";
    const text = [this.t("archWhat"), used ? this.t(card ? "archRiskCard" : "archRiskInt") : this.t(r.used_by ? "archNone" : "archNa"), ...(used ? [this.t("archNext")] : []), ...(r.known ? [this.t("archKnownNote")] : [])];
    const know = used && r.known_key ? `<button type="button" class="btn" ${this.archKnowAttr(r.known_key, !r.known)}>${this.t(r.known ? "archUnknow" : "archKnow")}</button>` : "";
    return `<section class="panel"><div class="panelhead"><h2>${this.t("archTitle")}</h2><span class="pill ${r.known ? "mute" : "warn"}">${this.t(r.known ? "archKnown" : "hacsStateArchived")}</span></div><div class="pad archtext">${text.map(x => `<p>${x}</p>`).join("")}<div class="actions">${this.archGitHub(r.full_name)}${r.used_by ? `<button type="button" class="btn" data-removal>${this.t("rmTitle")}</button>` : ""}${know}</div></div></section>`;
  }

  // The same for an integration: its repository is found in the list of HACS, which is read once when it is needed.
  archOfIntegration(item) {
    if (!item.hacs?.archived) return "";
    const rows = this.sysEnsure("hacs").data?.repositories || [];
    return this.archCard(rows.find(r => r.category === "integration" && r.domain === item.domain));
  }

  // A row of the rule: what it is and how many places use it, and folded open who they are.
  archPlaces(item) {
    const n = item.used_by.length, unit = item.category === "plugin" ? "usageDash" : "usagePlaces";
    return `${this.hacsKind(item)} · ${this.t("archUsed")} ${n === 1 ? this.t(`${unit}1`) : this.t(unit, { n: this.formatNumber(n) })}`;
  }

  archRuleDetail(item) {
    const users = item.used_by.map(key => this.findObject(key)).filter(Boolean);
    const list = users.length ? `<strong>${this.t("archUsers")}</strong>${users.slice(0, USAGE_SHOWN).map(o => this.usageRow(o, this.t(o.object_type))).join("")}${users.length > USAGE_SHOWN ? `<button type="button" class="link" data-object="${this.esc(this.objectKey(item))}">${this.t("usageAll", { n: this.formatNumber(users.length) })}</button>` : ""}` : "";
    const know = `<button type="button" class="btn" ${this.archKnowAttr(item.key, !item.ignored)}>${this.t(item.ignored ? "archUnknow" : "archKnow")}</button>`;
    return `${list}<div class="actions">${this.archGitHub(item.repository)}<button type="button" class="btn" data-arch-removal="${this.esc(this.objectKey(item))}">${this.t("rmTitle")}</button>${item.by === "label" || item.by === "rule" ? "" : know}</div>`;
  }

  async archKnowSet(key, on) {
    try { await this._hass.callWS({ type: "ha_housekeeper/ignore", finding_key: key, ignored: on, ...(on ? { kind: "ignore" } : {}) }); }
    catch (err) { this.toast(this.errText(err), true); return; }
    await Promise.all([this.sysLoad("hacs"), ...(this.policies ? [this.loadPolicies()] : [])]);
  }

  bindArchived(root) {
    root.querySelectorAll("[data-arch-know]").forEach(el => el.onclick = () => this.archKnowSet(el.dataset.archKnow, el.dataset.archValue === "1"));
    root.querySelectorAll("[data-arch-removal]").forEach(el => el.onclick = async () => {
      const item = this.findObject(el.dataset.archRemoval);
      if (!item) return;
      await this.openObject(item);
      this.detailTab = "removal"; this.render();
    });
  }
}
