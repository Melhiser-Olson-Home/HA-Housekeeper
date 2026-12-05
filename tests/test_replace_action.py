"""Replacing a called action: only the call is rewritten, and a missing one is replaced from its finding."""

from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.util.yaml import load_yaml  # noqa: E402
from test_cleanup_exec import fake_backup, make_scanner, run  # noqa: E402
from test_references import reload_services, write_config  # noqa: E402

from custom_components.ha_housekeeper.cleanup import build_plan  # noqa: E402
from custom_components.ha_housekeeper.fix_ways import _broken_ways  # noqa: E402
from custom_components.ha_housekeeper.references import (  # noqa: E402
    action_exists,
    preview_replacement,
    rewrite,
    source_keys,
)
from custom_components.ha_housekeeper.service_check import action_callers  # noqa: E402

OLD, NEW = "notify.mobile_app_old", "notify.mobile_app_new"


@pytest.fixture(autouse=True)
def clean_config_files(hass: HomeAssistant):
    yield
    Path(hass.config.path("automations.yaml")).unlink(missing_ok=True)


def test_only_the_call_is_rewritten_and_templates_and_blueprint_inputs_stay():
    item = {
        "use_blueprint": {"input": {"phone": OLD}},
        "actions": [
            {"action": OLD, "data": {"message": OLD}},
            {"choose": [{"sequence": [{"service": OLD}]}]},
            {"action": "{{ 'notify.mobile_app_old' }}"},
        ],
    }
    new, changes, manual = rewrite(item, OLD, NEW, "action")
    assert [c["location"] for c in changes] == [
        "actions/0/action",
        "actions/1/choose/0/sequence/0/service",
    ]
    assert new["actions"][0] == {"action": NEW, "data": {"message": OLD}}
    assert manual == ["use_blueprint/input/phone", "actions/2/action"]


async def test_a_missing_action_is_replaced_in_the_automation_and_undone(hass: HomeAssistant):
    path = write_config(
        hass,
        "automations.yaml",
        f"- id: auto-1\n  alias: Heating\n  trigger:\n    - platform: state\n      entity_id: sensor.old_temp\n"
        f"  action:\n    - service: {OLD}\n      data:\n        message: hello\n",
    )
    reload_services(hass)

    async def notify(call):
        return None

    hass.services.async_register("notify", "mobile_app_new", notify)
    scanner = await make_scanner(hass)
    manager, _ = fake_backup()
    hass.states.async_set("automation.heating", "on", {"friendly_name": "Heating", "id": "auto-1"})
    automation = SimpleNamespace(
        entity_id="automation.heating",
        unique_id="auto-1",
        name="Heating",
        raw_config=load_yaml(path)[0],
        referenced_entities=set(),
        referenced_devices=set(),
        referenced_areas=set(),
        referenced_floors=set(),
        referenced_labels=set(),
    )
    component = SimpleNamespace(entities=[automation])
    with (
        patch.object(
            type(scanner),
            "_runtime_component",
            lambda self, domain: component if domain == "automation" else None,
        ),
        patch("homeassistant.components.backup.async_get_manager", return_value=manager),
    ):
        snapshot = await scanner.async_scan()
        finding = next(
            f for f in snapshot["findings"] if f["rule_id"] == "automation.missing_service"
        )
        way = _broken_ways(finding, False)[0]
        assert (way["way"], way["target_kind"]) == ("replace_target", "action")
        request = {
            "kind": "replace_references",
            "object_id": OLD,
            "target": NEW,
            "target_kind": "action",
        }
        data = {
            (OLD, NEW, "action"): await preview_replacement(
                hass, snapshot, OLD, NEW, None, "action"
            )
        }
        blocked = build_plan(snapshot, [request], datetime.now(UTC), reference_data=data)
        assert "action_missing" in blocked["actions"][0]["reasons"]  # nobody said that it exists
        plan = build_plan(
            snapshot,
            [request],
            datetime.now(UTC),
            reference_data=data,
            action_exists=lambda ident: action_exists(hass, ident),
        )
        scanner.journal.add(plan)
        assert plan["actions"][0]["verdict"] == "review"
        await run(scanner, plan, [OLD])
        assert load_yaml(path)[0]["action"][0] == {"service": NEW, "data": {"message": "hello"}}
        outcome = await scanner.cleanup.undo(plan["plan_id"], None)
        assert outcome["results"] == [{"object_id": OLD, "outcome": "undone"}]
        assert load_yaml(path)[0]["action"][0]["service"] == OLD


def test_callers_include_dashboard_cards_and_lead_to_their_sources():
    card = {"type": "button", "tap_action": {"action": "perform-action", "perform_action": OLD}}
    config = {"views": [{"sections": [{"cards": [{"type": "grid", "cards": [card]}]}]}]}
    calls = action_callers(
        [{"object_type": "script", "object_id": "script.a", "actions": [{"action": OLD}]}],
        {"home": config},
    )
    assert calls == {OLD: ["dashboard:home", "script:script.a"]}
    assert source_keys({"action_calls": calls}, OLD, "action") == calls[OLD]
    new, changes, _ = rewrite(config, OLD, NEW, "action")
    assert len(changes) == 1 and changes[0]["location"].endswith("tap_action/perform_action")
    # a key of its own in a foreign card is no call; a popup keeps its call in data, a card in JavaScript
    popup = {"action": "fire-dom-event", "browser_mod": {"data": {"content": card}}}
    other = {
        "views": [
            {"cards": [{"type": "custom:x", "service": "sensor.temperature"}, popup]},
            {"cards": [{"type": "custom:button-card", "name": f"[[[ return '{OLD}' ]]]"}]},
        ]
    }
    assert list(action_callers([], {"other": other})) == [OLD]
    kept, changes, manual = rewrite(other, OLD, NEW, "action")
    assert kept == other and changes == [] and len(manual) == 2
