// CardResourcesMixin: takes dashboard resources out that load nothing any more: picks and the three dots in the list of the
// custom cards (Storage & system), and the rows of the plan (kind remove_resource, see card_resources.py). Mixed in by 99-register.js.
Object.assign(TEXT.de, {
  polRule_resource_dead: "Karten-Ressource ohne Nutzen", polDesc_resource_dead: "Ein Eintrag in den Dashboard-Ressourcen bringt nichts mehr: Die Datei fehlt, sie ist doppelt eingetragen, oder kein Dashboard benutzt eine Karte daraus. Externe Adressen und unbenutzte Karten aus HACS bleiben außen vor. Braucht ein Dashboard die fehlende Datei, ist das ein Befund.",
  resDead_missing: "Datei fehlt", resDead_double: "doppelt eingetragen", resDead_unused: "von keinem Dashboard benutzt", resShowList: "In der Liste zeigen",
  resDouble: "doppelt", resDoubleHint: "Dieselbe Datei ist weiter unten noch einmal eingetragen: {url}", resRemove: "Eintrag entfernen …", resRemoveOff: "Eintrag entfernen", resCopy: "Adresse kopieren",
  resPickNote: "Ein Kästchen haben nur Einträge, die Housekeeper entfernen kann. Den Grund bei den übrigen nennt das Menü der Zeile.",
  resYamlNote: "Die Ressourcen stehen in deiner YAML-Konfiguration. Housekeeper zeigt sie nur; entferne tote Einträge dort von Hand.",
  resGone: "Die Datei gibt es nicht mehr.", resStays: "Dieselbe Datei ist noch einmal eingetragen: {url} bleibt.", resAck: "Geprüft, trotzdem entfernen", resAgain: "Karte neu herunterladen",
  reason_resource_in_use: "Ein Dashboard benutzt die Karte noch. Sie ist dort schon jetzt defekt.",
  reason_resource_unused: "Kein Dashboard benutzt eine Karte aus dieser Datei. Erweiterungen, die andere Karten verändern, erkennt Housekeeper nicht immer. Die Datei bleibt liegen.",
  reason_resource_dashboards_unread: "Nicht alle Dashboards ließen sich lesen. Eines davon könnte die Karte benutzen.",
  reason_resource_yaml: "Steht in der YAML-Konfiguration und lässt sich nur dort ändern.", reason_resource_external: "Externe Adresse: Housekeeper kann sie nicht prüfen.",
  reason_resource_marketplace: "Kommt aus HACS: Entferne die Karte dort, dann gehen Datei und Eintrag zusammen.", reason_resource_used: "Wird benutzt.",
  reason_resource_unknown: "Welche Karten die Datei mitbringt, lässt sich nicht erkennen.",
  check_resource_gone: "Eintrag ist entfernt", actKind_remove_resource: "Karten-Ressource entfernt", undo_relisted: "wieder eingetragen", sim_resource_removed: "{count} Einträge verschwinden aus den Dashboard-Ressourcen",
  goneKind_remove_resource: "Karten-Ressource entfernt", goneGroup_resource: "Karten-Ressourcen",
  confirmedSummaryResource: "{count} Einträge werden aus den Dashboard-Ressourcen entfernt. Dateien bleiben liegen. Offene Dashboards merken es nach dem Neuladen im Browser. Rückgängig trägt die Adressen wieder ein, am Ende der Liste.",
  confirmedSummaryResource1: "1 Eintrag wird aus den Dashboard-Ressourcen entfernt. Die Datei bleibt liegen. Offene Dashboards merken es nach dem Neuladen im Browser. Rückgängig trägt die Adresse wieder ein, am Ende der Liste.",
});
Object.assign(TEXT.en, {
  polRule_resource_dead: "Card resource without use", polDesc_resource_dead: "An entry in the dashboard resources no longer does anything: the file is missing, it is listed twice, or no dashboard uses a card from it. External addresses and unused cards from HACS are left out. If a dashboard needs the missing file, that is a finding.",
  resDead_missing: "file missing", resDead_double: "listed twice", resDead_unused: "used by no dashboard", resShowList: "Show in the list",
  resDouble: "duplicate", resDoubleHint: "The same file is listed again further down: {url}", resRemove: "Remove entry …", resRemoveOff: "Remove entry", resCopy: "Copy address",
  resPickNote: "Only entries that Housekeeper can remove have a checkbox. The menu of the row gives the reason for the others.",
  resYamlNote: "The resources are in your YAML configuration. Housekeeper only shows them; remove dead entries there by hand.",
  resGone: "The file no longer exists.", resStays: "The same file is listed a second time: {url} stays.", resAck: "Checked, remove anyway", resAgain: "Download the card again",
  reason_resource_in_use: "A dashboard still uses the card. It is already broken there.",
  reason_resource_unused: "No dashboard uses a card from this file. Housekeeper does not always recognise extensions that change other cards. The file stays.",
  reason_resource_dashboards_unread: "Not every dashboard could be read. One of them may use the card.",
  reason_resource_yaml: "It is in the YAML configuration and can only be changed there.", reason_resource_external: "External address: Housekeeper cannot check it.",
  reason_resource_marketplace: "Comes from HACS: remove the card there, then the file and the entry go together.", reason_resource_used: "In use.",
  reason_resource_unknown: "Which cards the file brings cannot be recognised.",
  check_resource_gone: "Entry is removed", actKind_remove_resource: "Card resource removed", undo_relisted: "listed again", sim_resource_removed: "{count} entries leave the dashboard resources",
  goneKind_remove_resource: "Card resource removed", goneGroup_resource: "Card resources",
  confirmedSummaryResource: "{count} entries are removed from the dashboard resources. Files stay. Open dashboards notice it after reloading the browser. Undo lists the addresses again, at the end of the list.",
  confirmedSummaryResource1: "1 entry is removed from the dashboard resources. The file stays. Open dashboards notice it after reloading the browser. Undo lists the address again, at the end of the list.",
});

