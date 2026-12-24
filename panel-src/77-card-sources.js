// CardSourcesMixin: the custom cards of a dashboard, which file brings each one, and what to do about a card nothing brings
// (the finding dashboard.missing_card, see card_sources.py). Mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  missing_card: "Eigene Karte", cardGoneTitle: "Karte {target} kann nicht angezeigt werden",
  cardWhy_missing_file: "Datei der Ressource fehlt", cardWhy_unregistered: "Ressource nicht eingetragen", cardWhy_none: "Keine Quelle gefunden",
  cardText_missing_file: "Die Ressource ist eingetragen, aber ihre Datei gibt es nicht mehr.", cardText_unregistered: "Die Datei liegt auf deinem System, ist aber nicht als Ressource eingetragen.", cardText_none: "Keine Ressource und keine Integration auf deinem System bringt diese Karte mit.",
  cardPlaces: "{n} Stellen", cardPlaces1: "1 Stelle", cardWhere: "Steht in", cardInside: "in {card}", cardResource: "Ressource", cardFile: "Gefundene Datei", cardSimilar: "Ähnlicher Name", cardSimilarText: "{name} ist installiert. Vielleicht wurde die Karte umbenannt.",
  fixWay_install_card: "Karte herunterladen", fixWayHint_install_card: "In HACS nach der Karte suchen und sie herunterladen.", fixWayHint_install_card_again: "Die Karte in HACS erneut herunterladen.", cardStoreOpen: "HACS öffnen",
  fixWay_add_resource: "Ressource eintragen", fixWayHint_add_resource: "Die Datei in Home Assistant als Ressource eintragen.", cardStep1: "Öffne in Home Assistant die Ressourcen der Dashboards.", cardStep2: "Füge diese Adresse als JavaScript-Modul hinzu: {url}", cardStep3: "Lade die Seite im Browser neu.", cardOpenResources: "Ressourcen öffnen",
  fixWay_remove_card: "Karte aus dem Dashboard nehmen", fixWayHint_remove_card: "Wenn du sie nicht mehr brauchst: löschen oder durch eine andere ersetzen.", cardOpenDash: "Dashboard öffnen",
  fcRecFixCard: "Im Dashboard steht an dieser Stelle eine Fehlermeldung, bis die Karte wieder da ist oder du sie herausnimmst.",
  plain_dashboard_missing_card_is: "Ein Dashboard benutzt eine Karte, die nicht geladen werden kann.", plain_dashboard_missing_card_may: "Gesucht wird {target}. Meist wurde die Karte entfernt, oder ihr Eintrag bei den Ressourcen fehlt.",
  cardListTitle: "Eigene Karten", cardListCol: "Karte", cardListSource: "Quelle", cardListGone: "{n} ohne Quelle", cardListGone1: "1 ohne Quelle", cardListUnknown: "Nicht prüfbar", cardListFrom: "Integration {name}",
  cardListUnknownNote: "Housekeeper kann nicht alle Quellen lesen, zum Beispiel weil eine Ressource aus dem Internet geladen wird. Für diese Karten gibt es deshalb keinen Befund.",
});
Object.assign(TEXT.en, {
  missing_card: "Custom card", cardGoneTitle: "Card {target} cannot be shown",
  cardWhy_missing_file: "File of the resource is missing", cardWhy_unregistered: "Resource not added", cardWhy_none: "No source found",
  cardText_missing_file: "The resource is there, but its file no longer exists.", cardText_unregistered: "The file is on your system but not added as a resource.", cardText_none: "No resource and no integration on your system brings this card.",
  cardPlaces: "{n} places", cardPlaces1: "1 place", cardWhere: "Found in", cardInside: "inside {card}", cardResource: "Resource", cardFile: "File found", cardSimilar: "Similar name", cardSimilarText: "{name} is installed. The card may have been renamed.",
  fixWay_install_card: "Download the card", fixWayHint_install_card: "Look for the card in HACS and download it.", fixWayHint_install_card_again: "Download the card again in HACS.", cardStoreOpen: "Open HACS",
  fixWay_add_resource: "Add the resource", fixWayHint_add_resource: "Add the file as a resource in Home Assistant.", cardStep1: "Open the dashboard resources in Home Assistant.", cardStep2: "Add this address as a JavaScript module: {url}", cardStep3: "Reload the page in your browser.", cardOpenResources: "Open resources",
  fixWay_remove_card: "Take the card off the dashboard", fixWayHint_remove_card: "If you no longer need it: delete it or replace it with another one.", cardOpenDash: "Open dashboard",
  fcRecFixCard: "The dashboard shows an error message in this place until the card is back or you take it out.",
  plain_dashboard_missing_card_is: "A dashboard uses a card that cannot be loaded.", plain_dashboard_missing_card_may: "It looks for {target}. Usually the card was removed, or its entry in the resources is missing.",
  cardListTitle: "Custom cards", cardListCol: "Card", cardListSource: "Source", cardListGone: "{n} without a source", cardListGone1: "1 without a source", cardListUnknown: "Cannot be checked", cardListFrom: "Integration {name}",
  cardListUnknownNote: "Housekeeper cannot read every source, for example because a resource is loaded from the internet. These cards get no finding for that reason.",
});

const CARD_WAYS = { install_card: "cardStoreOpen", add_resource: "cardOpenResources", remove_card: "cardOpenDash" };
const CARD_GONE = ["missing_file", "unregistered", "none"];

