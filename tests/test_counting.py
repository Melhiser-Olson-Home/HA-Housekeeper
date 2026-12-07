"""One cause, one message; and no advice or alarm where nothing will come of it."""

from __future__ import annotations

from datetime import UTC, datetime

import pytest

pytest.importorskip("homeassistant")

from custom_components.ha_housekeeper.fix_ways import ways_for  # noqa: E402
from custom_components.ha_housekeeper.inventory import _count_from_windows  # noqa: E402
from custom_components.ha_housekeeper.notify import broken  # noqa: E402
from custom_components.ha_housekeeper.signals import situations  # noqa: E402

NOW = datetime(2026, 12, 7, 8, tzinfo=UTC)


def test_waiting_is_not_advised_once_auto_pause_has_given_up() -> None:
    finding = {
        "rule_id": "config_entry.not_loaded",
        "object_id": "e1",
        "topic": "down",
        "evidence": [{"kind": "paused", "exhausted": True}],
    }
    ways = ways_for(finding, {"objects": [], "edges": []})
    assert [w["way"] for w in ways if w["recommended"]] == ["open_integration"]
    assert "wait" not in [w["way"] for w in ways]


def test_an_outage_in_a_mark_window_is_counted_from_its_end() -> None:
    entity = {
        "object_id": "sensor.a",
        "device_id": "d1",
        "status_since": "2026-12-06T20:00:00+00:00",
    }
    _count_from_windows([entity], {"device:d1": NOW})
    assert entity["counts_since"] == NOW.isoformat()


def test_a_runtime_scene_is_not_announced_and_a_chain_is_one_event() -> None:
    scene = {"classification": "broken_reference", "runtime_created": True}
    assert broken([scene]) == []
    finding = lambda key: {  # noqa: E731
        "key": key,
        "object_id": key,
        "rule_id": "r",
        "classification": "problem",
        "urgency": "now",
        "cause_id": "c",
    }
    snapshot = {
        "findings": [finding("device"), finding("entity")],
        "causes": [{"id": "c", "finding_key": "device", "kind": "device_down"}],
    }
    assert list(situations(snapshot, [], None, NOW)) == ["critical:device"]
