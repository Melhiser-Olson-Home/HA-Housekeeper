"""The count of returns from the recorder history."""

from __future__ import annotations

from datetime import timedelta

import pytest

pytest.importorskip("homeassistant")
pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402
from pytest_homeassistant_custom_component.components.recorder.common import (  # noqa: E402
    async_wait_recording_done,
)

from custom_components.ha_housekeeper.state_returns import read_returns  # noqa: E402


async def test_without_a_recorder_there_is_no_answer(hass: HomeAssistant) -> None:
    assert await read_returns(hass, ["sensor.a"], 0.0, 900) is None


async def test_the_history_counts_a_value_after_a_state_without_one(
    recorder_mock, hass: HomeAssistant, freezer
) -> None:
    now = dt_util.utcnow()
    steps = ["on", "unknown", "5 days", "unknown", "2 days", "unknown"]
    for hours, state in zip(range(60, 0, -10), steps, strict=True):
        freezer.move_to(now - timedelta(hours=hours))
        hass.states.async_set("sensor.alternates", state)
        # one that never had a value, and one with a restart between its values
        hass.states.async_set("sensor.never", "unknown")
        hass.states.async_set("sensor.broken", "unavailable" if hours % 20 else "on")
        # a short "unknown", as a start leaves it, does not count either
        hass.states.async_set("sensor.blip", "unknown")
        freezer.tick(timedelta(minutes=1))
        hass.states.async_set("sensor.blip", "on")
    freezer.move_to(now)
    await async_wait_recording_done(hass)

    found = await read_returns(
        hass,
        ["sensor.alternates", "sensor.never", "sensor.broken", "sensor.blip", "sensor.absent"],
        (now - timedelta(days=3)).timestamp(),
        900,
    )
    assert found is not None
    assert found["sensor.alternates"] == 2
    assert found["sensor.never"] == 0 and found["sensor.broken"] == 0
    assert found["sensor.blip"] == 0
    assert "sensor.absent" not in found
    # Asked for unavailable as well, the stretches of unavailable count.
    found = await read_returns(
        hass, ["sensor.broken"], (now - timedelta(days=3)).timestamp(), 900, unavailable=True
    )
    assert found == {"sensor.broken": 2}