class CardSourcesMixin {
  // What the scan knows of a card nothing brings; null for any other finding.
  cardGone(f) { return f?.rule_id === "dashboard.missing_card" ? f.evidence?.[0] || {} : null; }

  cardPlace(p) {
    return [p.view != null ? this.t("brokenView", { view: p.view }) : "", p.section ? this.t("brokenSection", { n: p.section }) : "", p.inside ? this.t("cardInside", { card: p.inside }) : ""].filter(Boolean).join(" · ");
  }

  // The second line of a row: why, and where (the tab of a single place, else their number).
  cardGoneText(e) {
    const one = e.count === 1 && e.places?.[0] ? this.cardPlace(e.places[0]) : "";
    return [this.t(`cardWhy_${e.reason}`), one || this.tCount("cardPlaces", e.count || 1)].join(" · ");
  }

  // The lines below the head of the page Fix: the reason, what was found for it, and every place.
  cardGoneLines(e, line) {
    const places = new Map();
    for (const p of e.places || []) { const text = this.cardPlace(p); if (text) places.set(text, (places.get(text) || 0) + 1); }
    const list = [...places].map(([text, n]) => (n > 1 ? `${text} (${n}×)` : text)), more = (e.count || 0) - (e.places || []).length;
    if (more > 0) list.push(`+ ${this.formatNumber(more)}`);
    return [
      line("alert-circle-outline", this.t(`cardWhy_${e.reason}`), this.esc(this.t(`cardText_${e.reason}`))),
      e.file ? line("file-outline", this.t(e.reason === "unregistered" ? "cardFile" : "cardResource"), `<code>${this.esc(e.file)}</code>`) : "",
      e.similar ? line("lightbulb-on-outline", this.t("cardSimilar"), this.esc(this.t("cardSimilarText", { name: `custom:${e.similar}` }))) : "",
      list.length ? line("view-dashboard-outline", this.t("cardWhere"), list.map(x => this.esc(x)).join("<br>")) : "",
    ];
  }

  // The repository a resource belongs to, when HACS still lists it as installed.
  cardRepo(e) {
    const folder = /^\/(?:hacsfiles|local\/community)\/([^/]+)\//.exec(e.file || "")?.[1]?.toLowerCase();
    const store = folder && this.data?.meta?.hacs_available ? this.sysEnsure("hacs") : null;
    return store ? (store.data?.repositories || []).find(r => r.category === "plugin" && String(r.full_name).split("/").pop().toLowerCase() === folder) : null;
  }

  // Slug, sentence, button and target of a way of this finding; null for any other.
  cardWay(w, f) {
    const e = this.cardGone(f), slug = w.way === "open_editor" ? "remove_card" : w.way;
    if (!e || !CARD_WAYS[slug]) return null;
    const repo = slug === "install_card" ? this.cardRepo(e) : null;
    return { slug, hint: this.t(`fixWayHint_${slug}${slug === "install_card" && e.reason === "missing_file" ? "_again" : ""}`), label: this.t(CARD_WAYS[slug]), path: repo?.id ? `/hacs/repository/${encodeURIComponent(repo.id)}` : w.path };
  }

  cardResourceBody(e) {
    return `<ol class="setsteps"><li>${this.esc(this.t("cardStep1"))}</li><li>${this.esc(this.t("cardStep2", { url: "\u0001" })).replace("\u0001", () => `<code>${this.esc(e.file || "")}</code>`)}</li><li>${this.esc(this.t("cardStep3"))}</li></ol>`;
  }

  // The custom cards of a dashboard with their sources; nothing for a dashboard without any.
  cardSourcesCard(item) {
    const order = c => (CARD_GONE.includes(c.state) ? 0 : c.state === "unknown" ? 1 : 2);
    const list = [...(item.card_sources || [])].sort((a, b) => order(a) - order(b) || a.card.localeCompare(b.card));
    if (!list.length) return "";
    const gone = list.filter(c => CARD_GONE.includes(c.state)).length, unknown = list.some(c => c.state === "unknown");
    const source = c => {
      if (CARD_GONE.includes(c.state)) return `<span class="pill red">${this.t(`cardWhy_${c.state}`)}</span>`;
      if (c.state === "unknown") return `<span class="pill mute">${this.t("cardListUnknown")}</span>`;
      if (c.state === "resource") return `<span title="${this.esc(c.source)}">${this.esc(String(c.source).split(/[?#]/)[0].split("/").pop())}</span>`;
      const known = this.findObject(`integration:${c.source}`), name = this.esc(this.t("cardListFrom", { name: known?.name || c.source }));
      return known ? `<button type="button" class="linkbtn" data-object="${this.esc(`integration:${c.source}`)}">${name}</button>` : name;
    };
    return `<section class="panel"><div class="panelhead"><h2>${this.t("cardListTitle")}</h2>${gone ? `<span class="pill red">${this.tCount("cardListGone", gone)}</span>` : ""}</div>
      <div class="tablewrap"><table><thead><tr><th scope="col">${this.t("cardListCol")}</th><th scope="col">${this.t("cardListSource")}</th></tr></thead><tbody>${list.map(c => `<tr><td><code>${this.esc(c.card)}</code></td><td>${source(c)}</td></tr>`).join("")}</tbody></table></div>
      ${unknown ? `<div class="pad"><p class="factnote">${this.t("cardListUnknownNote")}</p></div>` : ""}</section>`;
  }
}
