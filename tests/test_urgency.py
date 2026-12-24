"""The urgency comes from what hangs on a finding; the length of an outage only decides how long Housekeeper waits."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest

pytest.importorskip("homeassistant")

from custom_components.ha_housekeeper.impact import apply_impact  # noqa: E402
from custom_components.ha_housekeeper.urgency import apply_urgency  # noqa: E402

NOW = datetime(2026, 12, 5, 12, tzinfo=UTC)
LEVELS = (15, 4, 24, 168)


def _ago(hours: float) -> str:
    return (NOW - timedelta(hours=hours)).isoformat()


def _down(object_id: str, hours: float, rule: str = "entity.state_unavailable", **extra) -> dict:
    return {
        "rule_id": rule,
        "object_id": object_id,
        "classification": "unavailable",
        "first_detected_at": _ago(hours),
        "outage_level": "high",
        **extra,
    }


def _run(objects: list[dict], edges: list[dict], findings: list[dict]) -> list[dict]:
    apply_impact(objects, edges, findings)
    apply_urgency(objects, findings, NOW, LEVELS)
    return findings


def _entity(object_id: str, **extra) -> dict:
    return {"object_type": "entity", "object_id": object_id, "status": "unavailable", **extra}


def _uses(source: str, target: str) -> dict:
    return {"source": source, "target": f"entity:{target}", "relation": "TRIGGERS_ON"}


AUTO = {"object_type": "automation", "object_id": "automation.x", "status": "active"}


def test_age_alone_makes_nothing_urgent_and_use_does() -> None:
    unused, used, shown = _run(
        [_entity("sensor.a"), _entity("switch.b"), _entity("light.c"), AUTO],
        [_uses("automation:automation.x", "switch.b"), _uses("dashboard:d", "light.c")],
        [_down("sensor.a", 400), _down("switch.b", 2), _down("light.c", 30)],
    )
    assert (unused["urgency"], unused["watching"], unused["long_off"]) == ("whenever", False, True)
    assert (used["urgency"], used["watching"]) == ("now", True), "active use waits 4 hours"
    assert used["watch_until"] == _ago(-2)
    assert (shown["urgency"], shown["watching"]) == ("soon", False)


def test_safety_is_never_watched_and_a_guess_never_calls_now() -> None:
    lock, stale = _run(
        [_entity("lock.door"), _entity("sensor.soil"), AUTO],
        [_uses("automation:automation.x", "sensor.soil")],
        [_down("lock.door", 0.3), _down("sensor.soil", 80, rule="entity.stale")],
    )
    assert (lock["urgency"], lock["watching"]) == ("now", False)
    assert stale["urgency"] == "soon"


def test_an_outage_above_reaches_as_far_as_what_hangs_on_it() -> None:
    objects = [_entity("switch.a", device_id="d1", config_entry_id="e1"), AUTO]
    findings = _run(
        objects,
        [_uses("automation:automation.x", "switch.a")],
        [
            _down("switch.a", 30),
            _down("d1", 30, rule="device.down"),
            _down("e1", 30, rule="config_entry.not_loaded"),
            {"rule_id": "app.stopped_in_use", "object_id": "mqtt", "affected_object": "e1"},
        ],
    )
    assert [f["urgency"] for f in findings] == ["now", "now", "now", "now"]


def test_an_integration_is_at_least_soon_and_a_device_is_not() -> None:
    entry, device = _run(
        [],
        [],
        [_down("e1", 30, rule="config_entry.not_loaded"), _down("d1", 30, rule="device.down")],
    )
    assert (entry["urgency"], device["urgency"]) == ("soon", "whenever")


def test_a_watched_cause_keeps_the_urgency_of_what_hangs_on_it() -> None:
    from custom_components.ha_housekeeper.causes import apply_causes

    objects = [
        {"object_type": "device", "object_id": "d1", "name": "Hub"},
        {
            "object_type": "entity",
            "object_id": "switch.a",
            "device_id": "d1",
            "status": "unavailable",
        },
        {"object_type": "automation", "object_id": "automation.x", "status": "active"},
    ]
    down = {"key": "d", "rule_id": "device.down", "object_id": "d1", "classification": "problem"}
    entity = {"key": "e", "rule_id": "entity.state_unavailable", "object_id": "switch.a"}
    dead = {"key": "x", "rule_id": "automation.dead_actions", "object_id": "automation.x"}
    down.update(urgency="whenever", watching=True)
    entity.update(classification="unavailable", urgency="now", watching=False)
    dead.update(
        classification="problem",
        urgency="whenever",
        watching=False,
        evidence=[{"entities": ["switch.a"], "total": 1}],
    )
    causes = apply_causes(objects, [], [down, entity, dead])
    assert [c["urgency"] for c in causes if c["kind"] == "device_down"] == ["now"]


def test_a_hint_or_a_waiting_finding_is_no_news() -> None:
    from custom_components.ha_housekeeper.urgency import quiet

    assert quiet({"rule_id": "config_entry.missing_attribute"})
    assert quiet({"rule_id": "entity.state_unavailable", "waiting": True})
    assert not quiet({"rule_id": "entity.state_unavailable"})


def test_the_sensors_count_a_chain_once_at_its_cause() -> None:
    from custom_components.ha_housekeeper.sensor import compute_values

    def finding(key: str, **extra: object) -> dict:
        base = {"key": key, "rule_id": "entity.state_unavailable", "classification": "unavailable"}
        return {**base, "urgency": "now", "watching": False, **extra}

    cause = {"id": "device_down:d", "finding_key": "own", "watching": False}
    snapshot = {
        "meta": {"scanned_at": NOW.isoformat(), "preliminary": False},
        "causes": [cause],
        "findings": [
            finding("own", rule_id="device.down"),
            finding("follow", cause_id="device_down:d"),
        ],
    }
    assert compute_values(snapshot)["look_now"] == 1
    cause["watching"] = True
    assert compute_values(snapshot)["look_now"] == 2, (
        "while the cause is watched, its follow-up stands alone"
    )


def test_an_entity_a_voice_assistant_may_use_counts_as_seen() -> None:
    (light,) = _run(
        [_entity("light.hall", exposed_to=["cloud.alexa"])], [], [_down("light.hall", 30)]
    )
    assert light["urgency"] == "soon" and {"fact": "voice", "n": 1} in light["impact_facts"]


def test_a_silent_device_with_a_low_last_battery_gets_a_hint() -> None:
    from custom_components.ha_housekeeper.battery_hint import apply_battery_hints

    battery = _entity("sensor.door_battery", device_id="d1", device_class="battery")
    objects = [battery, _entity("binary_sensor.door", device_id="d1")]
    down = _down("d1", 30, rule="device.down")
    kept = {"sensor.door_battery": (8.0, "2026-12-01T10:00:00+00:00")}
    apply_battery_hints(objects, [down], kept.get, 20)
    assert down["battery_hint"] == {"level": 8, "at": "2026-12-01T10:00:00+00:00"}
    kept["sensor.door_battery"] = (60.0, "2026-12-01T10:00:00+00:00")
    apply_battery_hints(objects, [down], kept.get, 20)
    assert "battery_hint" not in down


def test_a_silent_device_whose_battery_low_flag_was_on_gets_a_hint() -> None:
    from custom_components.ha_housekeeper.battery_hint import apply_battery_hints

    flag = _entity("binary_sensor.door_battery", device_id="d1", device_class="battery")
    down = _down("d1", 30, rule="device.down")
    kept: dict = {"binary_sensor.door_battery": (True, "2026-12-01T10:00:00+00:00")}
    apply_battery_hints([flag], [down], kept.get, 20)
    assert down["battery_hint"] == {"level": None, "low": True, "at": "2026-12-01T10:00:00+00:00"}
    kept["binary_sensor.door_battery"] = (False, "2026-12-01T10:00:00+00:00")
    apply_battery_hints([flag], [down], kept.get, 20)
    assert "battery_hint" not in down
    word = _entity("sensor.door_battery", device_id="d1", device_class="battery")
    apply_battery_hints([flag, {**word, "status": "active", "state": "Low"}], [down], kept.get, 20)
    assert down["battery_hint"] == {"level": None, "low": True, "at": None}


def test_a_device_people_switch_off_waits_a_day_and_is_asked_about_in_stage_2() -> None:
    from custom_components.ha_housekeeper.first_cleanup import stage_keys

    objects = [
        {"object_type": "config_entry", "object_id": "e1", "domain": "philips_js"},
        {"object_type": "device", "object_id": "tv", "config_entry_ids": ["e1"]},
        _entity("switch.tv", device_id="tv", config_entry_id="e1"),
        AUTO,
    ]
    edges = [_uses("automation:automation.x", "switch.tv")]
    fresh, entity = _run(
        objects, edges, [_down("tv", 10, rule="device.down"), _down("switch.tv", 10)]
    )
    assert (fresh["switch_off"], fresh["watching"]) == (True, True), "a day, not 4 hours"
    assert entity["switch_off"], "an entity goes by its device"
    day, _ = _run(
        objects, edges, [_down("tv", 30, rule="device.down", key="d"), _down("switch.tv", 30)]
    )
    assert (day["urgency"], day["watching"]) == ("soon", False)
    assert stage_keys({"findings": [day]})[3] == ["d"], "in use: among those to look at"
    unused, _ = _run(
        objects, [], [_down("tv", 30, rule="device.down", key="d"), _down("switch.tv", 30)]
    )
    assert stage_keys({"findings": [unused]})[2] == ["d"]
    objects[1]["config_entry_ids"] = ["e1", "e2"]
    objects.append({"object_type": "config_entry", "object_id": "e2", "domain": "shelly"})
    (plug,) = _run(objects, [], [_down("tv", 30, rule="device.down")])
    assert "switch_off" not in plug, "a router entry on another integration's device does not count"
    objects[0]["domain"], objects[1]["config_entry_ids"] = "fritz", ["e1"]
    objects.append(_entity("device_tracker.tv", device_id="tv", config_entry_id="e1"))
    (seen,) = _run(objects, [], [_down("tv", 30, rule="device.down")])
    objects[1]["name"] = "fritz.repeater"
    (meshed,) = _run(objects, [], [_down("tv", 30, rule="device.down")])
    assert "switch_off" not in meshed, "a repeater behind the router has no firmware entity"
    del objects[1]["name"]
    objects.append(_entity("update.tv", device_id="tv", config_entry_id="e1"))
    (repeater,) = _run(objects, [], [_down("tv", 30, rule="device.down")])
    assert seen["switch_off"] and "switch_off" not in repeater, "a repeater is meant to run"


def test_what_came_back_after_restarts_is_watched_longer_but_never_what_is_safety() -> None:
    learned = {"returns": 2, "longest": 40 * 3600, "last": 3600}
    gone, back, lock = _run(
        [_entity("sensor.gone"), _entity("sensor.back"), _entity("lock.door")],
        [],
        [
            _down("sensor.gone", 30, rule="entity.not_provided"),
            _down("sensor.back", 30, rule="entity.not_provided", after_start=learned),
            _down("lock.door", 1, rule="entity.not_provided", after_start=learned),
        ],
    )
    assert not gone["watching"], "not provided is watched a day"
    assert back["watching"] and back["waits_longer"] and back["watch_until"] == _ago(-50)
    assert not lock["watching"]


def test_a_gone_entity_in_the_settings_of_a_running_entry_counts_by_use_of_what_it_provides() -> (
    None
):
    def entry(status: str) -> dict:
        return {"object_type": "config_entry", "object_id": "e1", "status": status}

    def missing(**evidence) -> dict:
        return {
            "rule_id": "config_entry.missing_entity",
            "object_id": "e1",
            "classification": "broken_reference",
            "affected_object": "sensor.gone",
            "evidence": [{"kind": "missing_reference", **evidence}],
        }

    provides = {"source": "config_entry:e1", "target": "entity:sensor.own", "relation": "PROVIDES"}
    objects = [entry("active"), _entity("sensor.own"), AUTO]
    used = [provides, _uses("automation:automation.x", "sensor.own")]
    helper, settings, unused = (
        _run(objects, used, [missing()])[0],
        _run(objects, used, [missing(integration_settings=True)])[0],
        _run(objects, [provides], [missing()])[0],
    )
    assert (helper["urgency"], settings["urgency"], unused["urgency"]) == (
        "now",
        "soon",
        "whenever",
    )
    off = _run([entry("problem"), _entity("sensor.own"), AUTO], used, [missing()])[0]
    assert off["urgency"] == "whenever", "an entry that is not loaded has no use"


def test_what_is_missing_on_a_dashboard_is_seen_and_a_critical_target_stays_now() -> None:
    def broken(rule: str, target: str) -> dict:
        return {
            "rule_id": rule,
            "object_id": "d",
            "classification": "broken_reference",
            "affected_object": target,
            "evidence": [{"kind": "missing_reference"}],
        }

    dash = {"object_type": "dashboard", "object_id": "d", "status": "active"}
    card, service, lock = _run(
        [dash],
        [],
        [
            broken("dashboard.missing_entity", "sensor.gone"),
            broken("dashboard.missing_service", "light.turn_on"),
            broken("dashboard.missing_entity", "lock.gone"),
        ],
    )
    assert (card["urgency"], service["urgency"], lock["urgency"]) == ("soon", "soon", "now")
