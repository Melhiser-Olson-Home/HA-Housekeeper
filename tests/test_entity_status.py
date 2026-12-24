"""Table tests for the conservative entity classification and snapshot builders."""

from __future__ import annotations

from types import SimpleNamespace

import pytest

pytest.importorskip("homeassistant")

from custom_components.ha_housekeeper.inventory import (  # noqa: E402
    _entity_findings,
    _entity_status,
    _split_details,
    _structure_edges,
)


def _entry(**overrides):
    values = {
        "entity_id": "sensor.test",
        "disabled_by": None,
        "device_id": None,
        "config_entry_id": None,
    }
    return SimpleNamespace(**{**values, **overrides})


ENABLED_DEVICE = SimpleNamespace(disabled_by=None)
DISABLED_DEVICE = SimpleNamespace(disabled_by="user")
LOADED_ENTRY = SimpleNamespace(disabled_by=None)
DISABLED_ENTRY = SimpleNamespace(disabled_by="user")


@pytest.mark.parametrize(
    ("entry", "state", "devices", "config_entries", "expected"),
    [
        (_entry(disabled_by="user"), None, {}, {}, ("disabled", "entity_disabled")),
        (_entry(device_id="d"), "on", {}, {}, ("orphaned", "device_missing")),
        (_entry(device_id="d"), "on", {"d": DISABLED_DEVICE}, {}, ("disabled", "device_disabled")),
        (_entry(config_entry_id="c"), "on", {}, {}, ("orphaned", "config_entry_missing")),
        (
            _entry(config_entry_id="c"),
            "on",
            {},
            {"c": DISABLED_ENTRY},
            ("disabled", "integration_disabled"),
        ),
        (
            _entry(device_id="d", config_entry_id="c"),
            None,
            {"d": ENABLED_DEVICE},
            {"c": LOADED_ENTRY},
            ("orphaned", "state_missing"),
        ),
        (_entry(), "unavailable", {}, {}, ("unavailable", "state_unavailable")),
        (_entry(), "unknown", {}, {}, ("unknown", "state_unknown")),
        (_entry(entity_id="button.sync"), "unknown", {}, {}, ("active", "state_available")),
        (_entry(), "42", {}, {}, ("active", "state_available")),
    ],
)
def test_entity_status_table(entry, state, devices, config_entries, expected) -> None:
    state_object = None if state is None else SimpleNamespace(state=state)
    assert _entity_status(entry, state_object, config_entries, devices) == expected


def test_restored_placeholder_counts_as_not_provided_only_while_loaded() -> None:
    from homeassistant.config_entries import ConfigEntryState

    state = SimpleNamespace(state="unavailable", attributes={"restored": True})
    entry = _entry(config_entry_id="c")
    loaded = {"c": SimpleNamespace(disabled_by=None, state=ConfigEntryState.LOADED)}
    failed = {"c": SimpleNamespace(disabled_by=None, state=ConfigEntryState.SETUP_RETRY)}
    assert _entity_status(entry, state, loaded, {}) == ("orphaned", "not_provided")
    assert _entity_status(entry, state, failed, {}) == ("unavailable", "state_unavailable")


def test_restored_yaml_entity_counts_as_not_provided_only_while_its_platform_runs() -> None:
    state = SimpleNamespace(state="unavailable", attributes={"restored": True})
    entry = _entry(entity_id="sensor.old", platform="template")
    assert _entity_status(entry, state, {}, {}, {"template.sensor"}) == ("orphaned", "not_provided")
    assert _entity_status(entry, state, {}, {}, {"template"}) == (
        "unavailable",
        "state_unavailable",
    )


def test_an_entity_not_provided_waits_like_an_outage_before_it_is_a_finding() -> None:
    from datetime import UTC, datetime

    now = datetime(2026, 10, 19, 12, tzinfo=UTC)
    item = {
        "object_id": "sensor.x",
        "status": "orphaned",
        "reason": "not_provided",
        "status_since": None,
        "last_changed": "2026-10-19T11:58:00+00:00",
    }
    levels = (15, 1, 24, 168)
    assert _entity_findings([item], now, levels) == []
    assert (
        len(_entity_findings([{**item, "last_changed": "2026-10-19T11:00:00+00:00"}], now, levels))
        == 1
    )


