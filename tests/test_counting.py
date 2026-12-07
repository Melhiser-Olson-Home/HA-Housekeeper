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


def test_only_runs_after_a_change_are_judged() -> None:
    from datetime import UTC, datetime, timedelta

    from custom_components.ha_housekeeper.run_health import run_findings
    from custom_components.ha_housekeeper.runs import ERROR, FIELDS, RUNS, run_key

    now = datetime(2026, 12, 7, 12, tzinfo=UTC)
    item = {"object_type": "automation", "object_id": "automation.a", "name": "A"}
    counts = [0] * FIELDS
    counts[RUNS] = counts[ERROR] = 5
    yesterday = (now.date() - timedelta(days=1)).isoformat()
    items = {run_key(item): {"days": {yesterday: {"c": counts}}}}
    assert run_findings(items, [item], now)
    assert run_findings(items, [item], now, {"automation.a": now.date().isoformat()}) == []


async def test_a_decision_moves_to_the_sibling_rule_of_the_same_entity(hass) -> None:
    from datetime import UTC, datetime

    from custom_components.ha_housekeeper.ignored import IgnoreStore

    store = IgnoreStore(hass)
    store.decide("entity.state_unavailable|sensor.a|", "keep", datetime.now(UTC), reason="x")
    store.carry_over("entity.state_unknown|sensor.a|")
    assert not store.is_ignored("entity.state_unknown|sensor.a|"), "unknown is its own state"
    store.carry_over("entity.not_provided|sensor.a|")
    assert store.is_ignored("entity.not_provided|sensor.a|")
    assert store.entry("entity.state_unavailable|sensor.a|") is None
