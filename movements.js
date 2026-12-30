/* Schedules for 24- and 25-board pair games, 3 to 20 tables.
   A schedule is rounds[r][t] = { ns, ew, set } for table t + 1.
   Seats are written "4E" (E-W at table 4) and "4N" (N-S at table 4). */
(function (root) {
  "use strict";

  // Howell schedules, table by table: [N-S pair, E-W pair, board set] per round.
  const HOWELL = {
    3: [
      [[6, 1, 2], [6, 2, 1], [6, 3, 3], [6, 4, 5], [6, 5, 4]],
      [[5, 2, 3], [3, 1, 1], [2, 4, 2], [5, 3, 2], [4, 1, 3]],
      [[4, 3, 4], [5, 4, 1], [1, 5, 5], [1, 2, 4], [3, 2, 5]]
    ],
    4: [
      [[7, 1, 4], [7, 2, 2], [7, 3, 6], [7, 4, 3], [7, 5, 1], [7, 6, 5]],
      [[8, 5, 5], [8, 1, 6], [8, 4, 2], [8, 6, 1], [8, 2, 3], [8, 3, 4]],
      [[2, 6, 6], [3, 5, 3], [1, 6, 3], [1, 5, 2], [4, 1, 5], [2, 1, 1]],
      [[4, 3, 1], [6, 4, 4], [5, 2, 4], [3, 2, 5], [6, 3, 2], [5, 4, 6]]
    ],
    5: [
      [[9, 1, 1], [9, 2, 5], [9, 3, 6], [9, 4, 4], [9, 5, 3], [9, 6, 7], [9, 7, 8], [9, 8, 2]],
      [[10, 3, 2], [10, 4, 7], [10, 5, 5], [10, 6, 3], [10, 7, 1], [10, 8, 8], [10, 1, 6], [10, 2, 4]],
      [[4, 2, 3], [3, 5, 8], [6, 4, 8], [7, 5, 7], [8, 6, 6], [1, 7, 4], [2, 8, 1], [1, 3, 3]],
      [[5, 8, 4], [1, 6, 2], [2, 7, 2], [3, 8, 5], [4, 1, 5], [5, 2, 6], [6, 3, 4], [4, 7, 6]],
      [[7, 6, 5], [8, 7, 3], [1, 8, 7], [2, 1, 8], [3, 2, 7], [4, 3, 1], [5, 4, 2], [6, 5, 1]]
    ]
  };

  const mod = (a, n) => ((a % n) + n) % n;
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const ewSeats = (T) => range(1, T).map((t) => t + "E");

  /* Moving pairs follow each other around `route`, one seat a round,
     and one seat extra after round `skip`. Everyone else sits still. */
  function rotate(T, R, route, setAt, skip, twoWinners) {
    const name = (seat) => {
      const t = parseInt(seat, 10);
      const ns = seat.endsWith("N");
      return twoWinners ? (ns ? "N-S " : "E-W ") + t : String(ns ? t : T + t);
    };
    return range(0, R - 1).map((r) => {
      const at = {};
      range(1, T).forEach((t) => { at[t + "N"] = name(t + "N"); at[t + "E"] = name(t + "E"); });
      const shift = r + (skip && r >= skip ? 1 : 0);
      route.forEach((start, i) => { at[route[(i + shift) % route.length]] = name(start); });
      return range(1, T).map((t) => ({ ns: at[t + "N"], ew: at[t + "E"], set: setAt(t, r) }));
    });
  }

  /* Boards move down one stop a round. A stop is a table, a pair of tables
     sharing boards, or null for a bye-stand. */
  function stops(order) {
    const place = {};
    order.forEach((stop, i) => [].concat(stop).forEach((t) => { if (t) place[t] = i; }));
    return (t, r) => mod(place[t] + r, order.length) + 1;
  }

  function mitchell(T) {
    const [R, per] = T <= 4 ? [3, 8] : T <= 6 ? [5, 5] : T <= 8 ? [6, 4] : T <= 12 ? [8, 3] : [12, 2];
    const skip = T % 2 === 0 ? T / 2 : 0;
    return {
      name: skip ? "Skip Mitchell" : "Mitchell", per, winners: 2,
      rounds: rotate(T, R, ewSeats(T), stops(range(1, T)), skip, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round" +
        (skip && R > skip ? `, but up two after round ${skip}.` : "."),
      boards: `Down one table. Table 1 sends its boards to table ${T}.`
    };
  }

  function relay(T) {
    const h = T / 2;
    return {
      name: "Relay and bye-stand Mitchell", per: 24 / T, winners: 2,
      rounds: rotate(T, T, ewSeats(T), stops([[1, T], ...range(2, h), null, ...range(h + 1, T - 1)]), 0, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round.",
      boards: `Tables 1 and ${T} play the same boards every round, then send them to table ${T - 1}. ` +
        `The rest go down one table, resting on a bye-stand between tables ${h} and ${h + 1}.`
    };
  }

  function hesitation(T) {
    const h = (T - 1) / 2;
    return {
      name: "Hesitation Mitchell", per: 24 / (T + 1), winners: 1, pivots: [T],
      rounds: rotate(T, T + 1, [...ewSeats(T), T + "N"], stops([...range(1, h), null, ...range(h + 1, T)])),
      pairs: `N-S pairs stay put, except at table ${T}. E-W pairs go up one table. From E-W at table ${T}, ` +
        `sit N-S at the same table for one round, then go to E-W at table 1.`,
      boards: `Down one table, resting on a bye-stand between tables ${h} and ${h + 1}. Table 1 sends its boards to table ${T}.`
    };
  }

  function doubleHesitation() {
    return {
      name: "Double Hesitation Mitchell", per: 3, winners: 1, pivots: [2, 6],
      rounds: rotate(6, 8, [...ewSeats(6), "2N", "6N"], stops([1, 2, 3, 4, null, 5, 6, null])),
      pairs: "N-S pairs stay put, except at tables 2 and 6. E-W pairs go up one table. " +
        "From E-W at table 6, go to N-S at table 2, then N-S at table 6, then E-W at table 1.",
      boards: "Down one stop. There are two bye-stands, between tables 4 and 5 and between tables 6 and 1."
    };
  }

  /* Hesitation Bowman (one table more than rounds) and
     Hesitation Appendix Web (three or more extra tables). */
  function pivot(T, R) {
    const a = (T - R - 1) / 2;
    const n = R + a;
    const group = (lo, hi, order) =>
      `${lo === hi ? `Table ${lo} plays` : `Tables ${lo}-${hi} play`} from another set of boards, in ${order} order.`;
    return {
      name: a ? "Hesitation Appendix Web" : "Hesitation Bowman", per: 24 / R, winners: 1, pivots: [R],
      rounds: rotate(T, R, [...ewSeats(T), R + "N"],
        (t, r) => (t <= n ? mod(t - 1 + r, R) : mod(R - 2 + (T - t) - r, R)) + 1, R / 2),
      pairs: `N-S pairs stay put, except at table ${R}. E-W pairs go up one table. From E-W at table ${T}, ` +
        `go to N-S at table ${R}, then E-W at table 1. After round ${R / 2}, move two places instead of one.`,
      boards: [`Tables 1-${R}: down one table, and table 1 sends its boards to table ${R}.`,
        a ? group(R + 1, n, "rising") : "", group(n + 1, T, "falling")].filter(Boolean).join(" ")
    };
  }

  function web(T, R) {
    const h = T / 2;
    return {
      name: "Web", per: 24 / R, winners: 2,
      rounds: rotate(T, R, ewSeats(T), (t, r) => (t <= h ? mod(t - 1 + r, R) : mod(T - t - 1 - r, R)) + 1, R / 2, true),
      pairs: `N-S pairs stay put. E-W pairs go up one table each round, but up two after round ${R / 2}.`,
      boards: `Each half of the room has its own set and side table. Boards go down one table within tables 1-${h} ` +
        `and within tables ${h + 1}-${T}. The lowest table in each half returns boards to the side table, and the highest takes its next ones from there.`
    };
  }

  function bowman(T) {
    const R = T - 2;
    const skip = R % 2 === 0 ? R / 2 : 0;
    return {
      name: "Bowman", per: { 5: 5, 6: 4, 8: 3, 12: 2 }[R], winners: 2,
      rounds: rotate(T, R, ewSeats(T),
        (t, r) => (t <= R ? mod(t - 1 + r, R) : t === T - 1 ? r : R - 1 - r) + 1, skip, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round" + (skip ? `, but up two after round ${skip}.` : "."),
      boards: `Tables 1-${R}: down one table, and table 1 sends its boards to table ${R}. ` +
        `Table ${T - 1} plays the same boards as table 1. Table ${T} plays the sets in reverse order.`
    };
  }

  function howell(T) {
    const table = HOWELL[T];
    const still = { 3: [6], 4: [7, 8], 5: [9, 10] }[T];
    return {
      name: T === 3 ? "Howell" : "Three-quarter Howell", per: { 3: 5, 4: 4, 5: 3 }[T], winners: 1,
      rounds: table[0].map((_, r) => table.map((row) => ({ ns: String(row[r][0]), ew: String(row[r][1]), set: row[r][2] }))),
      pairs: `${still.length > 1 ? `Pairs ${still.join(" and ")} stay` : `Pair ${still[0]} stays`} put. ` +
"Everyone else moves as shown under each table.",
      boards: T === 3 ? "Boards are shared in some rounds. Use the boards shown at each table." :
        "Boards do not move in a fixed pattern. Use the boards shown at each table."
    };
  }

  function recommended(T) {
    if (T <= 5) return howell(T);
    if (T === 6) return doubleHesitation();
    if (T === 7 || T === 11) return hesitation(T);
    if (T === 8 || T === 12) return relay(T);
    if (T === 10) return web(10, 8);
    if (T % 2 === 0) return web(T, 12);
    return pivot(T, T === 9 ? 8 : 12);
  }

  function describe(T, m, isPick) {
    const R = m.rounds.length;
    const sets = new Set();
    let copies = 1;
    const opponents = {};
    m.rounds.forEach((round) => {
      const count = {};
      round.forEach((c) => {
        sets.add(c.set);
        count[c.set] = (count[c.set] || 0) + 1;
        copies = Math.max(copies, count[c.set]);
        (opponents[c.ns] = opponents[c.ns] || new Set()).add(c.ew);
        (opponents[c.ew] = opponents[c.ew] || new Set()).add(c.ns);
      });
    });
    return Object.assign({ pivots: null }, m, {
      tables: T, isPick, copies,
      played: R * m.per, inPlay: sets.size * m.per, setCount: sets.size,
      met: opponents[m.rounds[0][0].ns].size,
      field: m.winners === 2 ? T : 2 * T - 1
    });
  }

  function movementsFor(T) {
    const list = [describe(T, recommended(T), true)];
    if ([7, 8, 10, 14].includes(T)) list.push(describe(T, bowman(T), false));
    list.push(describe(T, mitchell(T), false));
    return list;
  }

  const api = { movementsFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Movements = api;
})(this);
