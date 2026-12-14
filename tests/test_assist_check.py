"""Voice assistants with a part that is gone, and voice commands on entities that are gone."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any

from homeassistant.helpers import entity_registry as er

from custom_components.ha_housekeeper.assist_check import (
    _state,
    assistant_findings,
    intent_entities,
    intent_findings,
)
from custom_components.ha_housekeeper.fix_ways import ways_for


async def test_a_part_is_gone_only_when_nothing_brings_it_back(hass: Any) -> None:
    registry = er.async_get(hass)
    registry.async_get_or_create("tts", "demo", "1", suggested_object_id="waits")
    registry.async_get_or_create(
        "tts", "demo", "2", suggested_object_id="off", disabled_by=er.RegistryEntryDisabler.USER
    )
    hass.config.components.add("cloud")
    engines = [None, "tts.there", "tts.waits", "tts.off", "tts.gone", "cloud", "old_engine"]
    states = [_state(hass, e, lambda x: x if x == "tts.there" else None) for e in engines]
    assert states == ["unset", "ok", "waiting", "disabled", "missing", "waiting", "missing"]


def test_one_finding_for_an_assistant() -> None:
    parts = [
        {"part": "conversation", "engine": "conversation.ai", "state": "missing"},
        {"part": "stt", "engine": None, "state": "unset"},
        {"part": "tts", "engine": "tts.off", "state": "disabled"},
    ]
    item = {"id": "p1", "name": "Kitchen", "preferred": True, "devices": ["Speaker"]}
    fine = {**item, "id": "p2", "parts": parts[1:2]}
    objects, (finding,) = assistant_findings(
        [{**item, "parts": parts}, fine], lambda _: {"platform": "ai"}
    )
    assert [o["object_id"] for o in objects] == ["p1"]
    assert finding["affected_object"] == "conversation.ai"
    assert finding["evidence"][0]["platform"] == "ai"
    ways = ways_for({**finding, "topic": "broken_references"}, {})
    assert [way["way"] for way in ways] == ["choose_engine", "return_engine"]


async def test_a_voice_command_names_entities_that_are_gone(hass: Any) -> None:
    action = SimpleNamespace(referenced_entities={"light.old", "light.new", "all"})
    hass.data["intent_script"] = {"Morning": {"action": action}, "Say": {"speech": {}}}
    objects, (finding,) = intent_findings(intent_entities(hass), {"light.new"}, lambda _: {})
    assert [o["object_id"] for o in objects] == ["Morning"]
    assert (finding["rule_id"], finding["affected_object"]) == (
        "intent.missing_target",
        "light.old",
    )
