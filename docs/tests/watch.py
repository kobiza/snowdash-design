#!/usr/bin/env python3
"""Writes docs/tests/watch.md: one page with every ride of the test set, its latest result, and a Watch link.

Reads the suites (pilot/*.json), the working overlay (working.json), the saved snapshots (snapshots/) and the
latest run's results (results/run-<n>.json). Run it after every run:  python3 docs/tests/watch.py
A Watch link opens the published build in watch mode on the exact ride (the game checks the hash).
"""
import base64, glob, gzip, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD_URL = "https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch="
SUITES = ["turn-lab-motion", "slalom-rides", "berms-no-overturn"]
SUITE_NAMES = {"turn-lab-motion": "Turn lab", "slalom-rides": "Slalom ladder", "berms-no-overturn": "Berms"}


def load(p):
    with open(os.path.join(HERE, p)) as f:
        return json.load(f)


def scenario(suite, t, overlay):
    # Same shape as runner.js scenario(): the ride the run sent to the game.
    d = suite["defaults"]
    sc = {"format": "swish-run.scenario/v1", "id": t["id"], "title": t["title"], "player": "probe",
          "map": t.get("map", d["map"]), "segment": t["segment"], "character": t.get("character", d["character"]),
          "environment": t.get("environment", d["environment"]), "config": t.get("config", d["config"]),
          "overlay": overlay, "start": t.get("start"), "inputs": t["inputs"],
          "expect": [{k: v for k, v in r.items() if k not in ("scope", "note")} for r in t.get("rules", []) if "by" not in r]}
    if t.get("until") is not None:
        sc["until"] = t["until"]
    return sc


