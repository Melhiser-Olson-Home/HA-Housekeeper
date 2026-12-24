"""Includes of the configuration that lead nowhere."""

from __future__ import annotations

from pathlib import Path

from custom_components.ha_housekeeper.fix_ways import ways_for
from custom_components.ha_housekeeper.maintenance import judge_preflight
from custom_components.ha_housekeeper.yaml_structure import YamlStructure, structure_findings


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_includes_are_followed_to_what_is_missing(tmp_path: Path) -> None:
    _write(
        tmp_path / "configuration.yaml",
        "homeassistant:\n  packages: !include_dir_named packages\n"
        "frontend:\n  themes: !include_dir_merge_named themes\n"
        "sensor: !include_dir_merge_list sensors\n"
        "# light: !include commented.yaml\n"
        "automation: !include automations.yaml\nhttp: !include secrets.yaml\n",
    )
    _write(tmp_path / "secrets.yaml", "a: !include never_read.yaml\n")
    _write(tmp_path / "automations.yaml", "- alias: A\n")
    _write(tmp_path / "packages/sub/light.yaml", "light:\n  - !include ../../lights/hall.yaml\n")
    _write(tmp_path / "packages/loop.yaml", "x: !include loop.yaml\n")
    _write(tmp_path / "packages/.hidden.yaml", "x: !include gone.yaml\n")
    _write(tmp_path / "lights/halls.yaml", "[]\n")
    structure = YamlStructure()
    found = structure.check(str(tmp_path))
    assert found["complete"]
    folder, file = found["missing"]
    assert (folder["reason"], folder["path"]) == ("missing_folder", "sensors")
    assert (file["reason"], file["path"]) == ("missing_file", "lights/hall.yaml")
    assert file["similar"] == "lights/halls.yaml"
    assert [(step["file"], step["line"], step["key"]) for step in file["chains"][0]] == [
        ("configuration.yaml", 2, "packages"),
        ("packages/sub/light.yaml", 2, "light"),
    ]

    objects, findings = structure_findings(found["missing"])
    assert [o["object_id"] for o in objects] == ["sensors", "lights/hall.yaml"]
    assert findings[1]["rule_id"] == "config_file.missing_file"
    ways = ways_for({**findings[1], "topic": "broken_references"}, {})
    assert [way["way"] for way in ways] == ["restore_include", "remove_include"]

    _write(tmp_path / "lights/hall.yaml", "a: [!include b.yaml\n")  # broken: cannot be followed
    found = structure.check(str(tmp_path))
    assert found["unreadable"] == ["lights/hall.yaml"] and not found["complete"]


def test_a_linked_folder_is_left_where_it_really_is(tmp_path: Path) -> None:
    config = tmp_path / "config"
    _write(config / "configuration.yaml", "p: !include_dir_named packages\n")
    _write(tmp_path / "repo/packages/x.yaml", "s: !include ../shared/s.yaml\n")
    _write(tmp_path / "repo/shared/s.yaml", "k: !include t.yaml\n")
    (config / "packages").symlink_to(tmp_path / "repo/packages")
    (missing,) = YamlStructure().check(str(config))["missing"]
    assert missing["full_path"] == str((tmp_path / "repo/shared/t.yaml").resolve())


def test_a_missing_file_stops_the_update_a_folder_only_warns() -> None:
    state = {"backup": {}, "repairs": [], "failed_entries": [], "broken": []}

    def level(files: list[dict[str, str]]) -> str:
        return judge_preflight({**state, "config_files": files})[-1]["level"]

    assert level([]) == "ok"
    assert level([{"reason": "missing_folder"}]) == "warn"
    assert level([{"reason": "missing_folder"}, {"reason": "missing_file"}]) == "red"
