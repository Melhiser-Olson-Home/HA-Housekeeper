"""Custom cards of a dashboard that no file brings."""

from __future__ import annotations

from pathlib import Path

from custom_components.ha_housekeeper.card_sources import (
    CardSources,
    custom_cards,
    holds,
    missing_card_findings,
)
from custom_components.ha_housekeeper.fix_ways import ways_for


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def test_a_name_counts_only_as_a_text_of_its_own() -> None:
    assert holds('customElements.define("some-card",X)', "some-card")
    assert holds('define("ll-strategy-view-plan",X)', "plan")
    assert holds('const p="some";a=`${p}-light-card`', "some-light-card")
    assert not holds('{type:"custom:some-card"}', "some-card")
    assert not holds('define("some-card-editor",X)', "some-card")


def test_sources_of_cards(tmp_path: Path) -> None:
    www = tmp_path / "www"
    _write(www / "community/good-card/good-card.js", 'import("./part.js")')
    _write(www / "community/good-card/part.js", 'const n="good-card"')
    _write(www / "loose-card.js", 'customElements.define("loose-card",X)')
    _write(
        tmp_path / "custom_components/fan/www/fan.js", 'customElements.define("fan-control-card",X)'
    )
    names = {"good-card", "loose-card", "fan-control-card", "lost-card", "fan-controls-card"}
    resources = ["/hacsfiles/good-card/good-card.js?hacstag=1", "/hacsfiles/lost-card/lost-card.js"]
    sources = CardSources()
    config = str(tmp_path)
    found = sources.find(config, resources, ["/fan_static/fan.js?v=2"], names)
    assert {name: value["state"] for name, value in found.items()} == {
        "good-card": "resource",
        "loose-card": "unregistered",
        "fan-control-card": "integration",
        "lost-card": "missing_file",
        "fan-controls-card": "none",
    }
    assert found["fan-control-card"]["source"] == "fan"
    assert found["loose-card"]["source"] == "/local/loose-card.js"
    assert found["fan-controls-card"]["similar"] == "fan-control-card"

    # A script nobody here can read may bring any of the others; a card whose own file is gone stays a finding.
    found = sources.find(config, [*resources, "https://example.com/x.js"], [], names)
    assert found["loose-card"] == found["fan-controls-card"] == {"state": "unknown"}
    assert found["lost-card"]["state"] == "missing_file"


def test_cards_a_script_loads_from_other_files(tmp_path: Path) -> None:
    www = tmp_path / "www"
    _write(www / "bundle.js", 'import"./parts/clock.js";import x from "lit";define("idle-x",X)')
    _write(www / "parts/clock.js", 'import("/local/deep.js?v=1");const n="my-clock"')
    _write(www / "deep.js", 'import "../bundle.js";const n="deep-card"')
    names = {"my-clock", "deep-card", "lost-card"}
    found = CardSources().find(str(tmp_path), ["/local/bundle.js"], [], names)
    resource = {"state": "resource", "source": "/local/bundle.js"}
    assert found["my-clock"] == found["deep-card"] == resource
    assert found["lost-card"]["state"] == "none"
    # Which file a script picks at run time cannot be known here.
    _write(www / "bundle.js", "import(`./parts/${name}.js`)")
    found = CardSources().find(str(tmp_path), ["/local/bundle.js"], [], names)
    assert found["lost-card"] == {"state": "unknown"}


def test_a_placeholder_of_a_template_is_no_card() -> None:
    cards = [
        {"type": "custom:[[kind]]"},
        {"type": "custom:${x}-card"},
        {"type": "custom:Real-Card"},
    ]
    assert set(custom_cards({"views": [{"cards": cards}]})) == {"Real-Card"}


def test_one_finding_for_a_card_and_dashboard() -> None:
    card = {"type": "custom:lost-card"}
    config = {
        "views": [
            {
                "title": "Home",
                "sections": [{"cards": [card, {"type": "vertical-stack", "cards": [card]}]}],
            }
        ]
    }
    (finding,) = missing_card_findings({"home": config}, {"lost-card": {"state": "none"}}, True)
    evidence = finding["evidence"][0]
    assert evidence["count"] == 2
    assert evidence["places"][0] == {"view": "Home", "view_index": 0, "section": 1}
    assert evidence["places"][1]["inside"] == "vertical-stack"
    ways = ways_for({**finding, "topic": "broken_references"}, {})
    assert [(way["way"], way["recommended"]) for way in ways] == [
        ("install_card", True),
        ("open_editor", False),
    ]
    assert missing_card_findings({"home": config}, {"lost-card": {"state": "unknown"}}, True) == []
