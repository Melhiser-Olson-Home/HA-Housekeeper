"""Archived repositories count only while something uses them; older decisions keep counting."""

from __future__ import annotations

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from custom_components.ha_housekeeper.archived import (  # noqa: E402
    archived_items,
    key_of,
    mark,
)
from custom_components.ha_housekeeper.policies import evaluate  # noqa: E402


def obj(kind: str, object_id: str, **fields) -> dict:
    return {"object_type": kind, "object_id": object_id, "name": object_id, **fields}


def repo(ident: str, category: str, domain: str | None = None, archived: bool = True) -> dict:
    return {
        "id": ident,
        "name": ident,
        "full_name": f"me/{ident}",
        "category": category,
        "domain": domain,
        "archived": archived,
    }


SNAPSHOT = {
    "objects": [
        obj("config_entry", "e1", domain="heat"),
        obj("config_entry", "e2", domain="heat"),
        obj("entity", "sensor.heat", config_entry_id="e1", platform="heat"),
        obj("entity", "sensor.group", config_entry_id="e2", platform="heat"),
        obj("entity", "sensor.yaml", platform="yaml_only"),
        obj("automation", "automation.a"),
        obj("script", "script.s"),
        obj("dashboard", "d", card_sources=[{"card": "x", "source": "/hacsfiles/Chart/x.js?v=1"}]),
    ],
    "edges": [
        {"source": s, "target": t, "relation": r}
        for s, t, r in (
            ("automation:automation.a", "entity:sensor.heat", "TRIGGERS_ON"),
            ("automation:automation.a", "entity:sensor.heat", "REFERENCES"),
            ("entity:sensor.group", "entity:sensor.heat", "INCLUDES"),
            ("script:script.s", "entity:sensor.yaml", "TARGETS"),
        )
    ],
    "action_calls": {"heat.boost": ["script:script.s"]},
}
REPOS = [
    repo("heat", "integration", "heat"),
    repo("yaml", "integration", "yaml_only"),
    repo("lonely", "integration", "lonely"),
    repo("Chart", "plugin"),
    repo("clock", "plugin"),
    repo("look", "theme"),
    repo("fine", "integration", "fine", archived=False),
]


def test_only_archived_repositories_something_uses_break_the_rule() -> None:
    items = archived_items(SNAPSHOT, REPOS)
    assert {i["object_id"]: i["used_by"] for i in items} == {
        "heat": ["automation:automation.a", "script:script.s"],
        "yaml_only": ["script:script.s"],
        "lonely": [],
        "Chart": ["dashboard:d"],
        "clock": [],
        "look": None,
    }

    def rule(ignored: set[str]) -> dict:
        result = evaluate(SNAPSHOT, {"hacs_archived"}, ignored, set(), extra={"archived": items})
        return next(r for r in result["rules"] if r["id"] == "hacs_archived")

    assert {i["object_id"] for i in rule(set())["items"]} == {"heat", "yaml_only", "Chart"}
    # The rule named an integration by its first entry before: that decision still hides it.
    assert (rule({key_of("e1")})["count"], rule({key_of("Chart")})["ignored"]) == (2, 1)
    extra = {"archived": items, "due": {key_of("e1")}}
    ran_out = evaluate(SNAPSHOT, {"hacs_archived"}, set(), set(), extra=extra)["rules"]
    shown = {i["object_id"]: i["resurfaced"] for r in ran_out for i in r["items"]}
    assert shown == {"heat": True, "yaml_only": False, "Chart": False}


def test_the_list_of_repositories_learns_the_usage_and_the_decision() -> None:
    class Ignored:
        def is_ignored(self, key: str) -> bool:
            return key == key_of("e1")

        def info(self, key: str) -> dict | None:
            return {"kind": "ignore"} if self.is_ignored(key) else None

    rows = [dict(r) for r in REPOS]
    mark(rows, SNAPSHOT, Ignored())
    by_id = {r["id"]: r for r in rows}
    assert by_id["heat"]["known"] and by_id["heat"]["known_key"] == key_of("e1")
    assert by_id["Chart"]["known"] is None and by_id["Chart"]["used_by"] == ["dashboard:d"]
    assert "used_by" not in by_id["fine"]
