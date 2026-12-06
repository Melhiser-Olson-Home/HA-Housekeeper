"""How often a sensor got a value again after it had none, read from the recorder history.

Some sensors have no value by nature while another one has: "online since" while a device is on the network,
"last online" while it is not. Housekeeper counts that itself from the day it runs (``observations``); the
history gives the answer at once.
"""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from .meter import recorder_ready

CHUNK = 200  # entities per query
NO_VALUE = ("unknown", "unavailable")


def count_returns(hass: HomeAssistant, entity_ids: list[str], start: float) -> dict[str, int]:
    """Blocking: per entity, how often it had a value right after a state without one, since ``start``.

    A state without a value is ``unknown`` or ``unavailable``; rows without a state are skipped. An entity
    the history does not know gets no entry.
    """
    from homeassistant.components.recorder.db_schema import States, StatesMeta
    from homeassistant.components.recorder.util import session_scope
    from sqlalchemy import select

    found: dict[str, int] = {}
    with session_scope(hass=hass, read_only=True) as session:
        for offset in range(0, len(entity_ids), CHUNK):
            part = entity_ids[offset : offset + CHUNK]
            rows = session.execute(
                select(StatesMeta.entity_id, States.state)
                .join(StatesMeta, States.metadata_id == StatesMeta.metadata_id)
                .where(StatesMeta.entity_id.in_(part), States.last_updated_ts >= start)
                .order_by(States.metadata_id, States.last_updated_ts)
            ).all()
            previous: dict[str, str | None] = {}
            for entity_id, state in rows:
                if state is None:
                    continue
                found.setdefault(entity_id, 0)
                if previous.get(entity_id) in NO_VALUE and state not in NO_VALUE:
                    found[entity_id] += 1
                previous[entity_id] = state
    return found


async def read_returns(
    hass: HomeAssistant, entity_ids: list[str], start: float
) -> dict[str, int] | None:
    """The counts of ``count_returns``, or None when the recorder is not running or the read fails."""
    if not entity_ids or not recorder_ready(hass):
        return None
    try:
        from homeassistant.components.recorder import get_instance

        result: dict[str, Any] = await get_instance(hass).async_add_executor_job(
            count_returns, hass, entity_ids, start
        )
    except Exception:  # the history is an extra: a scan never fails because of it
        return None
    return {k: int(v) for k, v in result.items()}
