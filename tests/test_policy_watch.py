"""The rules over time: what was there is never new, and what cannot be read is not gone."""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.helpers import entity_registry as er  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402

from custom_components.ha_housekeeper.inventory import InventoryScanner  # noqa: E402
from custom_components.ha_housekeeper.policies import PolicyStore  # noqa: E402
from custom_components.ha_housekeeper.policy_watch import PolicyWatch, async_announce  # noqa: E402

RULE = "automation_triggers"
START = datetime(2026, 12, 1, 12, tzinfo=dt_util.UTC)


class Watched:
    """One rule that is looked at once a day."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.watch, self.store, self.day, self.version = (
            PolicyWatch(hass),
            PolicyStore(hass),
            0,
            "1",
        )

    def rule(self, ids: str, hidden: str = "", **more) -> dict:
        items = [{"object_id": i, "name": i.upper(), "ignored": i in hidden} for i in ids]
        shown = sum(not item["ignored"] for item in items)
        return {"id": RULE, "enabled": True, "count": shown, "items": items, **more}

    def look(self, ids: str = "", complete: bool = True, **more) -> str:
        self.day += 1
        now = START + timedelta(days=self.day)
        fresh = self.watch.observe(
            [self.rule(ids, **more)], self.store, 20, self.version, now, complete
        )
        return "".join(item["object_id"] for item in fresh)

    def shown(self, ids: str, **more) -> dict:
        rule = self.rule(ids, **more)
        self.watch.annotate([rule], START + timedelta(days=self.day))
        return rule


async def test_only_what_comes_later_is_new(hass: HomeAssistant) -> None:
    w = Watched(hass)
    assert w.look("ab") == ""  # was there
    assert w.look("abc") == "c" and w.look("abc") == ""
    assert w.look("ab") == "" and w.look("abc") == ""  # back within a week
    rule = w.shown("abc")
    assert (rule["new"], rule["fixed"], rule["last"]) == (1, 0, 3)
    assert [n for _, n in rule["days"]] == [2, 3, 3, 2, 3]
    assert [i["object_id"] for i in rule["items"] if i.get("since")] == ["c"]
    w.look("bc")
    assert w.shown("bc")["fixed"] == 1


async def test_settings_updates_and_pauses_bring_no_news(hass: HomeAssistant) -> None:
    w = Watched(hass)
    w.look("a")
    w.store.limits[RULE] += 1
    assert w.look("ab") == "" and len(w.shown("ab")["days"]) == 1  # another limit, another line
    w.version = "2"
    assert w.look("abc") == ""
    assert w.look("abc", enabled=False) == "" and w.look("abcd") == ""
    assert w.look("abcde") == "e"


async def test_unknown_is_not_gone_and_left_out_is_not_new(hass: HomeAssistant) -> None:
    w = Watched(hass)
    w.look("ab")
    assert w.look("", unread=True) == "" and w.look("", pending=True) == ""
    assert w.look("ab") == "" and w.shown("ab")["fixed"] == 0
    assert w.look("abc", hidden="c") == ""
    assert w.look("abc") == ""  # taken back: known already
    w.watch.renamed("c", "x")
    assert w.look("abx") == ""


async def test_a_scan_with_a_gap_takes_nothing_away(hass: HomeAssistant) -> None:
    w = Watched(hass)
    w.look("a", complete=False)
    assert w.look("ab") == ""  # the first look was not the whole picture
    assert w.look("bc", complete=False) == "c"
    assert [n for _, n in w.shown("bc")["days"]] == [1, 2]
    assert w.look("abc") == "" and w.shown("abc")["fixed"] == 0


async def test_a_scan_announces_new_violations(hass: HomeAssistant) -> None:
    registry = er.async_get(hass)
    registry.async_get_or_create(
        "sensor", "test", "1", suggested_object_id="one", original_device_class="battery"
    )
    scanner = InventoryScanner(hass)
    await scanner.async_initialize()
    scanner.policies.set_enabled("battery_device", True)
    scanner.policy_watch.set_notify(True)
    await scanner.async_scan()
    notes = hass.data.get("persistent_notification", {})
    assert "ha_housekeeper_violations" not in notes
    registry.async_get_or_create(
        "sensor", "test", "2", suggested_object_id="two", original_device_class="battery"
    )
    await scanner.async_scan()
    message = hass.data["persistent_notification"]["ha_housekeeper_violations"]["message"]
    assert "sensor.two" in message and "sensor.one" not in message


async def test_a_rule_that_only_estimates_announces_nothing(hass: HomeAssistant) -> None:
    async_announce(hass, [{"rule": "turn_on_only", "name": "Lamp"}])
    assert "ha_housekeeper_violations" not in hass.data.get("persistent_notification", {})
