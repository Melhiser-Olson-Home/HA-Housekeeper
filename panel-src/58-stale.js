// "Stops reporting": the limit of one sensor and the texts of the finding; mixed into the panel in 99-register.js.
Object.assign(TEXT.de, {
  stale: "Meldet nicht mehr", staleIdle: "seit {hours} h keine neue Meldung (Limit {limit} h)",
  staleTitle: "Meldet nicht mehr", staleHint: "Ein Sensor, der seinen letzten Wert behält, aber länger als das Limit nichts Neues meldet, erscheint als Befund. Überwacht werden standardmäßig Sensoren mit Messwerten; alle anderen nur mit eigenem Limit (z. B. ein Türkontakt, der mindestens täglich meldet).",
  staleStateDefault: "Standardlimit: {hours} h", staleStateOwn: "Eigenes Limit: {hours} h", staleStateOff: "Nicht überwacht (ausgeschaltet)", staleStateNone: "Nicht überwacht: kein Messwert-Sensor. Mit eigenem Limit einschalten.",
  staleLast: "Letzte Aktivität: {date}", fcStalePause: "Bisher Pausen von bis zu {span}", staleHeard: "Gerät zuletzt gehört: {date}, das zählt als Lebenszeichen", staleSet: "Limit setzen", staleOff: "Ausschalten", staleDefault: "Standard verwenden", staleHours: "Stunden", staleFailed: "Das Limit konnte nicht gespeichert werden: {reason}",
  optStaleTitle: "Sensoren ohne neue Werte", optStaleHint: "Nach so vielen Stunden ohne neue Meldung erscheint ein Sensor mit Messwerten als Befund. 0 schaltet die Erkennung aus. Pro Sensor änderbar.",
});
Object.assign(TEXT.en, {
  stale: "Stops reporting", staleIdle: "no new report for {hours} h (limit {limit} h)",
  staleTitle: "Stops reporting", staleHint: "A sensor that keeps its last value but reports nothing new for longer than the limit appears as a finding. Sensors with measurements are watched by default; everything else only with its own limit (for example a door contact that reports at least daily).",
  staleStateDefault: "Default limit: {hours} h", staleStateOwn: "Own limit: {hours} h", staleStateOff: "Not watched (switched off)", staleStateNone: "Not watched: not a measuring sensor. Switch on with an own limit.",
  staleLast: "Last activity: {date}", fcStalePause: "Longest pause so far: {span}", staleHeard: "Device last heard: {date}, which counts as a sign of life", staleSet: "Set limit", staleOff: "Switch off", staleDefault: "Use default", staleHours: "Hours", staleFailed: "The limit could not be saved: {reason}",
  optStaleTitle: "Sensors without new values", optStaleHint: "After this many hours without a new report a sensor with measurements appears as a finding. 0 switches the detection off. Can be changed per sensor.",
});

// MQTT devices that send nothing any more although the broker still holds their announcement (mqtt_silent.py).
Object.assign(TEXT.de, {
  "device.mqtt_silent": "MQTT-Gerät meldet sich nicht mehr",
  mqttIdle: "seit {days} Tagen keine neue Nachricht (Frist {limit} Tage)",
  mqttTitle: "MQTT",
  mqttLast: "Letzte neue Nachricht",
  mqttNever: "keine, seit Housekeeper das Gerät beobachtet ({date})",
  mqttAnnounced: "Anmeldung im Broker",
  mqttMore: "und {n} weitere",
  mqttPause: "Längste Pause bisher",
  mqttLimit: "Frist",
  plain_device_mqtt_silent_is: "Von einem MQTT-Gerät kommt schon lange keine neue Nachricht mehr.",
  plain_device_mqtt_silent_may: "Seine Anmeldung liegt noch im MQTT-Broker. Deshalb legt Home Assistant es nach jedem Neustart wieder an, auch wenn es das Gerät nicht mehr gibt.",
  fcRecFixMqtt: "Das Gerät ist aus, nicht mehr verbunden oder es gibt es nicht mehr. Die Werte in Home Assistant können lange veraltet sein.",
  fixWay_check_mqtt: "Gerät prüfen",
  fixWayHint_check_mqtt: "Hat es Strom, Netz und die richtige Broker-Adresse? Sobald es sich wieder meldet, verschwindet der Befund beim nächsten Scan.",
  fixWay_open_device: "Gerät in Home Assistant öffnen",
  fixWayHint_open_device: "Wenn es das Gerät nicht mehr gibt: auf seiner Seite löschen. Home Assistant leert dabei auch die Anmeldung im Broker. Lebt das Gerät doch noch, kann es sich später neu anmelden.",
  optMqttTitle: "Stille MQTT-Geräte",
  optMqttHint: "Nach so vielen Tagen ohne neue Nachricht erscheint ein MQTT-Gerät als Hinweis. Kam es schon einmal nach einer langen Pause zurück, wartet Housekeeper mindestens doppelt so lange. 0 schaltet die Erkennung aus.",
});
Object.assign(TEXT.en, {
  "device.mqtt_silent": "MQTT device no longer reports",
  mqttIdle: "no new message for {days} days (limit {limit} days)",
  mqttTitle: "MQTT",
  mqttLast: "Last new message",
  mqttNever: "none since Housekeeper has been watching the device ({date})",
  mqttAnnounced: "Announcement in the broker",
  mqttMore: "and {n} more",
  mqttPause: "Longest pause so far",
  mqttLimit: "Counts as silent after",
  plain_device_mqtt_silent_is: "An MQTT device has not sent a new message for a long time.",
  plain_device_mqtt_silent_may: "Its announcement is still in the MQTT broker. That is why Home Assistant sets it up again after every restart, even if the device no longer exists.",
  fcRecFixMqtt: "The device is off, no longer connected, or gone. Its values in Home Assistant may be long out of date.",
  fixWay_check_mqtt: "Check the device",
  fixWayHint_check_mqtt: "Does it have power, network and the right broker address? Once it reports again, the finding goes away with the next scan.",
  fixWay_open_device: "Open the device in Home Assistant",
  fixWayHint_open_device: "If the device no longer exists: delete it on its page. Home Assistant then also empties the announcement in the broker. If the device is still alive, it can announce itself again later.",
  optMqttTitle: "Silent MQTT devices",
  optMqttHint: "After this many days without a new message an MQTT device appears as a hint. If it came back from a long pause before, Housekeeper waits at least twice as long. 0 switches the detection off.",
});

