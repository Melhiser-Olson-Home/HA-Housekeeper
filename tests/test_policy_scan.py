"""The rules on what a real scan leaves, not on objects made by hand."""

from __future__ import annotations

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.helpers import entity_registry as er  # noqa: E402
from homeassistant.setup import async_setup_component  # noqa: E402

from custom_components.ha_housekeeper.inventory import InventoryScanner  # noqa: E402
from custom_components.ha_housekeeper.policies import policies  # noqa: E402


async def _violations(hass: HomeAssistant, automations: list[dict], *rules: str) -> dict:
    assert await async_setup_component(hass, "automation", {"automation": automations})
    await hass.async_block_till_done()
    scanner = InventoryScanner(hass)
    await scanner.async_initialize()
    snapshot = await scanner.async_scan()
    result = policies(
        hass,
        snapshot,
        scanner.policies,
        scanner.ignored,
        only=frozenset(rules),
        details=scanner.get_details,
    )
    return {r["id"]: [i["object_id"] for i in r["items"]] for r in result["rules"] if r["enabled"]}


async def test_rules_see_triggers_and_actions(hass: HomeAssistant) -> None:
    registry = er.async_get(hass)
    registry.async_get_or_create("light", "test", "l1", suggested_object_id="a")
    registry.async_get_or_create(
        "sensor", "test", "b1", suggested_object_id="phone", original_device_class="battery"
    )
    hass.states.async_set("light.a", "off")
    hass.states.async_set("sensor.x", "1")
    hass.states.async_set("sensor.phone", "5", {"device_class": "battery"})
    lit = {
        "id": "a1",
        "alias": "Lit",
        "triggers": [{"trigger": "template", "value_template": "{{ is_state('sensor.x', '1') }}"}],
        "actions": [{"action": "light.turn_on", "target": {"entity_id": "light.a"}}],
    }
    every = "{{ states.sensor | selectattr('attributes.device_class', 'eq', 'battery') | list }}"
    watch = {
        "id": "a2",
        "alias": "Watch",
        "triggers": [{"trigger": "event", "event_type": "check"}],
        "conditions": [{"condition": "template", "value_template": every}],
        "actions": [{"action": "homeassistant.check_config"}],
    }
    rules = ("automation_literal_ids", "turn_on_only", "battery_no_automation")
    assert await _violations(hass, [lit, watch], *rules) == {
        "automation_literal_ids": ["automation.lit"],
        "turn_on_only": ["light.a"],
        "battery_no_automation": [],
    }


async def test_a_template_that_reads_a_helper_is_a_use(hass: HomeAssistant) -> None:
    registry = er.async_get(hass)
    for name in ("flag", "lonely"):
        registry.async_get_or_create(
            "input_boolean", "input_boolean", name, suggested_object_id=name
        )
        hass.states.async_set(f"input_boolean.{name}", "off")
    ids = ["input_boolean.flag", "input_boolean.lonely"]
    trigger = [{"trigger": "event", "event_type": "go"}]
    turn = [{"action": "input_boolean.turn_on", "target": {"entity_id": ids}}]
    read = "{% if is_state('input_boolean.flag', 'on') and is_state('input_boolean.gone', 'on') %}1{% endif %}"
    automations = [
        {"id": "w", "alias": "Writer", "triggers": trigger, "actions": turn},
        {
            "id": "r",
            "alias": "Reader",
            "triggers": trigger,
            "conditions": [{"condition": "template", "value_template": read}],
            "actions": turn,
        },
    ]
    found = await _violations(hass, automations, "helper_write_only")
    assert found == {"helper_write_only": ["input_boolean.lonely"]}


async def test_an_exemption_follows_a_rename_and_goes_with_its_object(hass: HomeAssistant) -> None:
    from datetime import timedelta
    from functools import partial

    from homeassistant.util import dt as dt_util

    from custom_components.ha_housekeeper.ignored import IgnoreStore
    from custom_components.ha_housekeeper.policies import object_known

    store, now = IgnoreStore(hass), dt_util.utcnow()
    for key in ("entity_area|light.a|", "user_inactive|u|", "entity_area|light.gone|"):
        store.decide(f"policy.{key}", "ignore", now)
    store.renamed("light.a", "light.b")
    known = partial(object_known, {"light.b"})
    store.tidy_policies(known, now + timedelta(days=29))
    assert len(store.entries()) == 3  # a scan or two without the object are no proof
    store.tidy_policies(known, now + timedelta(days=31))
    assert set(store.entries()) == {"policy.entity_area|light.b|", "policy.user_inactive|u|"}