class CardResourcesMixin {
  // Whether a plan can take the entry out; the backend names the reasons, and these only ask for a look.
  resRemovable(c) { return Boolean(c.id) && Array.isArray(c.reasons) && c.reasons.every(r => ["resource_in_use", "resource_unused", "resource_dashboards_unread"].includes(r)) && Boolean(c.stays || c.status === "missing" || c.status === "unused"); }

  resState(c) { return c.stays ? "double" : c.status; }

  resRowMenu(c) {
    const repo = this.cardRepo({ file: c.url }), why = (c.reasons || []).map(r => this.t(`reason_${r}`)).join(" ");
    return this.rowMenuHtml([
      this.resRemovable(c) ? ["mdi:delete-outline", "resRemove", `data-res-one="${this.esc(c.id)}"`] : ["mdi:delete-off-outline", "resRemoveOff", "disabled", false, why],
      ...(repo?.id ? [["mdi:store-outline", "cardStoreOpen", `data-ha-path="${this.esc(`/hacs/repository/${encodeURIComponent(repo.id)}`)}"`]] : []),
      ["mdi:content-copy", "resCopy", `data-copy-id="${this.esc(c.url)}"`],
    ]);
  }

  // The column with the boxes; nothing while Home Assistant reads the resources from YAML.
  resPickColumn() {
    const sel = (this.resSel ||= new Set());
    const head = rows => {
      const ids = (rows || []).filter(c => this.resRemovable(c)).map(c => c.id), n = ids.filter(id => sel.has(id)).length;
      return ids.length ? `<input type="checkbox" class="selbox" data-res-page="${this.esc(ids.join(","))}" ${n === ids.length ? "checked" : ""} ${n && n < ids.length ? "data-partial" : ""} aria-label="${this.esc(this.t("selectPage"))}">` : "";
    };
    return { key: "sel", label: "selectPage", narrow: true, sortable: false, allBox: head, cell: c => (this.resRemovable(c) ? `<input type="checkbox" class="selbox" data-res-sel="${this.esc(c.id)}" ${sel.has(c.id) ? "checked" : ""} aria-label="${this.esc(c.url)}">` : "") };
  }

