"""What an update to the levels must not do, and a chain that is as urgent as what hangs in it."""

from datetime import UTC, datetime, timedelta

from homeassistant.core import HomeAssistant

from custom_components.ha_housekeeper.causes import apply_causes
from custom_components.ha_housekeeper.const import IGNORED_STORAGE_KEY, SIGNALS_STORAGE_KEY
from custom_components.ha_housekeeper.ignored import IgnoreStore
from custom_components.ha_housekeeper.signals import SignalStore


async def test_an_update_brings_nothing_back_and_announces_nothing_old(
    hass: HomeAssistant, hass_storage
) -> None:
    now = datetime.now(UTC)
    later = {"kind": "snooze", "at": now.isoformat(), "reason": "", "by": None}
    later |= {
        "until": (now + timedelta(days=90)).isoformat(),
        "impact_at": "info",
        "followers_at": 1,
    }
    hass_storage[IGNORED_STORAGE_KEY] = {"version": 1, "data": {"items": {"k": later}}}
    hass_storage[SIGNALS_STORAGE_KEY] = {"version": 1, "data": {"primed": True, "seen": []}}
    ignored = IgnoreStore(hass)
    await ignored.async_load()
    assert ignored.review({"k": ("medium", 1)}, now) == []
    signals = SignalStore(hass)
    await signals.async_load()
    old = {f"critical:{n}": ("critical_finding", {}) for n in range(30)}
    assert signals.fresh(old) == []
    assert len(signals.fresh({**old, "critical:new": ("critical_finding", {})})) == 1


def test_the_finding_of_a_cause_is_as_urgent_as_what_hangs_on_it() -> None:
    objects = [
        {"object_type": "device", "object_id": "d", "name": "TV", "config_entry_ids": []},
        {"object_type": "entity", "object_id": "media_player.tv", "device_id": "d"},
        {"object_type": "automation", "object_id": "automation.a"},
    ]
    finding = {"classification": "x", "impact": "low", "watching": False}
    head = finding | {"key": "h", "rule_id": "device.down", "object_id": "d", "urgency": "soon"}
    dead = finding | {
        "key": "f",
        "rule_id": "automation.blocked",
        "object_id": "automation.a",
        "urgency": "now",
        "reach": "safety",
        "evidence": [{"entities": ["media_player.tv"], "total": 1}],
    }
    below = finding | {
        "key": "e",
        "classification": "unavailable",
        "rule_id": "entity.state_unavailable",
        "object_id": "media_player.tv",
        "urgency": "soon",
    }
    for _ in range(2):
        apply_causes(objects, [], [head, below, dead])
        assert head["urgency"] == "now"
    apply_causes(objects, [], [head, below])
    assert head["urgency"] == "soon"
