// DeadChoicesMixin: a place that names something its target does not have: a button that opens a view that is gone, and an
// automation that selects or compares an option its helper does not have (dead_choices.py). Mixed in in 99-register.js.
Object.assign(TEXT.de, {
  "dashboard.missing_view": "Navigation führt ins Leere",
  "automation.option_gone": "Automation wählt eine Option, die es nicht gibt",
  "automation.option_never": "Automation wartet auf eine Option, die es nicht gibt",
  missing_view: "Ansicht",
  choiceAction: "Aktion {n}",
  choiceTrigger: "Auslöser {n}",
  choiceCondition: "Bedingung {n}",
  choiceWanted: "Gesucht", choiceViews: "Vorhandene Ansichten",
  choiceOptions: "Vorhandene Optionen",
  fixWay_add_option: "Option beim Helfer ergänzen",
  fixWayHint_add_option: "Öffnet die Helfer. Trag die Option dort ein, wenn sie nur beim Helfer fehlt.",
  fcRecFixView: "Wer darauf tippt, landet nicht am gewünschten Ort, bis das Ziel stimmt.",
  fcRecFixOption: "Home Assistant bricht an dieser Stelle jedes Mal mit einem Fehler ab.",
  fcRecFixOptionNever: "Dieser Vergleich trifft nie zu. Es kann ein alter Rest sein, der nicht mehr stört.",
  plain_dashboard_missing_view_is: "Ein Dashboard öffnet eine Ansicht, die es nicht gibt.",
  plain_dashboard_missing_view_may: "Gesucht wird {target}. Meist wurde die Ansicht umbenannt oder gelöscht.",
  plain_automation_option_gone_is: "Eine Automation wählt bei einem Auswahl-Helfer eine Option, die er nicht hat.",
  plain_automation_option_gone_may: "Es geht um {target}. Meist wurde die Option umbenannt oder gelöscht.",
  plain_automation_option_never_is: "Eine Automation vergleicht einen Auswahl-Helfer mit einer Option, die er nicht hat.",
  plain_automation_option_never_may: "Es geht um {target}. Meist wurde die Option umbenannt oder gelöscht.",
});
Object.assign(TEXT.en, {
  "dashboard.missing_view": "Navigation leads nowhere",
  "automation.option_gone": "Automation selects an option that does not exist",
  "automation.option_never": "Automation waits for an option that does not exist",
  missing_view: "View",
  choiceAction: "Action {n}",
  choiceTrigger: "Trigger {n}",
  choiceCondition: "Condition {n}",
  choiceWanted: "Looked for", choiceViews: "Existing views",
  choiceOptions: "Existing options",
  fixWay_add_option: "Add the option to the helper",
  fixWayHint_add_option: "Opens the helpers. Add the option there if it is only missing in the helper.",
  fcRecFixView: "Whoever taps it does not get to the right place until the target is correct.",
  fcRecFixOption: "Home Assistant stops at this step with an error every time.",
  fcRecFixOptionNever: "This comparison never applies. It may be a leftover that no longer matters.",
  plain_dashboard_missing_view_is: "A dashboard opens a view that does not exist.",
  plain_dashboard_missing_view_may: "It looks for {target}. Usually the view was renamed or deleted.",
  plain_automation_option_gone_is: "An automation selects an option that a dropdown helper does not have.",
  plain_automation_option_gone_may: "This is about {target}. Usually the option was renamed or deleted.",
  plain_automation_option_never_is: "An automation compares a dropdown helper with an option it does not have.",
  plain_automation_option_never_may: "This is about {target}. Usually the option was renamed or deleted.",
});

const CHOICE_RULES = { "dashboard.missing_view": "fcRecFixView", "automation.option_gone": "fcRecFixOption", "automation.option_never": "fcRecFixOptionNever" };

class DeadChoicesMixin {
  choiceGone(f) { return CHOICE_RULES[f?.rule_id] ? f.evidence?.[0] || {} : null; }

  // The places as text, each once: tab, section and card of a dashboard, or the step of an automation.
  choicePlaces(e) {
    const step = path => {
      const at = /^(action|trigger|condition)s\/(\d+)/.exec(path);
      return at ? this.t(`choice${at[1][0].toUpperCase()}${at[1].slice(1)}`, { n: Number(at[2]) + 1 }) : path;
    };
    const texts = (e.places || []).map(p => (typeof p === "string" ? step(p) : this.placeParts(p).join(" · "))).filter(Boolean);
    return [...new Set(texts)];
  }

  // The second line of a row: what is wrong, what it looks for and where.
  choiceLine(f) {
    const e = this.choiceGone(f), places = this.choicePlaces(e);
    return [this.t(f.rule_id), f.affected_object, places.length === 1 ? places[0] : this.tCount("cardPlaces", e.count || 1)].filter(Boolean).join(" · ");
  }

  // The lines below the head of the page Fix: what it looks for, every place, what there is instead and a close name.
  choiceLines(f, line) {
    const e = this.choiceGone(f);
    const places = this.choicePlaces(e).map(x => this.esc(x)), tags = names => `<span class="exptags">${names.map(n => `<span class="tag">${this.esc(n)}</span>`).join("")}</span>`;
    const more = (e.count || 0) - (e.places || []).length;
    if (more > 0) places.push(`+ ${this.formatNumber(more)}`);
    return [
      line("target", this.t("choiceWanted"), `<code>${this.esc(f.affected_object)}</code>`),
      places.length ? line("map-marker-outline", this.t("cardWhere"), places.join("<br>")) : "",
      e.views?.length ? line("view-dashboard-outline", this.t("choiceViews"), tags(e.views.map(v => (v.title === v.path ? v.path : `${v.title} (${v.path})`)))) : "",
      e.options?.length ? line("form-dropdown", this.t("choiceOptions"), tags(e.options)) : "",
      e.similar ? line("lightbulb-on-outline", this.t("cardSimilar"), `<code>/${this.esc(e.board)}/${this.esc(e.similar)}</code>`) : "",
    ];
  }
}
