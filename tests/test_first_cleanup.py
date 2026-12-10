"""The cleanup: which stage a finding is in, and how far the house has come."""

from __future__ import annotations

from datetime import UTC, datetime

from custom_components.ha_housekeeper.first_cleanup import FirstCleanupStore, stage_keys

NOW = datetime(2026, 10, 22, tzinfo=UTC)


def _finding(key: str, topic: str, impact: str, **extra) -> dict:
    urgency = {"high": "now", "medium": "soon", "low": "whenever", "info": "whenever"}[impact]
    return {"key": key, "topic": topic, "impact": impact, "urgency": urgency, **extra}


def test_every_open_finding_is_in_one_stage_and_a_follow_up_in_none() -> None:
    snapshot = {
        "findings": [
            _finding("chain", "down", "high"),
            _finding("small", "down", "high"),
            _finding("follow", "down", "high", cause_id="c"),
            _finding("ref", "broken_references", "medium", cause_id="gone"),
            _finding("old", "unneeded", "high"),
            _finding("quiet", "failing_automations", "low"),
            _finding("hidden", "down", "high", ignored=True),
            _finding("young", "down", "high", watching=True),
        ],
        "causes": [
            {"id": "c", "finding_key": "chain", "total_followers": 3, "follower_keys": ["follow"]},
            {"id": "s", "finding_key": "small", "total_followers": 1, "follower_keys": []},
            # a missing target, or an integration without a finding yet: nothing to go with
            {"id": "gone", "total_followers": 1, "follower_keys": ["ref"]},
        ],
    }
    stages = stage_keys(snapshot)
    assert stages == {1: ["chain", "small"], 2: [], 3: ["ref"], 4: ["old"], 5: ["quiet"]}


async def test_the_record_follows_the_cleanup_and_survives_a_reload(hass) -> None:
    store = FirstCleanupStore(hass)
    assert store.offered(9) is False and store.offered(10) is True
    store.set_stage(2, True, NOW)
    assert store.state()["done"] == [], "nothing runs before it begins"
    store.begin(60, NOW)
    store.set_stage(3, True, NOW)
    assert store.running and store.state()["stage"] == 3 and store.state()["done"] == [3]
    assert store.offered(60) is False, "begun, so no offer"
    store.set_stage(3, False, NOW)
    for stage in (1, 2, 3, 4, 5):
        store.set_stage(stage, True, NOW)
    assert not store.running and store.state()["finished_at"]
    store.set_stage(5, None, NOW)
    assert store.started and store.state()["stage"] == 5, (
        "a finished tour can still be gone back in"
    )
    store.set_stage(5, False, NOW)
    assert store.running and not store.state()["finished_at"], "an open stage reopens it"
    store.set_stage(5, True, NOW)
    store.begin(5, NOW)
    assert store.state()["done"] == [] and store.state()["start_count"] == 5, "starts over"
    store.set_stage(2, True, NOW)
    store.reset()
    assert (
        not store.running and store.state()["started_at"] is None and store.state()["done"] == []
    ), "reset: as before it began"

    store.begin(5, NOW, short=True)
    assert store.state()["short"] is True
    store.set_short(False)
    assert store.state()["short"] is False and store.running
    store.reset()

    other = FirstCleanupStore(hass)
    await other.async_load()
    other.dismiss(80)
    assert other.offered(89) is False and other.offered(90) is True, "back with ten more"
    other.reset()
    assert other.offered(89) is False, "a reset keeps the 'not now'"
    old = FirstCleanupStore(hass)
    old._state["dismissed"] = True
    assert old.offered(12, False) is False and old.state()["dismissed_open"] is None, (
        "a preliminary scan gives no count"
    )
    assert old.offered(40) is False and old.offered(50) is True, (
        "an older 'not now' counts from here"
    )


