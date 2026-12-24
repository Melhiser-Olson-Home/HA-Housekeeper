"""A button to a view that is gone, and an option a helper does not have."""

from __future__ import annotations

from types import SimpleNamespace

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402

from custom_components.ha_housekeeper.dead_choices import (  # noqa: E402
    missing_option_findings,
    missing_view_findings,
)
from custom_components.ha_housekeeper.inventory import InventoryScanner  # noqa: E402

TECH = {"views": [{"title": "Cellar rooms", "path": "cellar-rooms"}, {"title": "Power"}]}
SELECT = "input_select.mode"


def test_a_view_is_missing_only_where_the_dashboard_lists_its_views() -> None:
    def home(*targets: str) -> dict:
        cards = [{"type": "button", "tap_action": {"navigation_path": t}} for t in targets]
        return {"views": [{"title": "Start", "path": "start", "cards": cards}]}

    fine = home(
        "/tech/cellar-rooms?edit=1",
        "/tech/1",
        "/tech",
        "/tech/{{ states('sensor.x') }}",
        "/tech/[[[ return 1 ]]]",
        "/tech/hass-unused-entities",
        "/made/kitchen",
        "/config/devices",
        "#popup",
    )
    made = {"strategy": {"type": "original-states"}, "views": []}
    assert missing_view_findings({"home": fine, "tech": TECH, "made": made}) == []

    (finding,) = missing_view_findings(
        {"home": home("/tech/cellar-room", "/tech/cellar-room#top"), "tech": TECH}
    )
    evidence = finding["evidence"][0]
    assert (finding["object_id"], finding["affected_object"]) == ("home", "/tech/cellar-room")
    assert (evidence["count"], evidence["similar"]) == (2, "cellar-rooms")
    assert evidence["places"][0] == {"view": "Start", "card": "button"}


def _automation(**config) -> dict:
    return {"object_type": "automation", "object_id": "automation.a", "source": "config", **config}


def _select(option: str, **more) -> dict:
    return {
        "action": "input_select.select_option",
        "target": {"entity_id": SELECT},
        "data": {"option": option},
        **more,
    }


def test_an_option_is_missing_only_where_nothing_else_explains_it() -> None:
    options = {SELECT: ["home", "away"]}
    state = {"trigger": "state", "entity_id": SELECT}

    def found(*items: dict) -> list[tuple[str, str]]:
        return [
            (f["rule_id"], f["affected_object"]) for f in missing_option_findings([*items], options)
        ]

    fine = _automation(
        triggers=[
            {**state, "attribute": "icon", "to": "mdi:home"},
            {**state, "to": ["home", "unavailable"]},
            {**state, "entity_id": [SELECT, "sensor.x"], "to": "on"},
        ],
        actions=[_select("{{ x }}"), _select("gone", enabled=False)],
    )
    assert found(fine) == []
    bad = _automation(
        triggers=[{**state, "to": "night"}],
        conditions=[{"condition": "state", "entity_id": SELECT, "state": "party"}],
        actions=[{"choose": [{"sequence": [_select("party")]}]}],
    )
    assert found(bad) == [
        ("automation.option_never", f"{SELECT} → night"),
        ("automation.option_gone", f"{SELECT} → party"),
    ], "the comparison with an option that is also selected says nothing new"
    sets = {
        "object_type": "script",
        "object_id": "script.s",
        "actions": [{"action": "input_select.set_options", "target": {"entity_id": SELECT}}],
    }
    assert found(bad, sets) == [], "its options change while Home Assistant runs"


async def test_an_exception_of_the_old_rule_holds_for_the_finding(hass: HomeAssistant) -> None:
    from homeassistant.components.lovelace.const import LOVELACE_DATA

    config = {"views": [{"path": "a", "cards": [{"type": "button", "navigation_path": "/home/b"}]}]}

    async def load(force: bool) -> dict:
        return config

    hass.data[LOVELACE_DATA] = SimpleNamespace(
        dashboards={
            "home": SimpleNamespace(async_load=load, config={"title": "Home"}, mode="storage")
        },
        resources=SimpleNamespace(async_items=list),
    )
    scanner = InventoryScanner(hass)
    old = "policy.dashboard_navigation|home|"
    gone = "policy.input_number_config|input_number.x|"
    scanner.ignored.decide(gone, "ignore", dt_util.utcnow())
    scanner.ignored.decide(old, "ignore", dt_util.utcnow(), reason="on purpose")
    snapshot = await scanner.async_scan()
    (finding,) = [f for f in snapshot["findings"] if f["rule_id"] == "dashboard.missing_view"]
    assert (finding["topic"], finding["urgency"]) == ("broken_references", "soon")
    assert finding["ignored"] and finding["ignore_info"]["reason"] == "on purpose"
    assert scanner.ignored.entry(old) is None and scanner.ignored.entry(gone) is None
