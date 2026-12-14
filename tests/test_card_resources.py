"""Dashboard resources that load nothing any more, and the plan that takes them out."""

from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from test_cleanup_exec import make_scanner, run

from custom_components.ha_housekeeper import card_resources
from custom_components.ha_housekeeper.cleanup import build_plan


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