async def test_the_history_of_the_tour_is_kept_for_the_house_and_cleared_with_it(hass) -> None:
    store = FirstCleanupStore(hass)
    store.begin(60, NOW)
    keep = {
        "id": "a1",
        "at": "2026-10-23T08:00:00+00:00",
        "stage": 3,
        "action": "keep",
        "key": "k1",
        "keys": ["k1", "k2"],
        "n": 2,
    }
    store.log_add(keep)
    store.log_add(keep)
    store.log_add({"id": "bad", "stage": 9, "action": "keep"})
    store.log_add({"id": "s1", "stage": 3, "action": "skip", "key": "k3"})
    store.log_add({"id": "f1", "stage": 3, "action": "fixed", "key": "k4", "n": 1})
    assert [e["id"] for e in store.state()["log"]] == ["a1", "s1", "f1"], (
        "a repeat and an unknown shape are dropped; what the person did themselves is kept"
    )
    store.log_remove("f1")
    store.log_unskip(3)
    assert [e["id"] for e in store.state()["log"]] == ["a1"], "the skips of a stage leave"
    other = FirstCleanupStore(hass)
    other._state = store.state()
    other.log_remove("a1")
    assert other.state()["log"] == [] and store.state()["log"][0]["keys"] == ["k1", "k2"]
    marked = {"id": "p1", "stage": 1, "action": "pick", "key": "k1", "object": "config_entry:e"}
    store.log_add({**marked, "plan": {"kind": "reload_integration", "object_id": "e", "x": [1]}})
    store.log_add({**marked, "id": "p2", "plan": {"object_id": "e"}})
    kept = {e["id"]: e.get("plan") for e in store.state()["log"]}
    assert kept["p1"] == {"kind": "reload_integration", "object_id": "e"}, "a marked plan is kept"
    assert kept["p2"] is None, "a plan without a kind is dropped"
    for i in range(400):
        store.log_add({"id": f"e{i}", "stage": 1, "action": "later", "key": f"k{i}"})
    assert len(store.state()["log"]) == 300 and store.state()["log"][-1]["id"] == "e399", (
        "the newest are kept"
    )
    store.reset()
    assert store.state()["log"] == [], "reset clears the history"


async def test_the_history_counts_the_objects_it_names_and_remembers_how_many_it_let_go(
    hass,
) -> None:
    from custom_components.ha_housekeeper.first_cleanup import LOG_KEYS_LIMIT

    store = FirstCleanupStore(hass)
    store.begin(60, NOW)
    for number in range(30):
        store.log_add(
            {
                "id": f"e{number}",
                "at": "2026-10-23T08:00:00+00:00",
                "stage": 2,
                "action": "mark",
                "key": f"k{number}",
                "keys": [f"k{number}"],
                "targets": [f"entity:s{number}.{i}" for i in range(200)],
            }
        )
    state = store.state()
    assert sum(len(e["keys"]) + len(e["targets"]) for e in state["log"]) <= LOG_KEYS_LIMIT
    assert state["log_dropped"] == 30 - len(state["log"]) > 0
    store.reset()
    assert store.state()["log_dropped"] == 0


async def test_a_false_alarm_decided_on_a_card_stays_in_the_history(hass) -> None:
    store = FirstCleanupStore(hass)
    store.begin(60, NOW)
    store.log_add(
        {
            "id": "h1",
            "at": "2026-10-23T08:00:00+00:00",
            "stage": 3,
            "action": "hidden",
            "key": "k1",
            "keys": ["k1"],
        }
    )
    assert [e["action"] for e in store.state()["log"]] == ["hidden"]


def test_a_device_that_is_off_for_good_with_no_use_is_asked_about_in_stage_2() -> None:
    off = {
        "key": "tv",
        "rule_id": "device.down",
        "topic": "down",
        "urgency": "whenever",
        "long_off": True,
    }
    used = {**off, "key": "gw", "urgency": "now"}
    assert stage_keys({"findings": [off, used], "causes": []})[2] == ["tv"]


async def test_a_pass_closed_with_cards_open_is_finished_and_opens_again_with_a_stage(hass) -> None:
    store = FirstCleanupStore(hass)
    store.close(NOW)
    assert store.state()["closed_at"] is None, "nothing begun, nothing to close"
    store.begin(60, NOW)
    store.set_stage(1, True, NOW)
    store.close(NOW, 6)
    state = store.state()
    assert state["closed_at"] and state["finished_at"] and state["done"] == [1, 2, 3, 4, 5]
    assert state["closed_open"] == 6, "the history names the cards left open"
    store.set_stage(3, False, NOW)
    assert store.state()["closed_at"] is None, "a stage opened again opens the pass"


async def test_a_finished_pass_is_put_aside_as_the_last_one_and_outlives_the_next(hass) -> None:
    store = FirstCleanupStore(hass)
    store.begin(60, NOW)
    store.log_add({"id": "a1", "stage": 3, "action": "keep", "key": "k1"})
    store.close(NOW, 6)
    store.archive(NOW, {"cards_done": 15, "cards_left": 99, "findings": 81})
    state = store.state()
    assert not state["started_at"] and state["log"] == [], "the new pass stands at its start"
    last = state["last"]
    assert last["closed"] and last["cards_left"] == 6 and last["cards_done"] == 15
    assert [e["id"] for e in last["log"]] == ["a1"], "its history is kept to be read"
    store.begin(40, NOW)
    store.reset()
    assert store.state()["last"]["findings"] == 81, "the last pass outlives the next one"
