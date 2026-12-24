"""Dashboard resources that load nothing any more, and the plan that takes them out."""

from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from test_cleanup_exec import make_scanner, run

from custom_components.ha_housekeeper import card_resources
from custom_components.ha_housekeeper.cleanup import build_plan
from custom_components.ha_housekeeper.policies import policies
from custom_components.ha_housekeeper.system_usage import card_status


def _row(url: str, status: str) -> dict:
    return {"url": url, "type": "module", "status": status}


def test_only_entries_that_load_nothing_can_go() -> None:
    rows = [
        _row("/local/gone.js", "missing"),
        _row("/hacsfiles/lost/lost.js", "missing"),
        _row("/local/twice.js?v=1", "used"),
        _row("/local/twice.js?v=3", "used"),
        _row("/local/idle.js", "unused"),
        _row("/hacsfiles/idle/idle.js", "unused"),
        _row("/local/seen.js", "unused"),
        _row("https://example.com/x.js", "external"),
    ]
    dashboard = {
        "object_type": "dashboard",
        "object_id": "technik",
        "card_sources": [
            {"card": "lost", "state": "missing_file", "source": "/hacsfiles/lost/lost.js"},
            {"card": "seen", "state": "resource", "source": "/local/seen.js"},
        ],
    }
    snapshot = {
        "objects": [dashboard],
        "meta": {"coverage": [{"source": "dashboards", "state": "checked"}]},
    }
    found = card_resources.mark([dict(r) for r in rows], snapshot, True)
    assert [r["reasons"] for r in found] == [
        [],
        ["resource_in_use"],
        [],
        ["resource_used"],
        ["resource_unused"],
        ["resource_marketplace"],
        ["resource_used"],
        ["resource_external"],
    ]
    assert found[2]["stays"] == "/local/twice.js?v=3" and found[3]["stays"] is None
    assert found[1]["used_by"] == ["dashboard:technik"]
    # Dashboards that could not be read may use the card; resources in YAML are never touched.
    snapshot["meta"]["coverage"][0]["state"] = "partial"
    assert card_resources.mark([dict(rows[0])], snapshot, True)[0]["reasons"]
    assert card_resources.mark([dict(rows[0])], snapshot, False)[0]["reasons"] == ["resource_yaml"]


def test_the_rule_names_dead_entries_and_leaves_findings_and_the_marketplace_out() -> None:
    rows = [
        {**_row("/local/gone.js?v=2", "missing"), "id": "gone"},
        {**_row("/local/needed.js", "missing"), "id": "needed"},
        {**_row("/local/twice.js?v=1", "used"), "id": "old"},
        {**_row("/local/twice.js?v=3", "used"), "id": "new"},
        {**_row("/local/idle.js", "unused"), "id": ""},
        {**_row("/hacsfiles/idle/idle.js", "unused"), "id": "store"},
        {**_row("https://example.com/x.js", "external"), "id": "out"},
    ]
    sources = [{"card": "n", "state": "missing_file", "source": "/local/needed.js"}]
    coverage = {"source": "dashboards", "state": "checked"}
    snapshot = {
        "objects": [{"object_type": "dashboard", "object_id": "d", "card_sources": sources}],
        "meta": {"coverage": [coverage]},
    }

    def dead(editable: bool) -> dict[str, str]:
        marked = card_resources.mark([dict(r) for r in rows], snapshot, editable)
        return {i["object_id"]: i["dead"] for i in card_resources.dead_items(marked, snapshot)}

    found = {"gone": "missing", "old": "double", "/local/idle.js": "unused"}
    assert dead(True) == dead(False) == found
    coverage["state"] = "partial"  # a dashboard that was not read may use it
    assert dead(True) == {"gone": "missing", "old": "double"}


def test_extensions_and_open_cards_leave_an_entry_undecided() -> None:
    def card(*elements: str) -> dict:
        return {"local": True, "exists": True, "elements": list(elements)}

    assert card_status(card("card-mod", "mod-card"), set()) == "unknown"
    assert card_status(card("idle-card"), set()) == "unused"
    dashboard = {
        "object_type": "dashboard",
        "object_id": "d",
        "card_sources": [{"card": "x-card", "state": "unknown"}],
    }
    snapshot = {
        "objects": [dashboard],
        "meta": {"coverage": [{"source": "dashboards", "state": "checked"}]},
    }
    (row,) = card_resources.mark([_row("/local/idle.js", "unused")], snapshot, True)
    assert row["reasons"] == ["resource_unknown"]


