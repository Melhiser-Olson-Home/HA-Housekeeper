"""An entity that is gone but whose device goes on under another integration: found by the device's address.

Names say little when a device moves to another integration (``sensor.eltako_gw1_01_82_0a_11_co2``
became ``sensor.eno_gw1_bedroom_carbon_dioxide``), its radio or network address stays. A wrong hint
is worse than none, so an address has to belong to exactly one device and lead to exactly one entity
that measures or switches the same.
"""

from __future__ import annotations

import re
from collections import defaultdict
from collections.abc import Iterable, Mapping
from typing import Any

# Four to eight bytes with one kind of separator (EnOcean, MAC, Zigbee), or 12 to 16 hex digits in a row.
ADDRESS = re.compile(
    r"(?<![0-9a-z])(?:[0-9a-f]{2}([-:_])(?:[0-9a-f]{2}\1){2,6}[0-9a-f]{2}"
    r"|(?:0x)?(?:[0-9a-f]{16}|[0-9a-f]{12}))(?![0-9a-z])"
)
WORDS = re.compile(r"[a-z0-9]+")
# Domains where the one entity of the device is meant even if the old ID says nothing behind the address.
SINGLE_DOMAINS = frozenset({"climate", "cover", "fan", "light", "lock", "switch", "valve"})
SAME_KIND = {"co2": "carbon_dioxide", "temp": "temperature", "hum": "humidity"}


def _split(text: str) -> tuple[set[str], frozenset[str]]:
    """The addresses in an ID, and the words behind the last one (what the entity is about)."""
    text = text.lower()
    found = list(ADDRESS.finditer(text))
    if not found:
        return set(), frozenset()
    addresses = {re.sub(r"[-:_]", "", m.group()).removeprefix("0x") for m in found}
    return addresses, _words(text[found[-1].end() :])


def _words(text: str) -> frozenset[str]:
    """Words of a name; abbreviations count as the full term."""
    return frozenset(
        part
        for word in WORDS.findall(text.lower())
        for part in SAME_KIND.get(word, word).split("_")
    )


class MovedEntities:
    """The registered entities by the address in their unique ID."""

    def __init__(self, entries: Iterable[Any], existing: set[str]) -> None:
        self._by_address: dict[str, list[tuple[Any, frozenset[str]]]] = defaultdict(list)
        devices: dict[str, set[str]] = defaultdict(set)
        for entry in entries:
            if not entry.device_id:
                continue
            addresses, words = _split(str(entry.unique_id))
            for address in addresses:
                devices[address].add(entry.device_id)
                if entry.disabled_by is None and entry.entity_id in existing:
                    self._by_address[address].append((entry, words))
        # The address of a gateway is in the IDs of all its devices and says nothing about one.
        self._shared = {address for address, ids in devices.items() if len(ids) > 1}

    def successor(self, missing: str, unique_id: str | None = None) -> str | None:
        """The one entity that does now what ``missing`` did, or None."""
        domain, _, name = missing.partition(".")
        found = set()
        for text in (name, unique_id or ""):
            addresses, words = _split(str(text))
            for address in addresses - self._shared:
                if hit := self._match(domain, address, words):
                    found.add(hit)
        return found.pop() if len(found) == 1 else None

    def _match(self, domain: str, address: str, words: frozenset[str]) -> str | None:
        same = [
            (entry, own)
            for entry, own in self._by_address.get(address, [])
            if entry.entity_id.startswith(f"{domain}.")
        ]
        if not words:
            same = [(e, own) for e, own in same if e.entity_category is None]
            return same[0][0].entity_id if domain in SINGLE_DOMAINS and len(same) == 1 else None
        exact = [entry for entry, own in same if own == words]
        close = exact or [
            entry
            for entry, own in same
            if words
            <= own
            | _words(
                f"{entry.device_class or entry.original_device_class or ''}"
                f" {entry.translation_key or ''}".replace("_", " ")
            )
        ]
        return close[0].entity_id if len(close) == 1 else None


def mark_moved(
    findings: Iterable[dict[str, Any]], moved: MovedEntities, deleted: Mapping[str, Any]
) -> None:
    """Name the successor in every finding about an entity that is gone; it is the only suggestion then."""
    for finding in findings:
        if not finding["rule_id"].endswith((".missing_entity", ".missing_tracker")):
            continue
        evidence = finding["evidence"][0]
        if evidence.get("gone") == "renamed":
            continue
        missing = finding["affected_object"]
        new_id = moved.successor(missing, getattr(deleted.get(missing), "unique_id", None))
        if new_id:
            evidence["moved_to"] = new_id
            finding["suggestions"] = [new_id]
