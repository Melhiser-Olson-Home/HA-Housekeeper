"""Persons with their account, phones and trackers; the accounts and their tokens."""

from __future__ import annotations

import json
from datetime import timedelta

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.helpers import device_registry as dr  # noqa: E402
from homeassistant.helpers import entity_registry as er  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402
from pytest_homeassistant_custom_component.common import MockConfigEntry  # noqa: E402

from custom_components.ha_housekeeper.inventory import InventoryScanner  # noqa: E402
from custom_components.ha_housekeeper.persons import (  # noqa: E402
    persons_report,
    phone_matches,
    viewer_groups,
)


async def test_accounts_name_role_and_two_factor_but_never_a_token(hass: HomeAssistant) -> None:
    admin = await hass.auth.async_create_user("Admin", group_ids=["system-admin"])
    await hass.auth.async_create_system_user("Supervisor")
    token = await hass.auth.async_create_refresh_token(
        admin,
        client_name="Node-RED",
        token_type="long_lived_access_token",
        access_token_expiration=timedelta(days=3650),
    )

    result = await persons_report(hass, None)

    rows = {row["name"]: row for row in result["accounts"]}
    assert "Supervisor" not in rows, "accounts the system made are left out"
    row = rows["Admin"]
    assert (row["admin"], row["mfa"], row["token_count"], row["logins"]) == (True, False, 1, False)
    assert row["inactive"] is False, "only tokens: a service account, as the account rule says"
    assert [(t["name"], t["account"], t["days"], t["old"]) for t in result["tokens"]] == [
        ("Node-RED", "Admin", 0, False)
    ]
    assert token.token not in json.dumps(result) and token.jwt_key not in json.dumps(result)


async def test_accounts_and_tokens_are_judged_by_the_limits_of_their_rules(
    hass: HomeAssistant,
) -> None:
    user = await hass.auth.async_create_user("Ben")
    for name, kind in (("Script", "long_lived_access_token"), (None, "normal")):
        token = await hass.auth.async_create_refresh_token(
            user,
            client_id=None if name else "https://example.org",
            client_name=name,
            token_type=kind,
            access_token_expiration=timedelta(days=3650),
        )
        token.created_at = dt_util.utcnow() - timedelta(days=40)
    scanner = InventoryScanner(hass)
    result = await scanner.persons_report()
    assert (result["accounts"][0]["inactive"], result["tokens"][0]["old"]) == (False, False)
    scanner.policies.limits.update(user_inactive=30, user_old_tokens=35)
    result = await scanner.persons_report()
    assert (result["accounts"][0]["inactive"], result["tokens"][0]["old"]) == (True, True)
    assert result["token_days"] == 35


