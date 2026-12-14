"""Replacing a called action: only the call is rewritten, and a missing one is replaced from its finding."""

import asyncio
import copy
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.components.lovelace.const import LOVELACE_DATA  # noqa: E402
from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.helpers import entity_registry as er  # noqa: E402
from homeassistant.util.yaml import load_yaml  # noqa: E402
from pytest_homeassistant_custom_component.common import MockConfigEntry  # noqa: E402
from test_cleanup_exec import fake_backup, make_scanner, run  # noqa: E402
from test_references import reload_services, write_config  # noqa: E402

from custom_components.ha_housekeeper import cleanup_exec, references  # noqa: E402
from custom_components.ha_housekeeper.cleanup import build_plan, merge_requests  # noqa: E402
from custom_components.ha_housekeeper.cleanup_exec import _calls_check  # noqa: E402
from custom_components.ha_housekeeper.fix_ways import _broken_ways  # noqa: E402
from custom_components.ha_housekeeper.references import (  # noqa: E402
    action_exists,
    preview_replacement,
    rewrite,
    source_keys,
)
from custom_components.ha_housekeeper.service_check import (  # noqa: E402
    action_callers,
    missing_dashboard_findings,
    service_calls,
)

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


async def test_one_plan_moves_tracker_and_notification_in_the_same_automation(hass: HomeAssistant):
    """The assistant "New phone": both steps write one automation, and undo puts it back."""
    trackers = ("device_tracker.old", "device_tracker.new")
    path = write_config(
        hass,
        "automations.yaml",
        f"- id: auto-1\n  alias: Phone\n  trigger:\n    - platform: state\n      entity_id: {trackers[0]}\n"
        f"  action:\n    - service: {OLD}\n      data:\n        message: hello\n",
    )
    before = load_yaml(path)
    reload_services(hass)

    async def notify(call):
        return None

    for name in (OLD, NEW):
        hass.services.async_register("notify", name.split(".")[1], notify)
    registry = er.async_get(hass)
    for tracker in trackers:
        registry.async_get_or_create(
            "device_tracker", "mobile_app", tracker, suggested_object_id=tracker.split(".")[1]
        )
        hass.states.async_set(tracker, "home")
    scanner = await make_scanner(hass)
    manager, _ = fake_backup()
    hass.states.async_set("automation.phone", "on", {"friendly_name": "Phone", "id": "auto-1"})
    automation = SimpleNamespace(
        entity_id="automation.phone",
        unique_id="auto-1",
        name="Phone",
        raw_config=before[0],
        referenced_entities={trackers[0]},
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
        steps = [(OLD, NEW, "action"), (*trackers, "entity")]
        plan = build_plan(
            snapshot,
            [
                {"kind": "replace_references", "object_id": old, "target": new, "target_kind": kind}
                for old, new, kind in steps
            ],
            datetime.now(UTC),
            reference_data={
                step: await preview_replacement(hass, snapshot, *step[:2], None, step[2])
                for step in steps
            },
            action_exists=lambda ident: action_exists(hass, ident),
        )
        scanner.journal.add(plan)
        # Home Assistant stops in the second step, after the file was written: both can go back.
        cut = copy.deepcopy(plan)
        cut["plan_id"] = "cut-off"
        scanner.journal.add(cut)
        reload = scanner.cleanup._reload
        calls = AsyncMock(side_effect=[None, asyncio.CancelledError])
        with patch.object(scanner.cleanup, "_reload", calls), pytest.raises(asyncio.CancelledError):
            await run(scanner, cut, [OLD, trackers[0]])
        assert cut["status"] == "partial" and "partial" not in cut["actions"][1]
        assert cut["actions"][1]["result"]["stopped"] == "interrupted_partly"
        outcome = await scanner.cleanup.undo("cut-off", None)
        assert [r["outcome"] for r in outcome["results"]] == ["undone", "undone"]
        assert load_yaml(path) == before and scanner.cleanup._reload == reload

        await run(scanner, plan, [OLD, trackers[0]])
        assert [a["result"]["state"] for a in plan["actions"]] == ["done", "done"]
        item = load_yaml(path)[0]
        assert (item["trigger"][0]["entity_id"], item["action"][0]["service"]) == (trackers[1], NEW)
        await scanner.cleanup.undo(plan["plan_id"], None)
        assert load_yaml(path) == before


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


def test_a_dashboard_reports_missing_actions_and_offers_what_can_be_rewritten():
    popup = {"tap_action": {"perform_action": "lock.gone"}}
    cards = [
        {"type": "button", "tap_action": {"action": "perform-action", "perform_action": OLD}},
        {"type": "button", "tap_action": {"action": "fire-dom-event", "data": {"content": popup}}},
        {"type": "custom:x", "service": "sensor.temperature"},
    ]
    config = {"views": [{"title": "Home", "cards": cards}]}
    boards = {"home": (config, "storage"), "file": (config, "yaml")}

    def none(domain, name):
        return False

    found = {
        (f["object_id"], f["affected_object"]): f
        for f in missing_dashboard_findings(boards, none, ())
    }
    assert set(found) == {(board, action) for board in boards for action in (OLD, "lock.gone")}
    ways = {key: [w["way"] for w in _broken_ways(f, False)] for key, f in found.items()}
    assert ways[("home", OLD)] == ["replace_target", "open_editor"]
    assert ways[("home", "lock.gone")] == ways[("file", OLD)] == ["open_editor"]
    keys = (("home", OLD), ("home", "lock.gone"), ("file", OLD))
    assert [found[key]["evidence"][0]["by_hand"] for key in keys] == [None, "popup", "yaml"]
    # an app that is not loaded explains its notify action
    left = missing_dashboard_findings({"home": boards["home"]}, none, {"mobile_app"})
    assert [f["affected_object"] for f in left] == ["lock.gone"]


async def test_a_scan_places_the_missing_action_on_its_card_and_never_calls_for_now(
    hass: HomeAssistant,
):
    tap = {"action": "perform-action", "perform_action": "lock.gone"}
    config = {"views": [{"title": "Hall", "cards": [{"type": "button", "tap_action": tap}]}]}
    board = SimpleNamespace(
        mode="storage", config={"title": "Home"}, async_load=AsyncMock(return_value=config)
    )
    scanner = await make_scanner(hass)
    hass.data[LOVELACE_DATA] = SimpleNamespace(
        dashboards={"home": board}, resources=SimpleNamespace(async_items=list)
    )
    snapshot = await scanner.async_scan()
    finding = next(f for f in snapshot["findings"] if f["rule_id"] == "dashboard.missing_service")
    place = finding["evidence"][0]["place"]
    assert (place["view"], place["card"], place["card_missing"]) == ("Hall", "button", 0)
    assert finding["urgency"] != "now" and finding["topic"] == "broken_references"


def test_a_renewed_or_merged_plan_still_knows_what_it_replaces():
    action = {
        "kind": "replace_references",
        "object_id": "script.old",
        "target": "script.new",
        "target_kind": "action",
    }
    entity = {k: v for k, v in action.items() if k != "target_kind"}
    assert merge_requests([{"actions": [action]}])[0] == [action]
    merged, conflicts, _ = merge_requests([{"actions": [action]}, {"actions": [entity]}])
    assert (merged, len(conflicts)) == ([], 1), "an action and an entity are two requests"


def test_a_call_deep_inside_blocks_is_found():
    step = {"action": OLD}
    for _ in range(6):
        step = {"choose": [{"conditions": [], "sequence": [{"if": [], "then": [step]}]}]}
    assert [service for service, _ in service_calls([step])] == [OLD]


async def test_a_call_that_is_not_in_the_source_is_named_and_checked(hass: HomeAssistant):
    snapshot = {"action_calls": {OLD: ["automation:from_blueprint"]}, "findings": [], "edges": []}
    loaded = {
        "item": {"use_blueprint": {"path": "x.yaml"}},
        "name": "From a blueprint",
        "hash": "h",
    }
    with patch.object(references, "load_source", AsyncMock(return_value=loaded)):
        _, (source,) = await references.collect_sources(hass, snapshot, OLD, NEW, None, "action")
    assert (source["writable"], source["reason"]) == (False, "call_elsewhere")
    gone = {**loaded, "item": {"actions": []}}
    with patch.object(references, "load_source", AsyncMock(return_value=gone)):
        _, (source,) = await references.collect_sources(hass, snapshot, OLD, NEW, None, "action")
    assert source["reason"] == "call_not_found"

    key = "automation:from_blueprint"
    action = {"object_id": OLD, "target": NEW, "target_kind": "action", "sources": []}
    action["result"] = {"sources": [{"source": key, "state": "done"}]}

    async def check(item, callers):
        read = AsyncMock(return_value={**loaded, "item": item})
        with patch.object(cleanup_exec, "load_source", read):
            found = await _calls_check(hass, action, {"action_calls": {OLD: callers}})
        return found["check"], found["ok"]

    assert await check({"actions": []}, [key]) == ("calls_replaced", False)
    assert await check({"actions": []}, []) == ("calls_replaced", True)
    action["sources"] = [{"source": key, "manual": ["popup"]}]
    assert await check({"actions": []}, [key]) == ("calls_replaced_hand", True)
    left = {"actions": [{"action": OLD}]}
    assert await check(left, [key]) == ("calls_replaced", False), "a call left beside the popup"


async def test_a_missing_action_in_a_template_helper_is_found_replaced_and_undone(
    hass: HomeAssistant,
):
    hass.services.async_register("notify", "mobile_app_new", AsyncMock())
    options = {"template_type": "button", "name": "Bell", "press": [{"action": OLD}]}
    entry = MockConfigEntry(domain="template", title="Bell", options=options)
    entry.add_to_hass(hass)
    er.async_get(hass).async_get_or_create(
        "button", "template", "bell", config_entry=entry, suggested_object_id="bell"
    )
    card = {"type": "button", "entity": "button.bell"}
    board = SimpleNamespace(
        mode="storage",
        config={"title": "Home"},
        async_load=AsyncMock(return_value={"views": [{"cards": [card]}]}),
    )
    scanner = await make_scanner(hass)
    hass.data[LOVELACE_DATA] = SimpleNamespace(
        dashboards={"home": board}, resources=SimpleNamespace(async_items=list)
    )
    manager, _ = fake_backup()
    with (
        patch.object(hass.config_entries, "async_reload", AsyncMock()),
        patch("homeassistant.components.backup.async_get_manager", return_value=manager),
    ):
        snapshot = await scanner.async_scan()
        finding = next(
            f for f in snapshot["findings"] if f["rule_id"] == "config_entry.missing_service"
        )
        assert finding["evidence"][0]["location"] == "press/0/action"
        assert finding["impact"] == "low"  # the button it makes stands on a dashboard
        assert _broken_ways(finding, False)[0]["target_kind"] == "action"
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
        plan = build_plan(
            snapshot,
            [request],
            datetime.now(UTC),
            reference_data=data,
            action_exists=lambda ident: action_exists(hass, ident),
        )
        scanner.journal.add(plan)
        await run(scanner, plan, [OLD])
        assert entry.options["press"] == [{"action": NEW}]
        outcome = await scanner.cleanup.undo(plan["plan_id"], None)
        assert outcome["results"] == [{"object_id": OLD, "outcome": "undone"}]
        assert entry.options["press"] == [{"action": OLD}]


async def test_two_actions_in_one_automation_run_in_one_plan_and_only_undo_in_order(
    hass: HomeAssistant,
):
    pairs = [(OLD, NEW), ("notify.mobile_app_gone", "notify.mobile_app_too")]
    for _, new in pairs:
        hass.services.async_register("notify", new.split(".")[1], AsyncMock())
    path = write_config(
        hass,
        "automations.yaml",
        "- id: auto-1\n  alias: Heating\n  trigger: []\n  action:\n"
        + "".join(f"    - service: {old}\n" for old, _ in pairs),
    )
    reload_services(hass)
    original = Path(path).read_text(encoding="utf-8")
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
        data = {
            (old, new, "action"): await preview_replacement(
                hass, snapshot, old, new, None, "action"
            )
            for old, new in pairs
        }
        requests = [
            {"kind": "replace_references", "object_id": old, "target": new, "target_kind": "action"}
            for old, new in pairs
        ]
        plan = build_plan(
            snapshot,
            requests,
            datetime.now(UTC),
            reference_data=data,
            action_exists=lambda ident: action_exists(hass, ident),
        )
        scanner.journal.add(plan)
        await run(scanner, plan, [old for old, _ in pairs])
        assert [step["service"] for step in load_yaml(path)[0]["action"]] == [n for _, n in pairs]
        alone = await scanner.cleanup.undo(plan["plan_id"], [OLD])
        assert alone["results"] == [{"object_id": OLD, "outcome": "conflict_later_step"}]
        outcome = await scanner.cleanup.undo(plan["plan_id"], None)
        assert [r["outcome"] for r in outcome["results"]] == ["undone", "undone"]
        assert Path(path).read_text(encoding="utf-8") == original


async def test_only_an_automation_in_automations_yaml_can_be_deleted(hass: HomeAssistant) -> None:
    from custom_components.ha_housekeeper.automation_delete import deletable_ids

    path = Path(hass.config.path("automations.yaml"))
    path.write_text("- id: '1'\n  alias: a\n", encoding="utf-8")
    assert await deletable_ids(hass, {"1", "2"}) == {"1"}
    path.write_text("- id: '1'\n  alias: !secret x\n", encoding="utf-8")
    assert await deletable_ids(hass, {"1"}) == set()


def test_a_later_step_only_holds_back_the_sources_it_rewrote() -> None:
    from custom_components.ha_housekeeper.cleanup_exec import _step_sources, _written_over

    def step(*sources: str) -> dict:
        return {"result": {"state": "done", "sources": [{"source": s} for s in sources]}}

    first, second = step("a", "b"), step("b", "c")
    plan = {"actions": [first, second]}
    assert _written_over(plan, first) == {"b"}
    assert _step_sources(first) - _written_over(plan, first) == {"a"}
    assert _written_over(plan, second) == set()