  // Picks of entries that are gone or can no longer go are dropped.
  resPicked(cards) {
    const open = new Set(cards.filter(c => this.resRemovable(c)).map(c => c.id));
    this.resSel = new Set([...(this.resSel || [])].filter(id => open.has(id)));
    return this.resSel.size;
  }

  resPickBar(cards) {
    const n = this.resPicked(cards);
    if (!n) return "";
    return `<div class="toolbar pickbar">${this.selTools("syscards", n, "data-res-clear")}<span class="toolgap"></span><button class="btn primary" data-res-plan ${this.planBusy ? "disabled" : ""}>${this.planBusy ? this.t("planCreating") : this.t("createPlan", { count: n })}</button></div>`;
  }

  async resPlan(ids) {
    try {
      if (!await this.newPlan(this.capIds(ids).map(object_id => ({ kind: "remove_resource", object_id })))) return;
      this.resSel = new Set();
    } catch (err) { this.failed(err); }
    this.render();
  }

  // An entry that needs a look runs only with its own tick, unlike the other plans, where the dialog is the answer.
  resWaits(a) { return a.kind === "remove_resource" && a.verdict === "review" && !this.ack?.has(a.object_id); }

  // The second line of a plan row: the address and why the entry is dead.
  resPlanSub(a) { return [a.url, a.stays ? this.t("resStays", { url: a.stays }) : a.res_status === "missing" ? this.t("resGone") : ""].filter(Boolean).join(" · "); }

  resPlanExtra(plan, a) {
    if (a.kind !== "remove_resource" || a.verdict !== "review" || !this.isOpenPreview(plan)) return "";
    const repo = a.res_status === "missing" ? this.cardRepo({ file: a.url }) : null;
    const again = repo?.id ? `<button type="button" class="linkbtn" data-ha-path="${this.esc(`/hacs/repository/${encodeURIComponent(repo.id)}`)}">${this.t("resAgain")}</button>` : "";
    return `<label class="resack"><input type="checkbox" class="selbox" data-res-ack="${this.esc(a.object_id)}" ${this.resWaits(a) ? "" : "checked"}><span>${this.t("resAck")}</span></label>${again}`;
  }

  // A row of the rule resource_dead leads to the list on the storage page, where a plan takes the entry out.
  resJump(item) { return `data-jump="storage" data-jump-tab="misc" data-jump-clear="syscards" data-jump-lf="syscards|status|${this.esc(item.dead)}"`; }

  resRuleDetail(item) {
    const why = item.dead === "double" ? this.t("resStays", { url: item.stays }) : this.t(item.dead === "missing" ? "resGone" : "reason_resource_unused");
    return `<p>${this.esc(why)}</p><div class="actions"><button type="button" class="btn" ${this.resJump(item)}>${this.t("resShowList")}</button></div>`;
  }

  // The list on the storage page and the rule are read again after a run or an undo that changed the resources.
  resRefresh(plan) {
    if (!plan?.actions?.some(a => a.kind === "remove_resource")) return;
    if (this.sysState("storage").data) this.sysLoad("storage", false, false);
    if (this.policies?.rules?.some(r => r.id === "resource_dead" && r.enabled)) this.loadPolicies();
  }

  bindCardResources(root) {
    const pick = (id, on) => (on ? this.resSel.add(id) : this.resSel.delete(id));
    root.querySelectorAll("[data-res-page]").forEach(el => { el.indeterminate = el.hasAttribute("data-partial"); el.onchange = () => { el.dataset.resPage.split(",").forEach(id => pick(id, el.checked)); this.render(); }; });
    root.querySelectorAll("[data-res-sel]").forEach(el => el.onchange = () => { pick(el.dataset.resSel, el.checked); this.render(); });
    root.querySelectorAll("[data-res-one]").forEach(el => el.onclick = () => this.resPlan([el.dataset.resOne]));
    root.querySelectorAll("[data-res-ack]").forEach(el => el.onchange = () => { (this.ack ||= new Set())[el.checked ? "add" : "delete"](el.dataset.resAck); this.render(); });
    root.querySelector("[data-res-clear]")?.addEventListener("click", () => { this.resSel = new Set(); this.render(); });
    root.querySelector("[data-res-plan]")?.addEventListener("click", () => this.resPlan([...this.resSel]));
  }
}