def enc(sc, h):
    o = {"kind": "scenario", "scenario": sc}
    if h:
        o["finalHash"] = h
    raw = json.dumps(o, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(gzip.compress(raw, mtime=0)).decode().rstrip("=")


def link(sc, h, at, cmp=None):
    u = BUILD_URL + enc(sc, h) + f"&at={at}"
    if cmp:
        u += "&compare=" + enc(*cmp)
    return u


def label(t):
    i, seg = t["id"], t["segment"]
    p = i.split("-")
    if i.startswith("SL-"):
        return f"Slalom {seg}, one hold per gate"
    if i.startswith("BM-"):
        return f"Berms {seg}, scripted line"
    if i.startswith("SL-nokey"):
        return f"Slalom {seg}, no key after 7.9 s"
    slope = {"p0": "flat 0°", "p14": "14°", "p26": "steep 26°"}.get(seg, seg)
    if p[1] == "straight":
        return f"No keys 10 s · {slope}"
    h = t.get("start", {}).get("heading", 0)
    if p[1] == "release":
        return f"Hold {p[4]}, release when the rule acts · {slope} · {p[3][1:]} m/s"
    if p[1] == "nokey":
        return f"No keys from {h}° · {slope} · {p[3][1:]} m/s"
    if p[1] == "anglehold":
        return f"Hold {p[-1]} 1 s from {h}° · {slope} · {p[3][1:]} m/s"
    name = {"hold": "Hold 1 s", "tap": "Tap 0.1 s", "overhold": "Hold 3 s"}[p[1]]
    return f"{name} {p[4]} · {slope} · {p[3][1:]} m/s"


def nums(t, rec):
    if not rec:
        return ""
    k = t["id"].split("-")[1]
    g = lambda key: rec.get(key)
    if t["id"].startswith("SL-nokey"):
        return f"max {g('maxMountainAngle')}° · {int(g('gatesPassed'))} gates"
    if t["id"].startswith("SL-"):
        return f"{g('time')} s · out {g('speedOut')} m/s · max {g('maxMountainAngle')}°"
    if t["id"].startswith("BM-"):
        return f"{int(g('gatesPassed'))}/6 gates · {g('time')} s · max {g('maxMountainAngle')}° (local {g('maxFallAngle')}°)"
    if k == "straight":
        return f"{g('speedAt:2')} → {g('speedAt:5')} → {g('speedAt:10')} m/s at 2/5/10 s"
    if k == "release":
        return f"released at tick {t['inputs'][-1][0]} · then {abs(g('headingAt:4')):.1f}° and {g('speedAt:4')} m/s at 4 s · " + ("no skid" if g('firstSkidTime') is None else f"skid at {g('firstSkidTime')} s")
    if k == "nokey":
        return f"heading {g('headingAt:3')}° and {g('speedAt:3')} m/s at 3 s · " + ("no skid" if g('firstSkidTime') is None else f"skid at {g('firstSkidTime')} s")
    if k in ("hold", "anglehold"):
        return f"{'turned' if k == 'hold' else 'heading'} {abs(g('headingAt:1.25')):.1f}° at 1.25 s · {g('speedAt:1.25')} m/s · r {g('radius:0.25-1.25')} m"
    if k == "tap":
        return f"turned {abs(g('headingAt:0.65')):.1f}° by 0.65 s · {g('speedAt:0.65')} m/s"
    if k == "overhold":
        return f"skids at {g('firstSkidTime')} s, {abs(g('mountainAngleAtSkid')):.1f}° · {g('speedAtSkid')} → {g('speedAtSkid+1')} m/s"
    return ""


def at_for(t, result):
    k = t["id"].split("-")[1]
    if result == "fail":
        return 0.9
    return {"hold": 0.2, "tap": 0.2, "overhold": 1.0, "anglehold": 0.2, "release": 1.0}.get(k, 0)


STATUS = {"fail": "❌ fail", "changed": "⚠️ changed", "new": "🆕 new, waiting for your OK", "out of scope": "➖ out of scope",
          "pass": "✅ pass", "known gap": "known gap"}


def main():
    files = sorted(glob.glob(os.path.join(HERE, "results", "run-*.json")), key=lambda p: int(re.findall(r"run-(\d+)", p)[0]))
    runs = [load(os.path.relpath(p, HERE)) for p in files]
    last = runs[-1]
    overlay = load("working.json")["overlay"] if last["config"] == "working" else {}
    snaps = {}
    for p in glob.glob(os.path.join(HERE, "snapshots", f"*.{last['config']}.math-{last['math']}.json")):
        snaps.update(load(os.path.relpath(p, HERE))["tests"])

    rows = {}  # result -> list of (suite, line)
    order = ["fail", "changed", "new", "out of scope", "known gap", "pass"]
    for sname in SUITES:
        su = load(f"pilot/{sname}.json")
        rides = {t["id"]: t for t in su["tests"] if t["kind"] == "ride"}
        mirrors = {t["b"]: t["a"] for t in su["tests"] if t["kind"] == "compare" and t.get("relation") == "mirror"}
        for t in su["tests"]:
            if t["kind"] != "ride" or t["id"] not in last["tests"]:
                continue
            r = last["tests"][t["id"]]
            res = r["result"]
            if res == "new" and t["id"] in snaps:
                res = "pass"  # saved after the run
            h = r.get("hash")
            sc = scenario(su, t, overlay)
            watch = f"[Watch]({link(sc, h, at_for(t, res))})"
            twin = mirrors.get(t["id"])  # the right ride this left ride must mirror (from the suite's mirror compares)
            if twin in rides and twin in last["tests"]:
                watch += f" · [vs right (ghost)]({link(sc, h, at_for(t, res), (scenario(su, rides[twin], overlay), last['tests'][twin].get('hash')))})"
            rec = r.get("record") or (snaps.get(t["id"]) or {}).get("record")
            rows.setdefault(res, []).append(f"| {SUITE_NAMES[sname]} | {label(t)} | {nums(t, rec)} | {watch} |")

    c = {}
    for res, lst in rows.items():
        c[res] = len(lst)
    out = ["# Watch the Rides", "",
           "Generated by [`watch.py`](watch.py) from the latest run's results; don't edit by hand. "
           "Every Watch link opens the published build on the exact ride (the game checks the hash). "
           "Decisions and the triage table are in [`runs.md`](runs.md); the format is in [`README.md`](README.md).", "",
           f"**Latest run: #{last['run']}** · {last['date']} · build {last['build']} (`{last['simCode']}`, math `{last['math']}`) · "
           f"config: {'with improvements' if last['config'] == 'working' else 'without improvements (baseline)'} (`{last['configHash']}`) · stages 1–{last['stage']}", "",
           "Rides in this run: " + " · ".join(f"{STATUS[k]} {c[k]}" for k in order if k in c)
           + f". Compares (mirrors, rule off): {sum(1 for x in last['tests'].values() if 'hash' not in x)} in the run, shown as the ghost links.", ""]
    titles = {"fail": "Needs your call: failed", "changed": "Needs your call: changed since the saved ride",
              "new": "Needs your OK: new rides to save as the baseline", "out of scope": "Out of scope (correct, no action)",
              "known gap": "Known gaps (baseline only)", "pass": "Pass: same as the saved ride"}
    for k in order:
        if k not in rows:
            continue
        out += [f"## {titles[k]} ({len(rows[k])})", "", "| Map | Ride | Numbers | Watch |", "|---|---|---|---|"] + rows[k] + [""]
    out += ["## All runs", "", "| Run | Date | Build | Config | Counts (rides and compares) |", "|---|---|---|---|---|"]
    out += [f"| {x['run']} | {x['date']} | {x['build']} | {x['config']} | " + ", ".join(f"{k} {v}" for k, v in x["counts"].items()) + " |" for x in runs]
    out += ["", "Runs 1–2 were recorded before per-test results were kept; their rows are in [`runs.md`](runs.md).", ""]
    with open(os.path.join(HERE, "watch.md"), "w") as f:
        f.write("\n".join(out))
    print("watch.md:", {k: len(v) for k, v in rows.items()})


if __name__ == "__main__":
    main()