async def test_the_second_of_two_equal_entries_comes_back(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data["lovelace"].resources
    info = {"res_type": "module", "url": "/local/twice.js"}
    ids = [(await resources.async_create_item(dict(info)))["id"] for _ in range(2)]
    result = await card_resources.remove(hass, ids[0], info)
    for _ in range(2):  # the second undo finds it back already
        assert await card_resources.undo(hass, result) == "undone"
        assert len(resources.async_items()) == 2


async def test_a_dead_resource_is_removed_and_comes_back(
    hass: HomeAssistant, tmp_path: Path
) -> None:
    hass.config.config_dir = str(tmp_path)
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data["lovelace"].resources
    ids = []
    for url in ("/local/gone.js?v=2", "/local/idle.js"):
        item = await resources.async_create_item({"res_type": "module", "url": url})
        ids.append(item["id"])
    (tmp_path / "www").mkdir()
    (tmp_path / "www" / "idle.js").write_text('customElements.define("idle-card", X)')

    scanner = await make_scanner(hass)
    snapshot = await scanner.async_scan()
    facts = await card_resources.resource_facts(hass, {"resource_dead"}, snapshot)
    scanner.policies.enabled.add("resource_dead")
    result = policies(hass, snapshot, scanner.policies, scanner.ignored, resources=facts)
    (broken,) = [r for r in result["rules"] if r["id"] == "resource_dead"]
    assert {i["object_id"]: i["dead"] for i in broken["items"]} == dict(
        zip(ids, ("missing", "unused"), strict=True)
    )
    plan = build_plan(
        snapshot,
        [{"kind": "remove_resource", "object_id": i} for i in ids],
        datetime.now(UTC),
        resource_data=await card_resources.prepare(hass, snapshot),
    )
    assert [a["verdict"] for a in plan["actions"]] == ["ok", "review"]
    scanner.journal.add(plan)

    await run(scanner, plan)  # the one that needs a look was not acknowledged and stays
    assert [r["url"] for r in resources.async_items()] == ["/local/idle.js"]
    assert plan["verification"]["ok"] is True

    undone = await scanner.cleanup.undo(plan["plan_id"], None)
    assert undone["results"] == [{"object_id": ids[0], "outcome": "undone"}]
    back = resources.async_items()[-1]
    assert (back["url"], back["type"]) == ("/local/gone.js?v=2", "module")


async def test_without_custom_cards_every_dashboard_has_none_instead_of_unknown(
    hass: HomeAssistant,
) -> None:
    scanner = await make_scanner(hass)
    scanner._dashboard_configs = {"d": {"views": []}}
    dashboards = [{"object_type": "dashboard", "object_id": "d"}]
    assert await scanner._card_findings(dashboards) == []
    assert dashboards[0]["card_sources"] == [] and scanner._open_cards == set()


async def test_a_double_goes_first_and_a_gone_entry_does_not_stop_the_others(
    hass: HomeAssistant, tmp_path
) -> None:
    hass.config.config_dir = str(tmp_path)
    (tmp_path / "www").mkdir()
    (tmp_path / "www" / "idle.js").write_text('customElements.define("idle-card", X)')
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data["lovelace"].resources
    ids = []
    for url in ("/local/idle.js?v=1", "/local/idle.js?v=2", "/local/gone.js", "/local/lost.js"):
        ids.append((await resources.async_create_item({"res_type": "module", "url": url}))["id"])
    scanner = await make_scanner(hass)
    snapshot = await scanner.async_scan()
    double, stays, gone, lost = ids
    plan = build_plan(
        snapshot,
        [{"kind": "remove_resource", "object_id": i} for i in (gone, stays, double, lost)],
        datetime.now(UTC),
        resource_data=await card_resources.prepare(hass, snapshot),
    )
    scanner.journal.add(plan)
    await resources.async_delete_item(gone)  # by hand, after the preview

    await run(scanner, plan, [stays])
    results = {a["object_id"]: a["result"] for a in plan["actions"]}
    assert results[gone]["reason"] == "resource_gone"
    assert {results[i]["state"] for i in (double, stays, lost)} == {"done"}
    assert resources.async_items() == [] and plan["status"] == "partial"