async def test_the_chain_of_a_person_and_what_stands_out(hass: HomeAssistant) -> None:
    await hass.auth.async_create_user("Owner")  # the first account cannot be switched off
    user = await hass.auth.async_create_user("Ben")
    objects, devices, trackers = [], dr.async_get(hass), []
    for name, days in (("Old phone", 48), ("New phone", 0)):
        entry = MockConfigEntry(
            domain="mobile_app", title=name, data={"user_id": user.id, "device_name": name}
        )
        entry.add_to_hass(hass)
        device = devices.async_get_or_create(
            config_entry_id=entry.entry_id, identifiers={("mobile_app", name)}, name=name
        )
        tracker = er.async_get(hass).async_get_or_create(
            "device_tracker", "mobile_app", name, config_entry=entry, device_id=device.id
        )
        trackers.append(tracker.entity_id)
        objects += [
            {
                "object_type": "device",
                "object_id": device.id,
                "identifiers": [f"mobile_app:{name}"],
            },
            {
                "object_type": "entity",
                "object_id": f"sensor.{entry.entry_id}",
                "device_id": device.id,
                "status": "active",
                "stale_last_activity": (dt_util.utcnow() - timedelta(days=days)).isoformat(),
            },
        ]
    place = {"latitude": 47.123, "longitude": 8.456, "source": trackers[1]}
    attributes = {"device_trackers": trackers, "user_id": user.id, "editable": True, **place}
    hass.states.async_set("person.ben", "SecretZone", attributes)
    hass.states.async_set(
        "person.tim", "home", {"device_trackers": [trackers[0]], "user_id": "gone"}
    )
    snapshot = {
        "objects": objects,
        "edges": [
            {"source": "automation:a", "target": "entity:person.ben", "relation": "TRIGGERS_ON"},
            {
                "source": "automation:b",
                "target": f"device:{objects[0]['object_id']}",
                "relation": "TARGETS",
            },
        ],
        "action_calls": {"notify.mobile_app_old_phone": ["automation:automation.a"]},
        "findings": [],
    }
    viewers = [("home", "Kids", {"gone"}), ("home", "All", {"gone", user.id})]

    result = await persons_report(hass, snapshot, viewers)

    ben, tim = result["persons"]
    phones = {phone["entry_id"]: phone for phone in result["phones"]}
    assert [
        (p["name"], p["state"], p["days"], p["notify_used"])
        for p in (phones[key] for key in ben["phones"])
    ] == [("Old phone", "quiet", 48, 1), ("New phone", "ok", None, 0)]
    assert [phones[key]["device_users"] for key in ben["phones"]] == [["automation:b"], []]
    assert ben["flags"] == ["old_phone"] and ben["used"] == {"automation": 1}
    assert tim["flags"] == ["account_gone", "silent"], "its only phone is silent"
    assert result["hidden_views"] == [{"dashboard": "home", "view": "Kids"}]
    text = json.dumps(result)
    assert not any(word in text for word in ("SecretZone", "47.123", "8.456")), "never a place"

    await hass.auth.async_deactivate_user(user)
    ben = (await persons_report(hass, snapshot))["persons"][0]
    assert ben["flags"] == ["account_off", "old_phone"]


def test_who_a_dashboard_view_is_limited_to() -> None:
    card = {"visibility": [{"condition": "user", "users": ["u2"]}]}
    config = {
        "views": [{"title": "A", "visible": [{"user": "u1"}], "cards": [card]}, {"path": "b"}]
    }
    assert viewer_groups(config) == [("A", {"u1"}), ("A", {"u2"})]

    def seen(kind: str, *parts: dict) -> list[set[str]]:
        card = {"visibility": [{"condition": kind, "conditions": list(parts)}]}
        return [users for _, users in viewer_groups({"views": [{"cards": [card]}]})]

    one, two = ({"condition": "user", "users": [u]} for u in ("u1", "u2"))
    light = {"condition": "state", "entity": "light.a", "state": "on"}
    assert seen("not", one) == [] and seen("or", one, light) == [], "others see these as well"
    assert seen("or", one, two) == [{"u1", "u2"}] and seen("and", one, light) == [{"u1"}]


async def test_the_same_sensor_of_two_phones_is_matched_by_the_name_of_the_app(
    hass: HomeAssistant,
) -> None:
    ids, registry = [], er.async_get(hass)
    for name, sensors in (("old", ("battery_level", "steps")), ("new", ("battery_level", "wifi"))):
        entry = MockConfigEntry(
            domain="mobile_app", data={"webhook_id": f"hook_{name}", "device_id": f"id_{name}"}
        )
        entry.add_to_hass(hass)
        device = dr.async_get(hass).async_get_or_create(
            config_entry_id=entry.entry_id, identifiers={("mobile_app", name)}
        )
        ids.append(device.id)
        for domain, unique in [("device_tracker", f"id_{name}")] + [
            ("sensor", f"hook_{name}_{sensor}") for sensor in sensors
        ]:
            registry.async_get_or_create(
                domain,
                "mobile_app",
                unique,
                suggested_object_id=f"{name}_{unique.removeprefix(f'hook_{name}_')}",
                config_entry=entry,
                device_id=device.id,
            )
    assert phone_matches(hass, *ids) == {
        "device_tracker.old_id_old": "device_tracker.new_id_new",
        "sensor.old_battery_level": "sensor.new_battery_level",
    }
    assert phone_matches(hass, ids[0], "unknown") == {}