def test_returns_after_restarts_reach_the_finding_from_the_second_on() -> None:
    item = {
        "object_id": "sensor.x",
        "status": "unavailable",
        "reason": "state_unavailable",
        "status_since": None,
        "down_since_start": True,
        "start_back": [60],
    }
    assert "after_start" not in _entity_findings([item])[0]
    [finding] = _entity_findings([{**item, "start_back": [90, 60]}])
    assert finding["after_start"] == {"returns": 2, "longest": 90, "last": 60}


def test_an_entity_not_provided_keeps_the_observation_period_of_its_outage() -> None:
    from custom_components.ha_housekeeper.inventory import _observed_as

    assert _observed_as({"status": "orphaned", "reason": "not_provided"}) == "unavailable"
    assert _observed_as({"status": "orphaned", "reason": "state_missing"}) == "orphaned"


async def test_the_day_without_the_entity_survives_restarts_and_ends_when_it_is_back(
    hass,
) -> None:
    from datetime import UTC, datetime, timedelta

    from custom_components.ha_housekeeper.inventory import _not_provided_settled
    from custom_components.ha_housekeeper.observations import ObservationStore

    store, start = ObservationStore(hass), datetime(2026, 10, 19, 15, tzinfo=UTC)
    await store.async_update({"not_provided:sensor.x": "not_provided"}, start)
    later = start + timedelta(hours=25)
    await store.async_update({"not_provided:sensor.x": "not_provided"}, later)
    assert _not_provided_settled(store.since("not_provided:sensor.x", "not_provided"), later)
    await store.async_update({}, later)  # provided again: the period ends
    await store.async_update({"not_provided:sensor.x": "not_provided"}, later)
    assert not _not_provided_settled(store.since("not_provided:sensor.x", "not_provided"), later)


def test_unavailable_is_never_reported_as_orphaned() -> None:
    state = SimpleNamespace(state="unavailable")
    assert _entity_status(_entry(), state, {}, {})[0] == "unavailable"


def test_disabled_takes_precedence_over_missing_state() -> None:
    assert _entity_status(_entry(disabled_by="integration"), None, {}, {})[0] == "disabled"


def test_entity_findings_only_cover_orphaned_and_unavailable() -> None:
    entities = [
        {
            "object_id": "a",
            "status": "orphaned",
            "reason": "config_entry_missing",
            "status_since": "t",
        },
        {
            "object_id": "b",
            "status": "unavailable",
            "reason": "state_unavailable",
            "status_since": None,
        },
        {"object_id": "c", "status": "disabled", "reason": "entity_disabled", "status_since": None},
        {"object_id": "d", "status": "active", "reason": "state_available", "status_since": None},
    ]
    findings = _entity_findings(entities)

    assert [item["object_id"] for item in findings] == ["a", "b"]
    assert findings[0]["confidence"] == 0.98
    assert findings[1]["confidence"] == 0.75


def test_structure_edges_cover_registry_relationships() -> None:
    entities = [
        {"object_id": "light.a", "device_id": "d1", "config_entry_id": "c1", "area_id": "kitchen"}
    ]
    devices = [
        {"object_id": "d1", "config_entry_ids": ["c1"], "via_device_id": "hub", "area_id": None}
    ]
    areas = [{"object_id": "kitchen", "floor_id": "ground"}]

    edges = {
        (e["source"], e["target"], e["relation"])
        for e in _structure_edges(entities, devices, areas)
    }

    assert edges == {
        ("device:d1", "entity:light.a", "PROVIDES"),
        ("config_entry:c1", "entity:light.a", "PROVIDES"),
        ("area:kitchen", "entity:light.a", "CONTAINS"),
        ("config_entry:c1", "device:d1", "OWNS"),
        ("device:hub", "device:d1", "VIA_DEVICE"),
        ("floor:ground", "area:kitchen", "CONTAINS"),
    }


