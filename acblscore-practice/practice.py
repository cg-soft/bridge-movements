"""Practice games for testing the PAIRS24 movement files in ACBLscore.

python3 practice.py make W1008             print made-up scores to type, and the totals to expect
python3 practice.py check W1008 GAME.ACA   compare a saved ACBLscore game with those scores

A movement always gets the same scores, so "check" knows what "make" printed.
"""
import os, random, re, struct, sys, zipfile
from collections import defaultdict

ZIP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "movement-viewer", "PAIRS24.zip")

NO_SCORE = 9990   # how ACBLscore stores a result that has not been entered


class Movement:
    def __init__(self, name):
        try:
            data = zipfile.ZipFile(ZIP).read(f"PAIRS24/{name}.MOV")
        except KeyError:
            sys.exit(f"{name} is not in PAIRS24.zip")
        self.name, self.two_winners = name, data[2] == 0
        self.tables, self.rounds, self.cells = data[3], data[4], data[707:]
        self.per = 5 if self.rounds == 5 else 24 // self.rounds   # boards per round

    def cell(self, table, rnd):
        """N-S pair, E-W pair and board group, counting tables and rounds from 0."""
        i = 3 * (table * self.rounds + rnd)
        return self.cells[i:i + 3]

    def results(self):
        """(round, table, board, N-S pair, E-W pair, N-S score), in the order to type them."""
        rng, out = random.Random(self.name), []
        for r in range(self.rounds):
            for t in range(self.tables):
                ns, ew, group = self.cell(t, r)
                for k in range(self.per):
                    score = rng.choice([9, 11, 12, 13, 14, 15, 17]) * rng.choice([1, -1]) * 10
                    out.append((r + 1, t + 1, (group - 1) * self.per + k + 1, ns, ew, score))
        return out

    def totals(self):
        """Matchpoints by (direction, pair); one-winner movements have a single direction, ''."""
        boards, points = defaultdict(list), defaultdict(float)
        for x in self.results():
            boards[x[2]].append(x)
        for played in boards.values():
            for x in played:
                p = sum((x[5] > y[5]) + .5 * (x[5] == y[5]) for y in played if y is not x)
                points["N-S" if self.two_winners else "", x[3]] += p
                points["E-W" if self.two_winners else "", x[4]] += len(played) - 1 - p
        return points


def make(m):
    print(f"{m.name}: {m.tables} tables, {m.rounds} rounds of {m.per} boards")
    last = None
    for r, t, b, ns, ew, score in m.results():
        if r != last:
            print(f"\nROUND {r}\nTable  Board  N-S  E-W  N-S score  Type")
            last = r
        print(f"{t:5}  {b:5}  {ns:3}  {ew:3}  {score:+9}  {abs(score) // 10}{' Enter' if score > 0 else '-'}")
    points = m.totals()
    for side in ("N-S", "E-W") if m.two_winners else ("",):
        print(f"\nEXPECTED TOTALS {side}".rstrip())
        for (_, pair), p in sorted(((k, p) for k, p in points.items() if k[0] == side), key=lambda z: -z[1]):
            print(f"Pair {pair:2}  {p:6.2f}")


def saved_boards(data):
    """Every board record in the game file: board -> [(tables, {(round, table, ns, ew, score)})]."""
    out = defaultdict(list)
    for i in range(len(data) - 6):
        size, board, kind, n = struct.unpack_from("<HHBB", data, i)
        if not (kind == 2 and 0 < board < 65 and 0 < n <= 40 and size >= 4 and (size - 4) % 18 == 0
                and i + 2 + size <= len(data) and (size - 4) // 18 >= n):
            continue
        rows = set()
        for k in range(n):
            r, t, ns, score, _, ew, ew_score, _ = struct.unpack_from("<BBHhIHhI", data, i + 6 + 18 * k)
            if t == 0 or ns == 0:
                continue
            if not (0 < r < 13 and 0 < t < 21 and ew_score in (-score, score)):
                break
            rows.add((r, t, ns, ew, score * 10))
        else:
            out[board].append((n, rows))
    return out


def movement_ok(m, data):
    """The game file holds the movement: 25 three-byte cells per table, with first board numbers."""
    rows = b"".join(b"".join(bytes([c[0], c[1], (c[2] - 1) * m.per + 1])
                             for c in (m.cell(t, r) for r in range(m.rounds))).ljust(75, b"\0")
                    for t in range(m.tables))
    return rows in data


def wrong_scores(m, data):
    """Expected results that are missing or different, each with what was found at that table."""
    saved, expected, wrong = saved_boards(data), defaultdict(set), []
    for r, t, b, ns, ew, score in m.results():
        expected[b].add((r, t, ns, ew, score))
    for b, want in expected.items():
        seats = {x[:4] for x in want}
        # A file can hold several sections, so use the record for this movement that fits best.
        found = [rows for n, rows in saved[b] if n == m.tables and {x[:4] for x in rows} <= seats]
        best = max(found, key=lambda rows: (len(rows & want), len(rows)), default=set())
        wrong += [(b, x, next((y[4] for y in best if y[:2] == x[:2]), None)) for x in want - best]
    return sorted(wrong, key=lambda w: (w[1][0], w[1][1], w[0]))


def totals_ok(m, data):
    """The pair totals appear by round 1 seat: N-S at each table, then E-W, in hundredths of a matchpoint."""
    points = m.totals()
    want = [round(100 * points[side if m.two_winners else "", m.cell(t, 0)[i]])
            for i, side in enumerate(("N-S", "E-W")) for t in range(m.tables)]
    got = [struct.unpack("<I", x)[0] for x in re.findall(rb"\x92\x01.\0{5}(....)", data, re.S)]
    return any(got[i:i + len(want)] == want for i in range(len(got) - len(want) + 1))


def check(m, path):
    with open(path, "rb") as f:
        data = f.read()
    movement, wrong, totals = movement_ok(m, data), wrong_scores(m, data), totals_ok(m, data)
    print("Movement:", "matches" if movement else "NOT FOUND in this game file")
    print("Scores:  ", "all match" if not wrong else f"{len(wrong)} missing or different")
    for b, (r, t, ns, ew, score), got in wrong[:20]:
        print(f"  round {r}, table {t}, board {b}: expected {score:+}, found {'no score' if got in (None, NO_SCORE) else f'{got:+}'}")
    if len(wrong) > 20:
        print(f"  and {len(wrong) - 20} more")
    print("Totals:  ", "match" if totals else "DO NOT MATCH")
    return movement and not wrong and totals


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "make":
        make(Movement(args[1].upper()))
    elif len(args) == 3 and args[0] == "check":
        sys.exit(0 if check(Movement(args[1].upper()), args[2]) else 1)
    else:
        sys.exit(__doc__)
