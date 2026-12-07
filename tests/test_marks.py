"""Marks tell Housekeeper what to expect: they hide "not available" findings and can block cleanup."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest

pytest.importorskip("homeassistant")

from custom_components.ha_housekeeper.cleanup import _judge_delete_old, judge_action  # noqa: E402
from custom_components.ha_housekeeper.exceptions import is_outage  # noqa: E402
from custom_components.ha_housekeeper.marks import _clean, apply_marks  # noqa: E402

NOW = datetime(2026, 10, 9, tzinfo=UTC)


def _world():
    objects = [
        {"object_type": "device", "object_id": "d1", "status": "unavailable", "name": "Hub"},
        {
            "object_type": "entity",
            "object_id": "sensor.a",
            "device_id": "d1",
            "status": "unavailable",
        },
        {
            "object_type": "entity",
            "object_id": "sensor.b",
            "device_id": None,
            "status": "unavailable",
        },
    ]
    finding = lambda eid, cls="unavailable": {  # noqa: E731
        "object_id": eid,
        "classification": cls,
        "ignored": False,
        "ignored_by": None,
    }
    return objects, [
        finding("sensor.a"),
        finding("sensor.b"),
        finding("sensor.b", "broken_reference"),
    ]


def _mark(kind, days=None):
    until = (NOW + timedelta(days=days)).isoformat() if days is not None else None
    return {"kind": kind, "at": "", "reason": "", "until": until, "target": None, "by": None}


def test_a_mark_hides_unavailable_findings_of_the_object_and_its_device_only() -> None:
    objects, findings = _world()
    apply_marks(
        objects, findings, {"device:d1": _mark("seasonal"), "entity:sensor.b": _mark("spare")}, NOW
    )
    assert [f["ignored_by"] for f in findings] == ["mark", "mark", None], "a broken reference stays"
    assert findings[0]["mark"]["kind"] == "seasonal"


def test_a_mark_is_listed_beside_the_way_that_hides_the_finding_ahead_of_it() -> None:
    objects, findings = _world()
    findings[0].update(ignored=True, ignored_by="user", also=[])
    apply_marks(objects, findings, {"entity:sensor.a": _mark("seasonal")}, NOW)
    assert findings[0]["ignored_by"] == "user" and findings[0]["also"] == [
        {"by": "mark", "kind": "seasonal"}
    ]
    assert findings[1]["ignored_by"] is None and findings[1]["also"] == []


def test_a_mark_that_ran_out_brings_the_finding_back_as_due() -> None:
    objects, findings = _world()
    apply_marks(objects, findings, {"entity:sensor.a": _mark("expected_offline", -1)}, NOW)
    assert findings[0]["ignored"] is False and findings[0]["resurfaced"] is True
    assert objects[1]["mark_due"] is True and objects[1]["marked_keep"], "due, but still kept"
    # nor is it switched off on the side of a replacement
    action = {"object_id": "sensor.a", "reasons": [], "disable_old": True}
    _judge_delete_old(action, {}, {"sensor.a": objects[1]}, True)
    assert action["verdict"] == "blocked" and action["reasons"] == ["marked_keep"]


def test_a_note_still_covers_an_entity_that_is_not_provided_after_a_restart() -> None:
    objects, findings = _world()
    findings[0].update(rule_id="entity.not_provided", classification="orphaned")
    apply_marks(objects, findings, {"entity:sensor.a": _mark("seasonal")}, NOW)
    assert findings[0]["ignored_by"] == "mark"
    assert is_outage(findings[0]), "a delay rule waits for it too"


def test_keep_hides_nothing_but_blocks_cleanup_of_the_object_and_its_entities() -> None:
    objects, findings = _world()
    apply_marks(objects, findings, {"device:d1": _mark("keep")}, NOW)
    assert not findings[0]["ignored"]
    entities = {o["object_id"]: o for o in objects if o["object_type"] == "entity"}
    assert entities["sensor.a"]["marked_keep"] and "marked_keep" not in entities["sensor.b"]
    verdict = judge_action("disable_entity", "sensor.a", entities, [])
    assert verdict["verdict"] == "blocked" and "marked_keep" in verdict["reasons"]
    apply_marks(objects, findings, {}, NOW)
    assert "marked_keep" not in entities["sensor.a"]


@pytest.mark.parametrize("kind", ["expected_offline", "seasonal", "spare"])
def test_a_mark_that_expects_the_object_also_blocks_cleanup(kind) -> None:
    objects, findings = _world()
    apply_marks(objects, findings, {"entity:sensor.b": _mark(kind)}, NOW)
    entities = {o["object_id"]: o for o in objects if o["object_type"] == "entity"}
    verdict = judge_action("disable_entity", "sensor.b", entities, [])
    assert verdict["verdict"] == "blocked" and "marked_keep" in verdict["reasons"]


def test_a_mark_that_will_be_replaced_does_not_block_cleanup() -> None:
    objects, findings = _world()
    apply_marks(objects, findings, {"entity:sensor.b": _mark("replaced")}, NOW)
    assert "marked_keep" not in objects[2]


def test_the_keep_label_blocks_cleanup_like_the_keep_mark() -> None:
    objects, findings = _world()
    objects[0]["labels"] = ["housekeeper_keep"]
    apply_marks(objects, findings, {}, NOW)
    assert objects[0]["marked_keep"] and not findings[0]["ignored"]


def test_a_stored_mark_of_an_unknown_shape_is_dropped() -> None:
    assert _clean({"kind": "nope"}) is None and _clean("x") is None
    assert _clean({"kind": "keep", "reason": "x" * 500})["reason"] == "x" * 200


def test_a_mark_of_an_integration_or_an_app_hides_its_failure_findings() -> None:
    def finding(rule, object_id, affected=None):
        return {
            "rule_id": rule,
            "object_id": object_id,
            "classification": "problem",
            "ignored": False,
            "affected_object": affected,
        }

    findings = [
        finding("config_entry.not_loaded", "e1"),
        finding("config_entry.not_loaded", "e2"),
        finding("app.stopped_in_use", "tail", "e3"),
        finding("app.stopped_in_use", "other", "e4"),
        finding("device.down", "d1"),
        finding("device.down", "d2"),
    ]
    marks = {
        "device:d1": _mark("expected_offline"),
        "config_entry:e1": _mark("seasonal"),
        "config_entry:e3": _mark("expected_offline"),
        "app:other": _mark("spare"),
    }
    apply_marks([], findings, marks, NOW)
    assert [f["ignored_by"] if f["ignored"] else None for f in findings] == [
        "mark",
        None,
        "mark",
        "mark",
        "mark",
        None,
    ]


def test_a_mark_with_a_window_hides_only_inside_it_and_its_grace() -> None:
    mark = _mark("expected_offline") | {
        "window": {"mode": "time", "from": "21:00", "to": "06:00"},
        "grace": 30,
    }

    def hidden(hour: int, minute: int = 0) -> bool:
        objects, findings = _world()
        local = datetime(2026, 10, 9, hour, minute, tzinfo=UTC)  # a UTC "local" clock is enough
        apply_marks(objects, findings, {"entity:sensor.b": mark}, local)
        return findings[1]["ignored"]

    assert hidden(23) and hidden(2) and hidden(6, 20), "over midnight, plus the grace"
    assert not hidden(6, 40) and not hidden(12), "by day the finding is watched"

    sun = _mark("expected_offline") | {"window": {"mode": "sun"}, "grace": 30}
    objects, findings = _world()
    apply_marks(objects, findings, {"entity:sensor.b": sun}, NOW)
    assert not findings[1]["ignored"] and findings[1]["mark_outside_window"], "no sun.sun: visible"
    objects, findings = _world()
    apply_marks(objects, findings, {"entity:sensor.b": sun}, NOW, (True, NOW))
    assert findings[1]["ignored"]


def test_an_outage_with_a_window_counts_from_the_end_of_the_window() -> None:
    from custom_components.ha_housekeeper.marks import counts_from  # noqa: E402

    mark = _mark("expected_offline") | {
        "window": {"mode": "time", "from": "21:00", "to": "06:00"},
        "grace": 30,
    }
    morning = datetime(2026, 10, 9, 8, 0, tzinfo=UTC)
    assert counts_from(mark, morning) == datetime(2026, 10, 9, 6, 30, tzinfo=UTC)
    assert counts_from(mark, datetime(2026, 10, 9, 2, 0, tzinfo=UTC)) is None, "still hidden"
    assert counts_from(_mark("expected_offline"), morning) is None, "no window"


def test_the_scanner_looks_again_when_the_window_of_an_integration_closes() -> None:
    from types import SimpleNamespace

    from custom_components.ha_housekeeper.inventory import InventoryScanner  # noqa: E402

    sun = {"state": "below_horizon"}
    scanner = InventoryScanner.__new__(InventoryScanner)
    scanner.marks = SimpleNamespace(
        items={
            "config_entry:abc": _mark("expected_offline") | {"window": {"mode": "sun"}, "grace": 30}
        }
    )
    scanner._snapshot = {"findings": []}
    scanner._window_seen = {}
    scanner.hass = SimpleNamespace(
        states=SimpleNamespace(get=lambda _: SimpleNamespace(state=sun["state"], last_changed=NOW))
    )
    calls = []

    def refresh() -> None:
        calls.append(1)
        scanner._window_seen = scanner._window_states(scanner._sun())

    scanner._refresh_marks = refresh
    assert scanner.refresh_marks_on_window_change() is False and calls == [1], "opened: no scan"
    assert scanner.refresh_marks_on_window_change() is False and calls == [1], "nothing moved"
    sun["state"] = "above_horizon"  # long past the grace period
    assert scanner.refresh_marks_on_window_change() is True and calls == [1, 1], "closed: scan"


def test_marked_keys_cover_the_entities_of_a_marked_device():
    from custom_components.ha_housekeeper.inventory import marked_keys

    objects = [
        {"object_type": "device", "object_id": "d1", "mark": {"kind": "expected_offline"}},
        {"object_type": "entity", "object_id": "sensor.a", "device_id": "d1"},
        {"object_type": "entity", "object_id": "sensor.b", "device_id": "d2"},
        {"object_type": "entity", "object_id": "sensor.c", "mark": {"kind": "keep"}},
    ]
    assert marked_keys(objects) == {"device:d1", "entity:sensor.a"}


def test_listed_objects_drop_the_entity_of_an_automation_and_count_its_mark_once():
    from custom_components.ha_housekeeper.inventory import listed_objects, marked_status_counts

    objects = [
        {
            "object_type": "entity",
            "object_id": "automation.a",
            "status": "active",
            "mark": {"kind": "expected_offline"},
        },
        {"object_type": "automation", "object_id": "automation.a", "status": "active"},
        {"object_type": "entity", "object_id": "sensor.a", "status": "active"},
    ]
    assert [i["object_type"] for i in listed_objects(objects)] == ["automation", "entity"]
    assert marked_status_counts(objects) == {"active": 1}


def test_a_mark_of_an_integration_covers_its_outages_only_while_it_is_down() -> None:
    objects, findings = _world()
    objects[1]["config_entry_id"] = "e1"
    marks = {"config_entry:e1": _mark("expected_offline")}
    apply_marks(objects, findings, marks, NOW)
    assert not findings[0]["ignored"], "the integration runs: a dead entity is news"
    down = {"rule_id": "config_entry.not_loaded", "object_id": "e1", "classification": "problem"}
    findings[0]["ignored"] = False
    apply_marks(objects, [*findings, {**down, "ignored": False}], marks, NOW)
    assert findings[0]["ignored_by"] == "mark"


def test_a_mark_that_ends_by_itself_goes_when_the_object_has_reported_for_the_grace_period() -> (
    None
):
    from custom_components.ha_housekeeper.marks import MarkStore

    store = MarkStore.__new__(MarkStore)
    store._save = lambda: None  # noqa: SLF001
    mark = {
        **_mark("seasonal"),
        "grace": 30,
        "auto_clear": True,
        "armed": False,
        "back_since": None,
    }
    store.items = {"entity:sensor.b": _clean(mark)}
    key, down = "entity:sensor.b", {"entity:sensor.b"}

    assert store.settle(set(), NOW) == [], "set in advance: nothing to end before the first outage"
    store.settle(down, NOW)
    assert store.items[key]["armed"]
    assert store.settle(set(), NOW + timedelta(minutes=5)) == [], "back, but the wait has begun"
    store.settle(down, NOW + timedelta(minutes=20))
    assert store.items[key]["back_since"] is None, "a new outage starts the wait anew"
    store.settle(set(), NOW + timedelta(minutes=25))
    assert store.settle(set(), NOW + timedelta(minutes=54)) == []
    assert store.settle(set(), NOW + timedelta(minutes=56)) == [key]
    assert key not in store.items


def test_a_mark_is_not_over_while_the_object_is_down_without_a_finding_and_an_edit_keeps_its_state() -> (
    None
):
    from custom_components.ha_housekeeper.marks import MarkStore

    objects, _ = _world()
    marks = {"device:d1": _clean({**_mark("seasonal"), "auto_clear": True})}
    assert apply_marks(objects, [], marks, NOW) == {"device:d1"}, "its entity is still down"
    for item in objects:
        item["status"] = "active"
    assert apply_marks(objects, [], marks, NOW) == set()

    store = MarkStore.__new__(MarkStore)
    store._save = lambda: None  # noqa: SLF001
    store.items = {"entity:sensor.b": {**marks["device:d1"], "armed": True, "back_since": "x"}}
    store.set("entity:sensor.b", "seasonal", NOW, auto_clear=True, reason="new")
    assert (
        store.items["entity:sensor.b"]["armed"]
        and store.items["entity:sensor.b"]["back_since"] == "x"
    )


def test_a_hiding_mark_on_an_object_sets_mark_hides_unless_due() -> None:
    entry = {"object_type": "config_entry", "object_id": "e1", "status": "problem"}
    keep = {"object_type": "config_entry", "object_id": "e2", "status": "problem"}
    marks = {
        "config_entry:e1": _mark("expected_offline"),
        "config_entry:e2": _mark("keep"),
    }
    apply_marks([entry, keep], [], marks, NOW)
    assert entry.get("mark_hides") and not keep.get("mark_hides")


@pytest.mark.parametrize("kind", ["expected_offline", "seasonal", "spare", "keep"])
@pytest.mark.parametrize("on", ["device:d1", "entity:sensor.a"])
def test_a_device_with_such_a_mark_is_never_proposed_for_removal(kind, on) -> None:
    objects, findings = _world()
    apply_marks(objects, findings, {on: _mark(kind)}, NOW)
    entities = {o["object_id"]: o for o in objects if o["object_type"] == "entity"}
    devices = {"d1": objects[0]}
    for action in ("remove_device", "disable_device", "forget_device"):
        verdict = judge_action(action, "d1", entities, [], devices=devices)
        assert verdict["verdict"] == "blocked" and "marked_keep" in verdict["reasons"], action


async def test_a_noted_device_gets_a_quiet_finding_when_it_is_not_seen_for_long(hass) -> None:
    from custom_components.ha_housekeeper.marks import MarkStore, not_seen_findings

    store = MarkStore(hass)
    start = datetime(2026, 1, 1, 12, tzinfo=UTC)
    store.set("device:d1", "expected_offline", start)
    store.set("device:d2", "spare", start)  # only "only on at times" is watched
    devices = [{"object_id": "d1"}, {"object_id": "d2"}]
    assert not not_seen_findings(devices, store.items, start + timedelta(days=89))
    [finding] = not_seen_findings(devices, store.items, start + timedelta(days=90))
    assert finding["rule_id"] == "device.not_seen" and finding["object_id"] == "d1"
    # It is back once: the day is written, the wait starts again.
    assert store.see({"device:d1"}, start + timedelta(days=95))
    assert not store.see({"device:d1"}, start + timedelta(days=95, minutes=5))
    assert not not_seen_findings(devices, store.items, start + timedelta(days=96))


async def test_linked_devices_share_the_wait_and_a_router_twin_goes_by_the_other_one(hass) -> None:
    from custom_components.ha_housekeeper.marks import MarkStore
    from custom_components.ha_housekeeper.urgency import _switch_off_device, linked_devices

    devices = [
        {"object_id": "sensor", "config_entry_ids": ["e"], "connections": ["mac:aa"]},
        {"object_id": "twin", "config_entry_ids": ["f"], "connections": ["mac:aa"]},
    ]
    assert linked_devices(devices) == {"sensor": ["twin"], "twin": ["sensor"]}
    devices[1]["linked"] = ["sensor"]
    by_key = {f"device:{d['object_id']}": d for d in devices}
    by_key |= {"config_entry:e": {"domain": "esphome"}, "config_entry:f": {"domain": "fritz"}}
    parts = {"twin": [{"object_id": "device_tracker.x"}]}
    assert not _switch_off_device("twin", by_key, parts)

    store = MarkStore(hass)
    start = datetime(2026, 1, 1, 12, tzinfo=UTC)
    store.set("device:d1", "expected_offline", start)
    first = store.items["device:d1"]["seen"]
    store.set("device:d1", "expected_offline", start + timedelta(days=30), reason="x")
    assert store.items["device:d1"]["seen"] == first
    store.set("device:d1", "expected_offline", start + timedelta(days=30), restart=True)
    assert store.items["device:d1"]["seen"] != first


def test_a_device_not_seen_for_long_offers_to_wait_or_to_drop_the_note() -> None:
    from custom_components.ha_housekeeper.fix_ways import ways_for

    finding = {"rule_id": "device.not_seen", "topic": "down", "object_id": "d1"}
    ways = [w["way"] for w in ways_for(finding, {})]
    assert ways == ["wait_more", "mark_clear", "exchange", "object_actions"]


async def test_a_note_says_for_itself_how_long_to_wait(hass) -> None:
    from custom_components.ha_housekeeper.marks import MarkStore, not_seen_findings

    store, start = MarkStore(hass), datetime(2026, 1, 1, tzinfo=UTC)
    devices = [{"object_id": "d1"}]
    store.set("device:d1", "expected_offline", start, unseen_days=30)
    assert not_seen_findings(devices, store.items, start + timedelta(days=30))
    # An edit that does not name it keeps it; 0 never asks.
    store.set("device:d1", "expected_offline", start, reason="Drucker")
    assert store.items["device:d1"]["unseen_days"] == 30
    store.set("device:d1", "expected_offline", start, unseen_days=0)
    assert not not_seen_findings(devices, store.items, start + timedelta(days=900))
