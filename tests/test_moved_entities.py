"""A device that moved to another integration is found again by its address."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any

from custom_components.ha_housekeeper.moved_entities import MovedEntities, mark_moved


def _entry(entity_id: str, unique_id: str, device: str, **more: Any) -> SimpleNamespace:
    facts = {
        "disabled_by": None,
        "entity_category": None,
        "device_class": None,
        "original_device_class": None,
        "platform": "enocean_eltako",
    }
    return SimpleNamespace(
        entity_id=entity_id, unique_id=unique_id, device_id=device, **{**facts, **more}
    )


GATEWAY = "FF-AA-00-80"
ENTRIES = [
    _entry("sensor.bed_kohlendioxid", f"{GATEWAY}_01-82-0A-11_1_co2", "bed"),
    _entry("sensor.bed_temperatur", f"{GATEWAY}_01-82-0A-11_1_temperature", "bed"),
    _entry("sensor.bed_rssi", f"{GATEWAY}_01-82-0A-11_1_rssi", "bed", disabled_by="integration"),
    _entry("light.hall", f"{GATEWAY}_01-82-0A-12_1_light", "hall"),
    _entry("switch.plug", "0x00158d0001020304_switch_zigbee2mqtt", "plug"),
    _entry("sensor.plug_a", "0x00158d0001020304_power_a", "plug"),
    _entry("sensor.plug_b", "0x00158d0001020304_power_b", "plug"),
]


def test_successor_is_found_by_address_only_when_it_is_sure() -> None:
    moved = MovedEntities(ENTRIES, {e.entity_id for e in ENTRIES})
    assert moved.successor("sensor.eltako_gw1_01_82_0a_11_co2") == "sensor.bed_kohlendioxid"
    # Renamed before it was deleted: the registry still knows the address.
    assert moved.successor("sensor.bed", "gw1_01-82-0A-11_temperature") == "sensor.bed_temperatur"
    assert moved.successor("light.eltako_gw1_01_82_0a_12") == "light.hall"
    assert moved.successor("switch.0x00158d0001020304") == "switch.plug"
    # The old integration named the kind in front of the address, or still has the device itself.
    uid = "gw1_01-82-0A-11_co2"
    assert moved.successor("sensor.bed", uid, "eltako") == "sensor.bed_kohlendioxid"
    assert moved.successor("sensor.bed", uid, "enocean_eltako") is None
    assert moved.successor("light.night_01_82_0a_12") is None
    for missing, unique_id in (
        ("sensor.eltako_gw1_01_82_0a_11_humidity", None),  # the device has none
        ("sensor.eltako_gw1_01_82_0a_11_rssi", None),  # switched off
        ("sensor.eltako_gw1_01_82_0a_11", None),  # which of them is open
        ("sensor.0x00158d0001020304_power", None),  # two would fit
        ("binary_sensor.eltako_gw1_01_82_0a_11_co2", None),  # another domain
        ("sensor.old_co2", f"{GATEWAY}_co2"),  # only the address of the gateway
        ("sensor.old_co2", f"{GATEWAY}_01-82-0A-99_co2"),  # another device of the gateway
    ):
        assert moved.successor(missing, unique_id) is None


def test_a_similar_entity_of_the_device_is_no_successor() -> None:
    entries = [
        _entry(
            "sensor.node_device_temperature", "AA:BB:CC:DD:EE:FF-sensor-device_temperature", "n"
        ),
        _entry(
            "sensor.plug_returned",
            "A1B2C3D4E5F6-switch:0-ret_energy",
            "p",
            original_device_class="energy",
        ),
        # Its ID says nothing about the kind, the device class does.
        _entry("sensor.zha", "00:15:8d:00:01:02:03:04-1-1026", "z", device_class="temperature"),
    ]
    moved = MovedEntities(entries, {e.entity_id for e in entries})
    assert moved.successor("sensor.x", "AA:BB:CC:DD:EE:FF-sensor-temperature", "esphome") is None
    assert moved.successor("sensor.plug_a1b2c3d4e5f6_energy") is None
    assert moved.successor("sensor.0x00158d0001020304_temperature") == "sensor.zha"
    # One device on the gateway: the address in front is still not its own.
    single = MovedEntities(ENTRIES[:1], {ENTRIES[0].entity_id})
    assert single.successor("sensor.kitchen", f"{GATEWAY}_01-82-0A-99_co2", "eltako") is None


def test_mark_moved_names_the_successor_and_leaves_a_renamed_entity_alone() -> None:
    missing = "sensor.eltako_gw1_01_82_0a_11_co2"
    gone, renamed = (
        {
            "rule_id": "config_entry.missing_entity",
            "affected_object": missing,
            "suggestions": ["sensor.x"],
            "evidence": [{"gone": how}],
        }
        for how in ("deleted", "renamed")
    )
    mark_moved([gone, renamed], MovedEntities(ENTRIES, {e.entity_id for e in ENTRIES}), {})
    assert gone["suggestions"] == ["sensor.bed_kohlendioxid"]
    assert gone["evidence"][0]["moved_to"] == "sensor.bed_kohlendioxid"
    assert renamed["suggestions"] == ["sensor.x"]
    member = {"rule_id": "entity.missing_member", "affected_object": missing, "evidence": [{}]}
    mark_moved([member], MovedEntities(ENTRIES, {e.entity_id for e in ENTRIES}), {})
    assert member["evidence"][0]["moved_to"] == "sensor.bed_kohlendioxid"
