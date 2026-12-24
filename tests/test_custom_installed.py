"""The custom integrations in the folder, and which of them Home Assistant loaded."""

from __future__ import annotations

from types import SimpleNamespace

import pytest

pytest.importorskip("homeassistant")

from custom_components.ha_housekeeper import custom_installed as module  # noqa: E402


async def test_a_platform_counts_as_loaded_and_a_failure_is_none(monkeypatch) -> None:
    def integration(name):
        return SimpleNamespace(name=name, version="1.0", documentation=None)

    async def found(hass):
        return {"idle": integration("Idle"), "entry": integration("E"), "yaml": integration("Y")}

    monkeypatch.setattr(module, "async_get_custom_components", found)
    hass = SimpleNamespace(config=SimpleNamespace(components={"entry", "yaml.sensor", "light"}))
    rows = await module.custom_installed(hass, {"idle": {"id": "7"}})
    assert {r["domain"]: r["loaded"] for r in rows} == {"entry": True, "idle": False, "yaml": True}
    assert next(r for r in rows if r["domain"] == "idle")["hacs"] == {"id": "7"}
    assert await module.custom_installed(SimpleNamespace()) is None