def test_split_details_moves_bulky_fields_out_of_the_list_payload() -> None:
    objects = [
        {
            "object_type": "entity",
            "object_id": "sensor.a",
            "attributes": {"unit": "W"},
            "state": "1",
        },
        {
            "object_type": "automation",
            "object_id": "automation.b",
            "triggers": [{"p": 1}],
            "actions": [],
        },
        {"object_type": "area", "object_id": "kitchen"},
    ]
    details = _split_details(objects)

    assert details == {
        "entity:sensor.a": {"attributes": {"unit": "W"}},
        "automation:automation.b": {"triggers": [{"p": 1}], "actions": []},
    }
    assert "attributes" not in objects[0]
    assert objects[0]["state"] == "1"
    assert "triggers" not in objects[1]


def test_unavailable_threshold_hides_short_outages_only() -> None:
    from datetime import UTC, datetime

    now = datetime(2026, 10, 10, tzinfo=UTC)
    entities = [
        {
            "object_id": "old",
            "status": "unavailable",
            "reason": "r",
            "status_since": "2026-10-01T00:00:00+00:00",
        },
        {
            "object_id": "new",
            "status": "unavailable",
            "reason": "r",
            "status_since": "2026-10-09T00:00:00+00:00",
        },
        {"object_id": "none", "status": "unavailable", "reason": "r", "status_since": None},
        {
            "object_id": "orph",
            "status": "orphaned",
            "reason": "r",
            "status_since": "2026-10-09T00:00:00+00:00",
        },
    ]
    # info after 2 days: the outage of one day is too young, the one without a start is unknown
    ids = lambda info: [  # noqa: E731
        f["object_id"] for f in _entity_findings(entities, now, (info, 50, 60, 200))
    ]
    assert ids(5) == ["old", "new", "orph"]
    assert ids(2880) == ["old", "orph"]
    assert [f["object_id"] for f in _entity_findings(entities, now)] == [
        "old",
        "new",
        "none",
        "orph",
    ]


@pytest.mark.parametrize(
    ("overrides", "expected"),
    [
        ({}, "low"),
        ({"state_class": "measurement"}, "high"),
        ({"state_class": "measurement", "returns": 4}, "low"),  # wind gusts: a value only at times
        ({"device_id": None}, "high"),
    ],
)
def test_unknown_on_a_working_device_does_not_grow_loud_by_age(overrides, expected) -> None:
    from datetime import UTC, datetime, timedelta

    since = (datetime.now(UTC) - timedelta(days=30)).isoformat()
    unknown = {
        "object_id": "sensor.last_online",
        "device_id": "d",
        "status": "unknown",
        "reason": "state_unknown",
        "had_value": True,
        "status_since": since,
        **overrides,
    }
    works = {
        "object_id": "sensor.ip",
        "device_id": "d",
        "status": "active",
        "reason": "state_available",
    }
    [finding] = _entity_findings([unknown, works], levels=(15, 1, 24, 168))
    assert finding["outage_level"] == expected


def test_an_entity_that_comes_and_goes_is_flagged_after_two_returns() -> None:
    from datetime import UTC, datetime

    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    base = {
        "object_id": "sensor.phone_last_online",
        "device_id": "d1",
        "status": "unknown",
        "reason": "state_unknown",
        "status_since": "2026-12-03T11:11:00+00:00",
        "had_value": True,
        "returns": 2,
    }
    tracker = {
        "object_id": "device_tracker.phone",
        "device_id": "d1",
        "status": "active",
        "state": "not_home",
        "attributes": {"source_type": "router"},
    }
    flagged = _entity_findings([base, tracker], now)
    assert flagged[0]["follows_device"] == {"returns": 2}
    # "Last online" while the device is at home: it comes and goes, so it is flagged all the same.
    assert _entity_findings([base, {**tracker, "state": "home"}], now)[0]["follows_device"]
    # Seen to come back once only, never a value, or unavailable while the device is at home: an ordinary finding.
    for other in (
        [{**base, "returns": 1}, tracker],
        [{**base, "had_value": False}, tracker],
        [{**base, "state_class": "measurement"}, tracker],
        [{**base, "status": "unavailable"}, {**tracker, "state": "home"}],
        # A GPS tracker away from home (a car) does not mean the device is off.
        [{**base, "status": "unavailable"}, {**tracker, "attributes": {"source_type": "gps"}}],
    ):
        assert not any(f.get("follows_device") for f in _entity_findings(other, now))
    assert _entity_findings([{**base, "status": "unavailable"}, tracker], now)[0]["follows_device"]