class StaleMixin {
  mqttLine(finding) {
    const ev = finding.evidence?.[0] || {};
    return this.t("mqttIdle", { days: this.formatNumber(ev.idle_days ?? 0), limit: this.formatNumber(ev.limit_days ?? 0) });
  }

  // What is known of an announced MQTT device: label, value and icon, for its page and for the page Fix.
  mqttRows(item) {
    const m = item.mqtt, days = n => `${this.formatNumber(n)} ${this.t("unitDays")}`;
    if (!m) return [];
    return [
      [this.t("mqttLast"), this.esc(m.last_message ? this.formatDate(m.last_message) : this.t("mqttNever", { date: this.formatDate(m.watched_since) })), "message-text-clock-outline"],
      [this.t("mqttAnnounced"), `<code style="overflow-wrap:anywhere">${this.esc(m.topic)}</code>${m.topics > 1 ? ` ${this.esc(this.t("mqttMore", { n: this.formatNumber(m.topics - 1) }))}` : ""}`, "broadcast"],
      m.longest_pause_days ? [this.t("mqttPause"), this.esc(days(m.longest_pause_days)), "timer-sand"] : null,
      m.limit_days ? [this.t("mqttLimit"), this.esc(days(m.limit_days)), "timer-cog-outline"] : null,
    ].filter(Boolean);
  }

  mqttCard(item) { return item.mqtt ? this.propCard(this.t("mqttTitle"), "mdi:broadcast", this.mqttRows(item)) : ""; }

  staleLine(finding) {
    const ev = finding.evidence?.[0] || {};
    return this.t("staleIdle", { hours: this.formatNumber(ev.idle_hours ?? 0), limit: this.formatNumber(ev.limit_hours ?? 0) });
  }

  // The state line and the form of the stale threshold; null when it does not apply.
  staleParts(item) {
    if (item.object_type !== "entity" || item.status !== "active") return null;
    const own = item.stale_override, hours = item.stale_limit_hours;
    const state = own === 0 ? this.t("staleStateOff") : own != null ? this.t("staleStateOwn", { hours }) : hours ? this.t("staleStateDefault", { hours }) : this.t("staleStateNone");
    const last = item.stale_last_activity ? ` · ${this.t("staleLast", { date: this.formatDate(item.stale_last_activity) })}` : "";
    const heard = item.stale_heard ? ` · ${this.t("staleHeard", { date: this.formatDate(item.stale_heard) })}` : "";
    const pause = item.stale_pause_hours ? ` · ${this.t("fcStalePause").replace("{span}", this.spanText(item.stale_pause_hours))}` : "";
    const id = this.esc(item.object_id);
    const controls = `<span class="unitfield"><input type="number" min="1" max="8760" data-stale-hours value="${this.esc(own || hours || 48)}" aria-label="${this.esc(this.t("staleHours"))}"><span>${this.t("staleHours")}</span></span>
      <button type="submit" class="btn primary">${this.t("staleSet")}</button>
      <button type="button" class="btn" data-stale-off="${id}">${this.t("staleOff")}</button>
      ${own != null ? `<button type="button" class="btn quiet" data-stale-default="${id}">${this.t("staleDefault")}</button>` : ""}`;
    return { state: `${this.esc(state)}${this.esc(last)}${this.esc(heard)}${this.esc(pause)}`, controls, id };
  }

  staleCard(item) {
    const p = this.staleParts(item);
    if (!p) return "";
    return `<section class="panel"><div class="panelhead"><div><h2>${this.t("staleTitle")}</h2><p>${this.t("staleHint")}</p></div></div>
      <form class="pad polform" data-stale-form="${p.id}"><span class="factnote">${p.state}</span>
      ${p.controls}</form></section>`;
  }

  staleRow(item) {
    const p = this.staleParts(item);
    if (!p) return "";
    return this.actRow(this.t("staleTitle"), `${this.t("staleHint")} ${p.state}`, `<form class="polform" data-stale-form="${p.id}">${p.controls}</form>`);
  }

  async setStaleLimit(entityId, hours) {
    try {
      await this._hass.callWS({ type: "ha_housekeeper/set_stale_limit", entity_id: entityId, hours });
      await this.refreshData();
    } catch (err) { this.toast(this.t("staleFailed", { reason: this.errText(err) }), true); }
    this.render();
  }

  bindStale(root) {
    root.querySelectorAll("[data-stale-form]").forEach(form => {
      form.onsubmit = ev => {
        ev.preventDefault();
        const hours = Math.round(Number(form.querySelector("[data-stale-hours]").value));
        if (hours >= 1 && hours <= 8760) this.setStaleLimit(form.dataset.staleForm, hours);
      };
    });
    root.querySelectorAll("[data-stale-off]").forEach(el => el.onclick = () => this.setStaleLimit(el.dataset.staleOff, 0));
    root.querySelectorAll("[data-stale-default]").forEach(el => el.onclick = () => this.setStaleLimit(el.dataset.staleDefault, null));
  }
}
