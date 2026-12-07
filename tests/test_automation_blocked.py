"""An automation is blocked when every trigger watches only dead entities."""

from __future__ import annotations

from datetime import UTC, datetime

import pytest

pytest.importorskip("homeassistant")

from custom_components.ha_housekeeper.automation_blocked import (  # noqa: E402
    blocked_automation_findings,
    stuck_by_outage,
)
from custom_components.ha_housekeeper.urgency import apply_urgency  # noqa: E402


def _automation(object_id, triggers, status="active"):
    refs = [
        {
            "kind": "entity",
            "object_id": e,
            "relation": "TRIGGERS_ON",
            "location": f"triggers/{i}/entity_id",
        }
        for i, ids in enumerate(triggers)
        for e in ids
    ]
    return {
        "object_type": "automation",
        "object_id": object_id,
        "status": status,
        "trigger_count": len(triggers),
        "references": refs,
    }


def _dead(entity_id, ignored=False):
    return {
        "rule_id": "entity.state_unavailable",
        "object_id": entity_id,
        "classification": "unavailable",
        "ignored": ignored,
    }


def test_only_automations_without_a_working_trigger_are_blocked() -> None:
    automations = [
        _automation("automation.dead", [["sensor.a"], ["sensor.b", "sensor.a"]]),
        _automation("automation.half", [["sensor.a"], ["sensor.ok"]]),
        _automation("automation.timer", [["sensor.a"], []]),  # a trigger without an entity
        _automation("automation.off", [["sensor.a"]], status="disabled"),
        _automation("automation.known", [["sensor.c"]]),
    ]
    findings = [_dead("sensor.a"), _dead("sensor.b"), _dead("sensor.c", ignored=True)]
    found = blocked_automation_findings(automations, findings)
    assert [f["object_id"] for f in found] == ["automation.dead"]
    assert found[0]["evidence"][0]["entities"] == ["sensor.a", "sensor.b"]
    # noted or not, the outage is why nothing triggers: not "unused"
    assert stuck_by_outage(automations, findings) == {"automation.dead", "automation.known"}
    # and while an outage below is still watched, the automation waits with it
    watched = {**findings[0], "first_detected_at": datetime.now(UTC).isoformat()}
    apply_urgency([], [watched, found[0]], datetime.now(UTC), (1, 4, 24, 168))
    assert found[0]["watching"] and found[0]["watch_until"] == watched["watch_until"]


def test_actions_on_dead_entities_and_conditions_that_cannot_hold() -> None:
    from custom_components.ha_housekeeper.automation_blocked import dead_effect_findings

    def act(i, entity_id):
        return {
            "kind": "entity",
            "object_id": entity_id,
            "relation": "TARGETS",
            "location": f"actions/{i}/target/entity_id",
        }

    def item(object_id, actions, conditions=(), kind="automation"):
        return {
            "object_type": kind,
            "object_id": object_id,
            "status": "active",
            "action_count": len(actions),
            "references": [act(i, e) for i, e in enumerate(actions) if e],
            "conditions": list(conditions),
        }

    findings = [_dead("light.a"), _dead("sensor.a")]
    found = dead_effect_findings(
        [
            item("automation.silent", ["light.a", "light.a"]),
            item("automation.notifies", ["light.a", None]),  # one action without an entity
            item("script.silent", ["light.a"], kind="script"),
            item(
                "automation.never",
                ["light.ok"],
                [{"condition": "state", "entity_id": "sensor.a", "state": "on"}],
            ),
            item(
                "automation.asks_dead",
                ["light.ok"],
                [{"condition": "state", "entity_id": "sensor.a", "state": "unavailable"}],
            ),
        ],
        findings,
    )
    assert sorted((f["rule_id"], f["object_id"]) for f in found) == [
        ("automation.dead_actions", "automation.silent"),
        ("automation.dead_condition", "automation.never"),
        ("script.dead_actions", "script.silent"),
    ]
