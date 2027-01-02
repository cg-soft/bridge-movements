"""Reads every file in PAIRS.zip back with BridgeMats and compares it with the viewer's schedules.

Usage: python3 movement-files/verify.py BRIDGEMATS_FOLDER
The folder needs BridgeMats.pl, BridgeMats.ps and BridgeMats.sw.
BridgeMats: https://web.mit.edu/mitdlbc/www/bridgemats/index.html
"""
import json, os, re, shutil, subprocess, sys, tempfile, zipfile

if len(sys.argv) != 2:
    sys.exit(__doc__)
mats = os.path.abspath(sys.argv[1])
viewer = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "movement-viewer")
z = zipfile.ZipFile(os.path.join(viewer, "PAIRS.zip"))
schedules = json.loads(subprocess.run(["node", "-e", """
const { movementsFor, withLatePair } = require(process.argv[1]), o = {};
for (const g of ["club", "tournament"]) for (let T = 3; T <= 20; T++) for (const b of movementsFor(T, g)) for (const m of [b, withLatePair(b)]) if (m)
  o[m === b ? b.file : b.lateFile] = { out: m.sitsOut || [], w: m.winners, T, sets: m.setCount, R: m.rounds.length, sf: m.switchFrom, pv: m.pivots,
    rounds: m.rounds.map((q) => q.map((c) => [c.ns, c.ew, c.set])) };
const v = movementsFor(6.5).find((m) => m.latePair);
o[v.file] = { out: v.sitsOut, w: 1, T: 6, sets: v.setCount, R: v.rounds.length, sf: v.switchFrom, pv: v.pivots,
  rounds: v.rounds.map((q) => q.map((c) => [c.ns, c.ew, c.set])) };
console.log(JSON.stringify(o));""", os.path.abspath(os.path.join(viewer, "movements.js"))],
    capture_output=True, text=True, check=True).stdout)
num = lambda p: int(re.sub(r"\D+", "", p))
n = 0
with tempfile.TemporaryDirectory() as tmp:
    # BridgeMats only reads files in its own folder.
    shutil.copytree(mats, tmp, dirs_exist_ok=True)
    for f in z.namelist():
        if not f.endswith(".MOV"):
            continue
        b = os.path.basename(f)
        path = os.path.join(tmp, b)
        with open(path, "wb") as out:
            out.write(z.read(f))
        m = schedules.pop(b[:-4])
        o = subprocess.run(["perl", "BridgeMats.pl", "-n", b], capture_output=True, text=True, cwd=tmp)
        cells = [tuple(map(int, x)) for x in re.findall(r"\((\d+),(\d+),(\d+)\)", o.stdout)]
        head = {k: int(re.search(k + r": +(-?\d+)", o.stdout)[1])
                for k in ("Howell", "Tables", "Rounds", "Boards", "HighPair", "Phantom", "Rover")}
        late = len(m["out"]) > 0
        phantom = (2 * m["T"] + 2 if m["w"] == 1 else -m["T"] - 1) if late else 0
        assert head == dict(Howell=int(m["w"] == 1), Tables=m["T"] + late, Rounds=m["R"], Boards=m["sets"],
                            HighPair=0, Phantom=phantom, Rover=0), (b, head)
        assert len(cells) == (m["T"] + late) * m["R"], (b, o.stderr)
        assert cells[m["T"] * m["R"]:] == [(num(p), abs(phantom), 0) for p in m["out"]], b
        seen = {}
        for t in range(m["T"]):
            for r in range(m["R"]):
                a, e, s = cells[t * m["R"] + r]
                x = m["rounds"][r][t]
                switched = m["sf"] is not None and r >= m["sf"] and t + 1 not in m["pv"]
                ns, ew = (x[1], x[0]) if switched else (x[0], x[1])
                assert (a, e, s) == (num(ns), num(ew), x[2]), b
                for p in ((a, "N" if m["w"] == 2 else ""), (e, "E" if m["w"] == 2 else "")):
                    assert s not in seen.setdefault(p, set()), b
                    seen[p].add(s)
        assert len(seen) == 2 * m["T"] + late, b
        n += 1
assert not schedules, schedules.keys()
print(n, "files read back OK")
