"""Whether a silent device most likely has an empty battery: its last reported level was low.

A device that runs on a battery and goes quiet has, more often than not, run flat. Home Assistant no
longer shows the level then, so the last level each battery sensor reported is kept (see
``ObservationStore.remember_batteries``). An outage of the device or of one of its entities gets
``battery_hint`` (the level and when it was seen) while that level was at or below the threshold of
the batteries page.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, Final

from .hygiene import battery_level

RULES: Final = frozenset(
    {"device.down", "entity.state_unavailable", "entity.state_unknown", "entity.stale"}
)


def battery_sensors(objects: list[dict[str, Any]]) -> dict[str, list[str]]:
    """Per device: its battery sensors in percent."""
    by_device: dict[str, list[str]] = {}
    for item in objects:
        if (
            item["object_type"] == "entity"
            and item.get("device_class") == "battery"
            and item["object_id"].startswith("sensor.")
            and item.get("device_id")
        ):
            by_device.setdefault(item["device_id"], []).append(item["object_id"])
    return by_device


def apply_battery_hints(
    objects: list[dict[str, Any]],
    findings: list[dict[str, Any]],
    last: Callable[[str], tuple[float, str] | None],
    threshold: int,
) -> None:
    """Set ``battery_hint`` on the outages of a device whose battery was low when last seen."""
    entities = {o["object_id"]: o for o in objects if o["object_type"] == "entity"}
    sensors = battery_sensors(objects)
    for finding in findings:
        finding.pop("battery_hint", None)
        if finding["rule_id"] not in RULES:
            continue
        device = (
            finding["object_id"]
            if finding["rule_id"] == "device.down"
            else (entities.get(finding["object_id"]) or {}).get("device_id")
        )
        seen: list[tuple[float, str]] = []
        for entity_id in sensors.get(device or "", []):
            level, _ = battery_level(entities[entity_id])
            if level is not None:
                seen.append((level, ""))
            elif (kept := last(entity_id)) is not None:
                seen.append(kept)
        if seen:
            level, at = min(seen)
            if level <= threshold:
                finding["battery_hint"] = {"level": round(level), "at": at or None}


def battery_levels(objects: list[dict[str, Any]]) -> tuple[dict[str, float], set[str]]:
    """The levels the battery sensors report now, and every battery sensor there is."""
    present = {s for ids in battery_sensors(objects).values() for s in ids}
    entities = {o["object_id"]: o for o in objects if o["object_type"] == "entity"}
    levels: dict[str, float] = {}
    for entity_id in present:
        level, _ = battery_level(entities[entity_id])
        if level is not None:
            levels[entity_id] = level
    return levels, present