def test_unavailable_while_the_device_delivers_comes_and_goes_after_three_returns() -> None:
    from datetime import UTC, datetime

    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    program = {
        "object_id": "sensor.washer_program_end",
        "device_id": "d1",
        "status": "unavailable",
        "reason": "state_unavailable",
        "status_since": "2026-12-03T11:11:00+00:00",
        "had_value": True,
        "returns": 3,
    }
    door = {"object_id": "binary_sensor.washer_door", "device_id": "d1", "status": "active"}
    assert _entity_findings([program, door], now)[0]["follows_device"] == {"returns": 3}
    # Two returns may be restarts; without a working entity the device itself is down.
    for other in ([{**program, "returns": 2}, door], [program]):
        assert not any(f.get("follows_device") for f in _entity_findings(other, now))


async def test_the_observation_counts_how_often_an_object_came_back(hass) -> None:
    from datetime import UTC, datetime, timedelta

    from custom_components.ha_housekeeper.observations import ObservationStore

    store = ObservationStore(hass)
    await store.async_load()
    t0 = datetime(2026, 12, 1, tzinfo=UTC)
    for step, state in enumerate(["active", "unknown", "active", "unknown", "active", "unknown"]):
        await store.async_update({"entity:sensor.x": state}, t0 + timedelta(hours=step))
    assert store.returns("entity:sensor.x") == 2
    assert store.had_value("entity:sensor.x")


async def test_the_history_adds_the_returns_once_a_day_and_only_for_known_candidates(hass) -> None:
    from unittest.mock import patch

    from custom_components.ha_housekeeper.inventory import InventoryScanner

    scanner = InventoryScanner.__new__(InventoryScanner)
    scanner.hass = hass
    scanner._history_returns = {}
    scanner.hide_comes_and_goes = True
    scanner.outage_info_minutes = 15
    base = {"status": "unknown", "device_id": "d1", "had_value": True, "returns": 0}
    entities = [
        {**base, "object_id": "sensor.a"},
        {**base, "object_id": "sensor.b", "had_value": False},
        {**base, "object_id": "sensor.c", "state_class": "measurement"},
    ]
    calls: list[list[str]] = []

    async def fake(_hass, ids, _start, _min_seconds):
        calls.append(list(ids))
        return {"sensor.a": 3}

    with patch("custom_components.ha_housekeeper.inventory.read_returns", fake):
        await scanner._add_history_returns(entities)
        await scanner._add_history_returns(entities)
    assert entities[0]["returns"] == 3
    assert entities[1]["returns"] == 0 and entities[2]["returns"] == 0
    assert calls == [["sensor.a", "sensor.c"]], (
        "read once, the second scan takes the answer of the day; a measurement for its unknown too"
    )


async def test_without_the_option_the_history_is_not_read(hass) -> None:
    from unittest.mock import patch

    from custom_components.ha_housekeeper.inventory import InventoryScanner

    scanner = InventoryScanner.__new__(InventoryScanner)
    scanner.hass = hass
    scanner._history_returns = {}
    scanner.hide_comes_and_goes = False
    entities = [
        {
            "status": "unknown",
            "device_id": "d",
            "had_value": True,
            "returns": 0,
            "object_id": "sensor.a",
        }
    ]
    with patch(
        "custom_components.ha_housekeeper.inventory.read_returns", side_effect=AssertionError
    ):
        await scanner._add_history_returns(entities)
    assert entities[0]["returns"] == 0
