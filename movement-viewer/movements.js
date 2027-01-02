/* Schedules for pair games at 3 to 20 tables: club games of 24 or 25 boards, tournament games of 26 to 28.
   A schedule is rounds[r][t] = { ns, ew, set, copy } for table t + 1.
   `set` is the group of boards; `copy` is which duplicate set (0 = A, 1 = B, 2 = C)
   it comes from, so no two tables ever share a physical stack.
   At a half size (8.5 tables) the next full size is used with one stationary N-S pair missing, and
   copy -1 marks a half-table that needs no boards.
   `rest` is a second group waiting at the same table, to be played there next or already played.
   `stands` lists bye-stands as { after: table, index: stop }.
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

  // Three tables, 4 rounds of 7 boards: table by table, as above.
  const HOWELL_4_ROUNDS = [
    [[1, 2, 1], [1, 3, 3], [1, 5, 4], [1, 6, 2]],
    [[3, 4, 2], [6, 4, 4], [6, 3, 1], [3, 2, 4]],
    [[5, 6, 3], [2, 5, 2], [2, 4, 3], [5, 4, 1]]
  ];

  /* Round 1 of the tournament Howells: [N-S pair, E-W pair, board set] for each table. Every round, each
     moving pair's number and each table's board set go up by one. Of the schedules searched, these give the
     most even comparison between pairs. The pairs numbered above the number of rounds stay put. */
  const CYCLIC = {
    4: [[8, 1, 1], [3, 6, 5], [7, 2, 3], [4, 5, 2]],
    5: [[10, 1, 1], [7, 8, 2], [6, 3, 5], [9, 5, 6], [4, 2, 9]],
    6: [[10, 1, 1], [7, 11, 6], [12, 2, 3], [6, 8, 4], [5, 9, 2], [4, 3, 7]],
    7: [[14, 1, 1], [11, 8, 3], [4, 2, 5], [3, 7, 9], [10, 9, 6], [5, 13, 12], [12, 6, 10]],
    8: [[14, 1, 1], [4, 15, 3], [16, 5, 10], [8, 11, 5], [12, 6, 7], [2, 13, 11], [10, 9, 13], [3, 7, 9]]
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

  // How a group of tables feeds from its own set: two side tables, or just one when it is a single table.
  const between = (from, to, set) => from === to ?
    `Table ${from} has set ${set}. It takes new boards from its side table and puts used ones back there.` :
    `Tables ${from}-${to} have set ${set}. Boards go down one table. Table ${to} takes new boards from the distributing table, ` +
    `and table ${from} puts used ones on the collecting table.`;
  const REFILL = "When a distributing table runs out, the collected boards move across to it.";
  const TURN = "them one group at a time from the top, so the last ones collected end up on top.";
  const halves = (T) => `Tables 1-${T / 2} have set A and tables ${T / 2 + 1}-${T} have set B. In each group, boards go down one table. ` +
    "The highest table takes new boards from the distributing table, and the lowest puts used ones on the collecting table. " + REFILL;

  /* Follow each set's side tables round by round. `out` is the distributing
     pile (next to be taken last), `back` the collecting pile, and `held` the
     collecting pile just before it was moved across to refill `out`. A set that serves only
     one table needs just one side table (`single`): `out` is everything there, with the next boards
     to play on top (last) and the boards just played underneath (first).
     Boards always come off the top and go back underneath. So a collected pile moves across as it is,
     or, when the boards are needed in the opposite order, is turned over one group at a time (`reversed`). */
  function piles(rounds, stock) {
    const on = (copy, r) => rounds[r].filter((c) => c.copy === copy).flatMap((c) => (c.rest ? [c.set, c.rest] : [c.set]));
    return stock.map((groups, copy) => {
      const last = rounds.length - 1;
      const tables = rounds[0].map((_, i) => i + 1).filter((t) => rounds.some((round) => round[t - 1].copy === copy));
      if (tables.length === 1) {
        const order = rounds.map((_, r) => on(copy, r)[0]), known = (sets) => sets.filter(Boolean).reverse();
        const steps = rounds.map((_, r) => ({ out: [...known(order.slice(0, r)), ...known(order.slice(r + 1))], back: [], held: null }));
        return { copy, single: true, first: tables[0], last: tables[0], steps, most: Math.max(...steps.map((x) => x.out.length)) };
      }
      const nextUse = (set, r) => { while (++r <= last) if (on(copy, r).includes(set)) return r; return Infinity; };
      const queue = (sets, r) => [...sets].sort((x, y) => nextUse(y, r) - nextUse(x, r) || y - x);
      const inOrder = (sets, r) => sets.every((x, i) => !i || nextUse(sets[i - 1], r) <= nextUse(x, r));
      let reversed = false;
      const across = (sets, r) => {
        const turned = [...sets].reverse();
        if (inOrder(sets, r)) return turned;   // `out` has its top last
        if (!inOrder(turned, r)) throw new Error("Collected boards are needed out of order");
        reversed = true;
        return sets;
      };
      const drawn = (r) => on(copy, r).filter((x) => !on(copy, r - 1).includes(x));
      let out = queue(groups.filter((x) => !on(copy, 0).includes(x)), 0), back = [];
      const steps = [{ out, back, held: null }];
      for (let r = 1; r <= last; r++) {
        const taken = drawn(r);
        if (taken.some((x) => !out.includes(x))) throw new Error("Boards needed before they are distributed");
        out = out.filter((x) => !taken.includes(x));
        back = back.concat(on(copy, r - 1).filter((x) => !on(copy, r).includes(x)));
        let held = null;
        if (!out.length && back.length && range(r + 1, last).some((k) => drawn(k).length)) { held = back; out = across(back, r); back = []; }
        steps.push({ out, back, held });
      }
      return { copy, reversed, first: tables[0], last: tables[tables.length - 1], steps, most: Math.max(...steps.map((x) => Math.max(x.out.length, x.back.length, (x.held || []).length))) };
    }).filter((p) => p.most);
  }

  /* Boards waiting beside a Howell, in as few piles as let every board come off the top and go back
     underneath. waiting[copy][r] lists the piles in round index r, each with its top first. */
  function waiting(rounds, stock) {
    const last = rounds.length - 1;
    return stock.map((groups, copy) => {
      const on = (set, r) => rounds[r].some((c) => c.copy === copy && c.set === set);
      const nextUse = (set, r) => { while (++r <= last) if (on(set, r)) return r; return Infinity; };
      const end = (q) => (q.length ? q[q.length - 1].until : 0);
      const queues = [];
      return rounds.map((_, r) => {
        queues.forEach((q) => { while (q.length && q[0].until === r) q.shift(); });
        groups.filter((set) => !on(set, r) && (!r || on(set, r - 1))).map((set) => ({ set, until: nextUse(set, r) }))
          .sort((x, y) => x.until - y.until || x.set - y.set).forEach((x) => {
            const fit = queues.filter((q) => end(q) <= x.until).sort((p, q) => end(q) - end(p))[0];
            if (fit) fit.push(x); else queues.push([x]);
          });
        return queues.map((q) => q.map((x) => x.set));
      });
    });
  }

  function mitchell(T, rounds, boards) {
    const [R, per] = rounds ? [rounds, boards] : T <= 4 ? [3, 8] : T <= 6 ? [5, 5] : T <= 8 ? [6, 4] : T <= 12 ? [8, 3] : [12, 2];
    const skip = T % 2 === 0 ? T / 2 : 0;
    return {
      name: skip ? "Skip Mitchell" : "Mitchell", code: "M", per, winners: 2,
      rounds: rotate(T, R, ewSeats(T), stops(range(1, T)), skip, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round" +
        (skip && R > skip ? `, but skip after round ${skip}.` : "."),
      boards: `Down one table. Table 1 sends its boards to table ${T}.`
    };
  }

  /* The relay and bye-stand schedule, with the room split into two equal groups.
     Tables 1 and T still play the same boards, but from different sets, and each
     group's boards run in one unbroken line, so no bye-stand is needed. */
  function relay(T) {
    const h = T / 2;
    return {
      name: "Relay and bye-stand Mitchell", code: "RM", per: 24 / T, winners: 2, piles: true, copyOf: (t) => (t <= h ? 0 : 1),
      rounds: rotate(T, T, ewSeats(T), stops([[1, T], ...range(2, h), null, ...range(h + 1, T - 1)]), 0, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round.",
      boards: halves(T) + " The side tables take the place of the relay and the bye-stand."
    };
  }

  /* Six and a half tables: the 6-table relay with each round split into two halves, and pair 13
     roving. It takes the N-S seat in even rounds and the E-W seat in odd ones, spending a pair of
     rounds at each table on `path`, so nobody sits out for more than one half. This path never repeats
     a board and gives the most even comparison. The rover meets one pair twice, on different boards;
     that can't be avoided. */
  function twoWayRover() {
    const base = oneWinner(6, relay(6)), rover = "13", path = [6, 1, 3, 5, 2, 4], sitsOut = [rover];
    const rounds = range(0, 11).map((r) => base.rounds[r >> 1].map((c, i) => {
      const half = r % 2, seat = half ? "ns" : "ew";
      const cell = { ns: c.ns, ew: c.ew, set: 2 * c.set - 1 + half, rest: 2 * c.set - half };
      if (r && path[r >> 1] === i + 1) { sitsOut[r] = cell[seat]; cell[seat] = rover; }
      return cell;
    }));
    return {
      name: "Two-Way Rover Mitchell", code: "TR", per: 2, winners: 1, switchFrom: 10, piles: true, copyOf: base.copyOf,
      halfSize: true, latePair: rover, sitsOut, rounds,
      pairs: "Pairs 1-6 sit N-S and stay put. Pairs 7-12 play two rounds at a table, then go up one table. Pair 13 roves: it sits out round 1, " +
        `then takes the N-S seat in even rounds and the E-W seat in odd rounds, at tables ${path.join(", ")}. ` +
        "Whoever has that seat sits out for the round, then carries on as if they had played.",
      boards: "Each table keeps four boards for two rounds and plays two in each. " + base.boards
    };
  }

  const hesitationPairs = (T) => `N-S pairs stay put, except at table ${T}. E-W pairs go up one table. From E-W at table ${T}, ` +
    "sit N-S at the same table for one round, then go to E-W at table 1.";

  function hesitation(T) {
    const h = (T - 1) / 2;
    return {
      name: "Hesitation Mitchell", code: "HM", per: 24 / (T + 1), winners: 1, pivots: [T], stands: [{ after: h, index: h }],
      rounds: rotate(T, T + 1, [...ewSeats(T), T + "N"], stops([...range(1, h), null, ...range(h + 1, T)])),
      pairs: hesitationPairs(T),
      boards: `Down one table, resting on a bye-stand between tables ${h} and ${h + 1}. Table 1 sends its boards to table ${T}.`
    };
  }

  /* Eight tables, nine rounds. Tables 1 and 8 play the same boards, and two groups would rest between
     tables 4 and 5. With a second set the room splits in half, each half running in one unbroken line. */
  function splitHesitation() {
    return {
      name: "Hesitation Mitchell", code: "HM", per: 3, winners: 1, pivots: [8], piles: true, copyOf: (t) => (t <= 4 ? 0 : 1),
      rounds: rotate(8, 9, [...ewSeats(8), "8N"], stops([[1, 8], 2, 3, 4, null, null, 5, 6, 7])),
      pairs: hesitationPairs(8), boards: halves(8)
    };
  }

  function doubleHesitation() {
    return {
      name: "Double Hesitation Mitchell", code: "DH", per: 3, winners: 1, pivots: [2, 6], stands: [{ after: 4, index: 4 }, { after: 6, index: 7 }],
      rounds: rotate(6, 8, [...ewSeats(6), "2N", "6N"], stops([1, 2, 3, 4, null, 5, 6, null])),
      pairs: "N-S pairs stay put, except at tables 2 and 6. E-W pairs go up one table. " +
        "From E-W at table 6, go to N-S at table 2, then N-S at table 6, then E-W at table 1.",
      boards: "Down one stop. There are two bye-stands, between tables 4 and 5 and between tables 6 and 1."
    };
  }

  /* The same idea with 11 or 12 tables and two rounds more than tables. `pivots` are in the order a pair
     visits them, and `after` names the tables that the two resting groups follow. */
  function longHesitation(T) {
    const [pivots, after] = T === 11 ? [[9, 11], [4, 4]] : [[1, 3], [1, 8]];
    const order = range(1, T).flatMap((t) => [t, ...after.filter((a) => a === t).map(() => null)]);
    const byes = order.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0);
    return {
      name: "Double Hesitation Mitchell", code: "DH", per: 2, winners: 1, pivots, stands: after.map((a, k) => ({ after: a, index: byes[k] })),
      rounds: rotate(T, T + 2, [...ewSeats(T), ...pivots.map((t) => t + "N")], stops(order)),
      pairs: `N-S pairs stay put, except at tables ${pivots.join(" and ")}. E-W pairs go up one table. ` +
        `From E-W at table ${T}, go to N-S at table ${pivots[0]}, then N-S at table ${pivots[1]}, then E-W at table 1.`,
      boards: "Down one stop. There are two bye-stands, " + (after[0] === after[1] ? `both between tables ${after[0]} and ${after[0] + 1}. Boards rest on one and then the other.` :
        `between ${after.map((a) => `tables ${a} and ${a + 1}`).join(" and between ")}.`) + ` Table 1 sends its boards to table ${T}.`
    };
  }

  /* Hesitation Bowman (one table more than rounds) and
     Hesitation Appendix Web (three or more extra tables). */
  function pivot(T, R) {
    const a = (T - R - 1) / 2;
    const n = R + a;
    return {
      name: a ? "Hesitation Appendix Web" : "Hesitation Bowman", code: a ? "HW" : "HB", per: 24 / R, winners: 1, pivots: [R],
      piles: true, copyOf: (t) => (t <= R ? 0 : t <= n ? 1 : a ? 2 : 1),
      rounds: rotate(T, R, [...ewSeats(T), R + "N"],
        (t, r) => (t <= n ? mod(t - 1 + r, R) : mod(R - 2 + (T - t) - r, R)) + 1, R / 2),
      pairs: `N-S pairs stay put, except at table ${R}. E-W pairs go up one table. From E-W at table ${T}, ` +
        `go to N-S at table ${R}, then E-W at table 1. After round ${R / 2}, skip.`,
      boards: [`Tables 1-${R} have set A. Boards go down one table, and table 1 sends its boards to table ${R}.`,
        a ? between(R + 1, n, "B") : "", between(n + 1, T, a ? "C" : "B"), a ? REFILL : ""].filter(Boolean).join(" ")
    };
  }

  function web(T, R, per = 24 / R) {
    const h = T / 2, skip = R % 2 ? 0 : R / 2;
    return {
      name: "Web", code: "W", per, winners: 2, piles: true, copyOf: (t) => (t <= h ? 0 : 1),
      rounds: rotate(T, R, ewSeats(T), (t, r) => (t <= h ? mod(t - 1 + r, R) : mod(T - t - 1 - r, R)) + 1, skip, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round" + (skip ? `, but skip after round ${skip}.` : "."),
      boards: halves(T)
    };
  }

  /* A Web for an odd number of tables and of rounds. Tables 1 to R have set A. The next few take the
     groups in rising order and the last few in falling order, all from set B. Where both would need a
     group at once, the last few use the copy of it in set C. At 19 tables, group 2 is the other way round in
     the last two rounds, or the collected boards would not come back in order.
     `empty`: nobody needs boards at table T. */
  function oddWeb(T, R, per, empty) {
    const n = R + (T - R) / 2, top = empty ? T - 1 : T;
    const setAt = (t, r) => (t <= n ? mod(t - 1 + r, R) : mod(R - 1 + T - t - r, R)) + 1;
    const spare = new Set(range(0, R - 1).flatMap((r) => range(n + 1, top).map((t) => setAt(t, r)).filter((set) => range(R + 1, n).some((t) => setAt(t, r) === set))));
    const some = [...spare].sort((a, b) => a - b), named = some.map((s) => `${(s - 1) * per + 1}-${s * per}`);
    const rising = range(R + 1, n), falling = range(n + 1, T), tables = (x) => (x.length > 1 ? `Tables ${x[0]}-${x[x.length - 1]} take` : `Table ${x[0]} takes`);
    return {
      name: "Web", code: "W", per, winners: 2, piles: true, copyOf: (t, r, set) => (t <= R ? 0 : spare.has(set) && (t > n) !== (T - R === 6 && set === 2 && r >= R - 2) ? 2 : 1),
      rounds: rotate(T, R, ewSeats(T), setAt, 0, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round.",
      boards: `Tables 1-${R} have set A. Boards go down one table, and table 1 sends its boards to table ${R}. ` +
        (empty ? between(R + 1, n, "B") : `${tables(rising)} the board groups in rising order and ${tables(falling).replace("T", "t")} them in falling order, from set B. ` +
          `They take new boards from the distributing table and put used ones on the collecting table. ${REFILL} ` +
          `Both groups need boards ${named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named[named.length - 1]}` : named[0]} at the same time, so ${falling.length > 1 ? `tables ${falling[0]}-${T} use` : `table ${T} uses`} the ones from set C.` +
          (T - R === 6 ? ` Boards ${named[1]} are the exception in the last two rounds: tables ${falling[0]}-${T} use set B and table ${n} uses set C.` : ""))
    };
  }

  function bowman(T) {
    const R = T - 2;
    const skip = R % 2 === 0 ? R / 2 : 0;
    return {
      name: "Bowman", code: "B", per: { 5: 5, 6: 4, 8: 3, 12: 2 }[R], winners: 2,
      piles: true, copyOf: (t) => (t <= R ? 0 : t === T || R % 2 === 0 ? 1 : 2),
      rounds: rotate(T, R, ewSeats(T),
        (t, r) => (t <= R ? mod(t - 1 + r, R) : t === T - 1 ? r : R - 1 - r) + 1, skip, true),
      pairs: "N-S pairs stay put. E-W pairs go up one table each round" + (skip ? `, but skip after round ${skip}.` : "."),
      boards: `Tables 1-${R} have set A. Boards go down one table, and table 1 sends its boards to table ${R}. ` +
        `Table ${T - 1} takes the board groups in rising order from ${R % 2 ? "set C" : "set B"}. Table ${T} takes them in falling order from set B. ` +
        (R % 2 ? "Each takes new boards from its own side table and puts used ones back there." :
          `They take new boards from a distributing table and put used ones on a collecting table. ${REFILL}`)
    };
  }

  function howell(T) {
    const table = HOWELL[T];
    const still = { 3: [6], 4: [7, 8], 5: [9, 10] }[T];
    return {
      stays: still.length,
      name: T === 3 ? "Howell" : "Three-quarter Howell", code: "HX", per: { 3: 5, 4: 4, 5: 3 }[T], winners: 1,
      copyOf: T === 3 ? (t, r) => (r === 1 ? t - 1 : 0) : null,
      rounds: table[0].map((_, r) => table.map((row) => ({ ns: String(row[r][0]), ew: String(row[r][1]), set: row[r][2] }))),
      pairs: `${still.length > 1 ? `Pairs ${still.join(" and ")} stay` : `Pair ${still[0]} stays`} put. ` +
        (T === 4 ? "Everyone else moves as shown under each table." :
          `Everyone else follows the pair numbered one lower to the table it just left, and pair 1 follows pair ${2 * T - still.length}. ` +
          "The direction can change, so sit as shown."),
      boards: T === 3 ? "In round 2 every table plays the same boards, so each has its own copy. Otherwise use the boards shown at each table." :
        "Boards do not move in a fixed pattern. Use the boards shown at each table."
    };
  }

  function shortHowell() {
    return {
      name: "Three-quarter Howell", code: "HX", per: 7, winners: 1, stays: 1,
      rounds: range(0, 3).map((r) => HOWELL_4_ROUNDS.map((row) => ({ ns: String(row[r][0]), ew: String(row[r][1]), set: row[r][2] }))),
      pairs: "Pair 1 stays put. Everyone else moves as shown under each table.",
      boards: "Boards do not move in a fixed pattern. Use the boards shown at each table."
    };
  }

  function cyclicHowell(T, R, per) {
    const on = (pair, r) => String(pair > R ? pair : mod(pair - 1 + r, R) + 1);
    return {
      name: 2 * T - R > 1 ? "Three-quarter Howell" : "Howell", code: "HX", per, winners: 1, stays: 2 * T - R,
      rounds: range(0, R - 1).map((r) => CYCLIC[T].map(([ns, ew, set]) => ({ ns: on(ns, r), ew: on(ew, r), set: mod(set - 1 + r, R) + 1 }))),
      pairs: staying(R, 2 * T) + `Everyone else follows the pair numbered one lower to the table it just left, and pair 1 follows pair ${R}. ` +
        "The direction can change, so sit as shown.",
      boards: "Each round, every table plays the next higher board group, and the first group follows the last. Used boards go to the side table or to the table that needs them next."
    };
  }
  // Names the stationary pairs of a Howell: the ones numbered above `R`, up to `last`.
  const staying = (R, last) => (last > R + 1 ? `Pairs ${last > R + 2 ? `${R + 1}-${last}` : `${R + 1} and ${last}`} stay put. ` : last > R ? `Pair ${last} stays put. ` : "");

  function recommended(T) {
    if (T <= 5) return howell(T);
    if (T === 6) return doubleHesitation();
    if (T === 7 || T === 11) return hesitation(T);
    if (T === 8 || T === 12) return relay(T);
    if (T === 10) return web(10, 8);
    if (T % 2 === 0) return web(T, 12);
    return pivot(T, T === 9 ? 8 : 12);
  }

  /* One-winner form of a two-winner movement: the same seats and boards, with every
     pair numbered in one field and the arrows switched for about one board in eight:
     the last round, or the last two when there are 12 or more. */
  function oneWinner(T, m) {
    const number = (pair) => String(Number(pair.slice(4)) + (pair.startsWith("E-W") ? T : 0));
    return Object.assign({}, m, {
      name: "One-winner " + m.name, suffix: "-S", winners: 1, switchFrom: m.rounds.length - (m.rounds.length > 11 ? 2 : 1),
      rounds: m.rounds.map((round) => round.map((c) => ({ ns: number(c.ns), ew: number(c.ew), set: c.set }))),
      pairs: m.pairs.replace("N-S pairs stay put", `Pairs 1-${T} sit N-S and stay put`).replace("E-W pairs", `Pairs ${T + 1}-${2 * T}`)
    });
  }

  /* A half-table: one stationary N-S pair is missing, so whoever comes to its table sits out.
     Nobody sits out twice. Leaving the right table empty also saves a set of boards where that
     table had its own supply (`own`); elsewhere boards still rest there on their way round. */
  function withHalfTable(T, m) {
    // The last stationary pair of a Howell, or the last table that isn't a pivot.
    const table = m.code === "HX" ? m.stays : /^(DH|HM)$/.test(m.code) ? range(1, T).filter((t) => !m.pivots.includes(t)).pop() : T;
    const extra = {};
    const down = (R) => `Down one table. Table 1 sends its boards to table ${R}.`;
    const R = m.rounds.length;
    let own = true;
    if (m.code === "HX") Object.assign(extra, { pairs: m.pairs.replace(/^Pairs? .*? put\. /, staying(2 * T - m.stays, 2 * T - 1)) });
    else if (m.code === "RM") Object.assign(extra, { piles: false, copyOf: null, stands: [{ after: T / 2, index: T / 2 }],
      boards: `Down one table, resting on a bye-stand between tables ${T / 2} and ${T / 2 + 1}. Table 1 sends its boards to table ${T - 1}.` });
    else if (m.code === "HB") Object.assign(extra, { piles: false, copyOf: null, boards: down(R) });
    else if (m.code === "W" && T % 2 && T - R === 2) Object.assign(extra, oddWeb(T, R, m.per, true), { rounds: m.rounds, name: m.name, winners: m.winners,
      pairs: m.pairs });
    else if (m.code === "B" || (m.code === "HW" && T === R + 3)) Object.assign(extra, { copyOf: (t) => (t <= R ? 0 : 1),
      boards: `Tables 1-${R} have set A. Boards go down one table, and table 1 sends its boards to table ${R}. ` + (T - R === 2 ?
        `Table ${T - 1} takes the board groups in rising order from set B. It takes new boards from its side table and puts used ones back there.` :
        `Tables ${R + 1} and ${T - 1} share set B: table ${R + 1} takes the board groups in rising order and table ${T - 1} in falling order. They take new boards from the distributing table and put used ones on the collecting table. ` + REFILL) });
    else own = false;
    const missing = m.rounds[0][table - 1].ns;
    return Object.assign({}, m, extra, {
      half: { table, missing }, halfSize: true,
      rounds: own ? m.rounds.map((round) => round.map((c, i) => (i === table - 1 ? Object.assign({}, c, { copy: -1 }) : c))) : m.rounds,
      pairs: (extra.pairs || m.pairs).replace(`Pairs 1-${T} sit`, `Pairs 1-${T - 1} sit`) + ` Whoever comes to table ${table} sits out that round, then moves on as usual.`,
      boards: (extra.boards || m.boards) + (own ? ` Table ${table} needs no boards.` : ` Boards still stop at table ${table}, but nobody plays them there.`)
    });
  }

  function describe(T, m, isPick) {
    const R = m.rounds.length;
    const copyOf = m.copyOf || (() => 0);
    m.rounds.forEach((round, r) => round.forEach((c, i) => { if (c.copy !== -1) c.copy = copyOf(i + 1, r, c.set); }));
    const sets = new Set();
    const stock = [];   // stock[copy] = board groups needed from that set
    const opponents = {};
    let sitsOut = m.sitsOut || null;
    m.rounds.forEach((round) => {
      round.forEach((c, i) => {
        if (m.half && m.half.table === i + 1) { (sitsOut = sitsOut || []).push(c.ew); if (c.copy < 0) return; }
        [c.set, c.rest].filter(Boolean).forEach((set) => {
          sets.add(set);
          (stock[c.copy] = stock[c.copy] || new Set()).add(set);
        });
        if (m.half && m.half.table === i + 1) return;
        (opponents[c.ns] = opponents[c.ns] || new Set()).add(c.ew);
        (opponents[c.ew] = opponents[c.ew] || new Set()).add(c.ns);
      });
    });
    const side = m.piles ? piles(m.rounds, stock.map((used) => [...used])) : [];
    const moving = side.filter((s) => s.steps.some((x) => x.held)), turning = moving.filter((s) => s.reversed);
    // Arrows are switched from round index `switchFrom` on, except at `pivots`.
    return Object.assign({ pivots: [], switchFrom: m.pivots ? R - 1 : null, stands: [] }, m, {
      // ACBLscore file: type, tables, rounds, and -S when the arrows are switched. At most 8 characters.
      file: m.code + [T, R].map((n) => String(n).padStart(2, "0")).join("") + (m.suffix || ""),
      // The same movement with a late pair: ends in L.
      lateFile: m.code + [T, R].map((n) => String(n).padStart(2, "0")).join("") + (m.suffix ? "SL" : "L"),
      // Boards per round ACBLscore 8.33 suggests, where that is wrong. Seen when loading each file.
      suggests: m.code === "M" && T <= 4 ? 9 : m.code === "M" && T >= 19 ? 1 : null,
      // ACBLscore 8.33 comes with these four, seat for seat and under the same names: the boards in play it lists for its own file.
      acblLists: m.code === "W" && !m.suffix && { "11-9": 33, "15-13": 30, "17-13": 26, "19-13": 26 }[`${T}-${R}`] || null,
      // Tables for four strong pairs each way, where the rounds leave out so many opponents that seating matters.
      // In the 15-table Hesitation Appendix Web, spreading them out is no more even.
      seeds: T - R >= (m.code === "HW" ? 5 : 3) && /^(M|W|HW)$/.test(m.code) ? [0, 1, 2, 3].map((i) => 1 + Math.round(i * T / 4)) : null,
      tables: T, isPick, copies: stock.length,
      side, waiting: side.length || (m.stands && m.stands.length) ? [] : waiting(m.rounds, stock.map((used) => [...used])),
      boards: turning.length ? m.boards.replace(REFILL, `${REFILL} ${turning.length < moving.length ? `For set ${"ABC"[turning[0].copy]}, move` : "Move"} ${TURN}`) : m.boards,
      stock: stock.map((used) => [...used].sort((a, b) => a - b)),
      played: R * m.per, inPlay: sets.size * m.per, setCount: sets.size,
      met: opponents[m.rounds[0][0].ew].size, sitsOut,
      metRange: [Math.min, Math.max].map((f) => f(...Object.keys(opponents).filter((p) => p !== m.latePair).map((p) => opponents[p].size))),
      metLate: m.latePair ? opponents[m.latePair].size : null,
      field: m.winners === 2 ? T : 2 * T - 1
    });
  }

  /* What ACBL recommends for each size, from its RecommendedMovements.pdf: [our file for its choice within the
     game's board range, or "", and why we recommend something else]. Sizes where the two agree have no note. */
  const SPLIT = (a, b) => `ACBL prefers two sections, ${a === b ? `each with ${a} tables` : `with ${a} and ${b} tables`}, over one Mitchell.`;
  const ONE_SECTION = (n) => `The Web keeps the game in one section, and every pair plays the same ${n} boards.`;
  const SHORT_WEB = "ACBL also lists a Web with 13 rounds and 26 boards. Ours has 12 rounds, to keep the game at 24 boards, and";
  const NO_MARK = "No movement here is marked ACBL because this page shows only one-section games.";
  const ACBL = {
    club: {
      3: ["HX0305"], 5: ["HX0508"], 8: ["RM0808"], 12: ["RM1212"],
      3.5: ["", "ACBL prefers a 7-round Howell with 28 boards. Its 6-round Howell has 24, but tables 1 and 2 share boards every round. We recommend the Three-quarter Howell, also with 6 rounds, because it needs no sharing."],
      4: ["", "ACBL prefers a 7-round Howell with 28 or 21 boards. Its 6-round Howell has 24, but tables 1 and 2 share boards every round. We recommend the Three-quarter Howell, also with 6 rounds, because it needs no sharing."],
      4.5: ["HX0508", "ACBL prefers a 9-round Howell with 27 boards, so that every pair sits out once. Its second choice, with 8 rounds, keeps the game at 24 boards."],
      5.5: ["RM0606", "ACBL prefers a 9-round Howell with 27 boards, and also lists the bye-stand Mitchell with 24. We recommend the Double Hesitation Mitchell because it has one winner, and the sit-out is three boards instead of four."],
      6: ["RM0606", "For 24 boards, ACBL suggests a bye-stand Mitchell or an 8-round Howell. We recommend the Double Hesitation Mitchell because it has one winner and needs only one set of boards, with no sharing."],
      6.5: ["", "ACBL prefers a 13-round Howell, which can stop after 12 rounds and 24 boards. We recommend the Hesitation Mitchell because it has only 8 rounds, with simpler moves. The Howell is under Tournament."],
      7: ["", "ACBL prefers a 13-round Howell, which can stop after 12 rounds, but then each pair misses two of the 26 boards. We recommend the Hesitation Mitchell because it has only 8 rounds and every pair plays the same 24 boards. The Howell is under Tournament."],
      7.5: ["RM0808", "ACBL prefers a 13-round Howell with 26 boards, and also lists the bye-stand Mitchell. We recommend the Mitchell because it has only 8 rounds and stays at 24 boards."],
      8.5: ["M0908", "ACBL prefers a Mitchell, which has 27 boards and can stop after 8 rounds. Then pairs miss boards that others play. We recommend the Hesitation Bowman because all its boards fit in 8 rounds, and it has one winner."],
      9: ["M0908", "ACBL prefers a Mitchell, which has 27 boards and can stop after 8 rounds. Then each pair misses three boards. We recommend the Hesitation Bowman because every pair plays the same 24 boards, and it has one winner."],
      9.5: ["", "ACBL prefers a 9-round Mitchell with a rover pair and 27 boards. We recommend the Web because it stays at 24 boards, and no pair gets bumped."],
      10: ["M1008", "ACBL calls the Skip Mitchell the most common choice, but each pair misses six of its 30 boards when it stops after 8 rounds. We recommend the Web because every pair plays the same 24 boards. ACBL lists a 9-round Web too, for clubs with duplicated boards."],
      10.5: ["", "ACBL prefers a 9-round Appendix Mitchell with 27 boards, where tables 1 and 10 share boards. We recommend the Hesitation Mitchell because it stays at 24 boards and needs no sharing."],
      11: ["M1108", "ACBL says most clubs will want a Mitchell, with 9 rounds and 33 boards in play. It is listed here with 8 rounds, and each pair misses nine boards. We recommend the Hesitation Mitchell because every pair plays the same 24 boards, with only one set."],
      11.5: ["RM1212", "ACBL prefers a 10-round Appendix Mitchell with 30 boards. Its second choice, the bye-stand Mitchell, stays at 24."],
      12.5: ["M1312", "ACBL prefers a Mitchell, which has 26 boards and can stop after 12 rounds. Then pairs miss boards that others play. We recommend the Hesitation Bowman because all its boards fit in 12 rounds, and it has one winner."],
      13: ["M1312", "ACBL calls 13 tables perfect for a Mitchell, and with all 26 boards we agree: see Tournament. It can stop after 12 rounds, but then each pair misses two boards. We recommend the Hesitation Bowman because every pair plays the same 24 boards, and it has one winner."],
      13.5: ["", `ACBL prefers a 14-round bye-stand Mitchell with 28 boards. ${SHORT_WEB} only the sit-out costs a pair any boards.`],
      14: ["M1412", `ACBL calls the Skip Mitchell the most common choice, but each pair misses four of its 28 boards when it stops after 12 rounds. ${SHORT_WEB} every pair plays the same ones.`],
      14.5: ["", "ACBL prefers a 13-round Appendix Mitchell with 26 boards, where tables 1 and 13 share boards. We recommend the Hesitation Appendix Web because it stays at 24 boards and needs no sharing."],
      15: ["M1512", "ACBL says most clubs will want a Mitchell, with 13 rounds and 30 boards in play. It is listed here with 12 rounds, and each pair misses six boards. We recommend the Hesitation Appendix Web because every pair plays the same 24 boards, and it has one winner."],
      15.5: ["", `ACBL names a 15-table Mitchell with a rover pair as a common choice, but pairs miss at least four boards. ${SHORT_WEB} only the sit-out costs a pair any boards.`],
      16: ["", `${SPLIT("8", "8")} ${NO_MARK} ${SHORT_WEB} it needs no split.`],
      16.5: ["", `${SPLIT("8", "8½")} ${NO_MARK} We recommend the Hesitation Appendix Web because it keeps the game in one section, with one winner.`],
      17: ["", `${SPLIT("8", "9")} ${NO_MARK} We recommend the Hesitation Appendix Web because it keeps the game in one section, with one winner, and every pair plays the same 24 boards.`],
      17.5: ["", `${SPLIT("9", "8½")} ${NO_MARK} The Web keeps the game in one section with 24 boards.`],
      18: ["", `${SPLIT("9", "9")} ${NO_MARK} ${SHORT_WEB} it needs no split.`],
      19: ["", `ACBL calls two sections of 10 and 9 tables more common than one. ${NO_MARK} We recommend the Hesitation Appendix Web because it keeps the game in one section, with one winner, and every pair plays the same 24 boards.`],
      20: ["", `ACBL calls two sections of 10 tables the most common choice. ${NO_MARK} ${SHORT_WEB} it needs no split.`]
    },
    tournament: {
      3.5: ["HX0407"], 4: ["HX0407"], 4.5: ["HX0509"], 5: ["HX0509"], 5.5: ["HX0609"], 6: ["HX0609"], 6.5: ["HX0713"], 7: ["HX0713"],
      8.5: ["M0909"], 9: ["M0909"], 12: ["W1209"], 12.5: ["M1313"], 13: ["M1313"],
      3: ["", "ACBL calls a 5-round Howell with 25 boards the only reasonable choice. It is under Club. We recommend the Three-quarter Howell here because it reaches 28 boards and needs no sharing, though each pair misses one of the others."],
      7.5: ["HX0813", "ACBL prefers a 13-round Howell. We recommend the Hesitation Mitchell because it has only 9 rounds, with simpler moves, but it needs two sets of boards."],
      8: ["HX0813", "ACBL prefers a bye-stand Mitchell with 24 boards, which is under Club, or a 13-round Howell for one winner. We recommend the Hesitation Mitchell because it has one winner in only 9 rounds, but it needs two sets of boards."],
      9.5: ["", "ACBL prefers a 9-round Mitchell with a rover pair. We recommend the Web because no pair gets bumped, and only the sit-out costs a pair any boards."],
      10: ["W1009", `ACBL calls a Skip Mitchell with 30 boards the most common choice, and lists the Web for clubs with duplicated boards. We recommend it because every pair plays the same 27 boards.`],
      10.5: ["", "ACBL prefers a 9-round Appendix Mitchell, where tables 1 and 10 share boards. We recommend the Web because it needs no sharing."],
      11: ["W1109", "ACBL says most clubs will want a Mitchell with 33 boards in play, where each pair misses six. It lists the Web for clubs with duplicated boards. We recommend it because every pair plays the same 27 boards."],
      11.5: ["", "ACBL prefers a 10-round Appendix Mitchell with 30 boards, or a bye-stand Mitchell with 24, which is under Club. We recommend the Web because it has 27 boards."],
      13.5: ["W1413", "ACBL prefers a bye-stand Mitchell with 28 boards if the players can manage 14 rounds. It also lists the Web, which has 13."],
      14: ["W1413", "ACBL calls a Skip Mitchell with 28 boards in play the most common choice, but each pair misses two. It lists the Web for clubs with duplicated boards. We recommend it because every pair plays the same 26 boards."],
      14.5: ["", "ACBL prefers a 13-round Appendix Mitchell, where tables 1 and 13 share boards. We recommend the Web because it needs no sharing."],
      15: ["W1513", "ACBL says most clubs will want a Mitchell with 30 boards in play, where each pair misses four. It lists the Web for clubs with duplicated boards. We recommend it because every pair plays the same 26 boards."],
      15.5: ["W1613", "ACBL names a 15-table Mitchell with a rover pair as a common choice, but pairs miss at least four boards. It lists the Web for clubs with duplicated boards, and there only the sit-out costs a pair any boards."],
      16: ["W1613", `${SPLIT("8", "8")} It lists the Web for clubs with duplicated boards. ${ONE_SECTION(26)}`],
      16.5: ["", `${SPLIT("8", "8½")} The Web keeps the game in one section.`],
      17: ["W1713", `${SPLIT("8", "9")} It also lists the Web. ${ONE_SECTION(26)}`],
      17.5: ["", `${SPLIT("9", "8½")} The Web keeps the game in one section.`],
      18: ["W1813", `${SPLIT("9", "9")} It lists the Web for clubs with duplicated boards. ${ONE_SECTION(26)}`],
      19: ["W1913", `ACBL calls two sections of 10 and 9 tables more common, and also lists the Web. ${ONE_SECTION(26)}`],
      20: ["W2013", `ACBL calls two sections of 10 tables the most common choice, and lists the Web for clubs with duplicated boards. ${ONE_SECTION(26)}`]
    }
  };
  // For 18½ and up, ACBL says to use the next full size with a sit-out.
  const acbl = (size, game = "club") => { const [file, note = ""] = ACBL[game][size > 18 ? Math.ceil(size) : size]; return { file, note: size % 1 ? note.replace(/,? and every pair plays the same \d+ boards/, "") : note }; };

  // A half size, such as 8.5, gives the same movements as the next full size with one pair missing.
  // 6.5 also has the two-way rover, which is six tables and one extra pair.
  function movementsFor(size, game = "club") {
    const T = Math.ceil(size), fit = (m) => (size < T ? withHalfTable(T, m) : m);
    const list = game === "tournament" ? tournament(T) : club(T);
    return list.flatMap((m, i) => [describe(T, fit(m), i === 0), ...(m.winners === 2 ? [describe(T, fit(oneWinner(T, m)), false)] : [])])
      .flatMap((m) => (size === 6.5 && m.isPick && game === "club" ? [m, describe(6, twoWayRover(), false)] : [m]));
  }

  function club(T) {
    const list = [recommended(T)];
    if (T === 6) list.push(relay(6));
    if (T === 12 || T === 14) list.push(web(T, 8));
    if ([7, 8, 10, 14].includes(T)) list.push(bowman(T));
    list.push(mitchell(T));
    return list;
  }

  // 26 to 28 boards, the recommended movement first. Every pair plays every board.
  function tournament(T) {
    const [R, per] = T < 13 ? [9, 3] : [13, 2];
    if (T === 3) return [shortHowell()];
    if (T === 4) return [cyclicHowell(4, 7, 4)];
    if (T <= 6) return [cyclicHowell(T, 9, 3)];
    if (T === 7) return [cyclicHowell(7, 13, 2), mitchell(7, 7, 4)];
    if (T === 8) return [splitHesitation(), cyclicHowell(8, 13, 2)];
    if (T === R) return [mitchell(T, R, per)];
    return [T % 2 ? oddWeb(T, R, per) : web(T, R, per), ...(T === 11 || T === 12 ? [longHesitation(T)] : [])];
  }

  /* The same movement with a late pair added as a rover. It sits out round 1, then takes one
     seat a round; the pair whose seat it takes sits out that round and rejoins its own route.
     It never repeats a board or an opponent, and nobody sits out twice. Returns null if that
     cannot be done. The rover takes N-S seats, so stationary pairs are the ones interrupted;
     Howells may use either side, choosing the fewest changes of table. */
  function withLatePair(m) {
    if (m.halfSize) return null;
    if (m.late !== undefined) return m.late;
    const R = m.rounds.length, howell = m.code === "HX";
    const pair = m.winners === 2 ? `N-S ${m.tables + 1}` : String(2 * m.tables + 1);
    let best = null, fewest = Infinity;
    const search = (sides, r, path, walks) => {
      if (walks >= fewest) return;
      if (r === R) { best = path; fewest = howell ? walks : 0; return; }
      for (let i = 0; i < m.tables && (howell || !best); i++) for (const side of sides) {
        const c = m.rounds[r][i], sits = c[side], meets = side === "ns" ? c.ew : c.ns;
        if (path.some((x) => x.set === c.set || x.sits === sits || x.meets === meets)) continue;
        const last = path[path.length - 1];
        search(sides, r + 1, [...path, { i, side, sits, meets, set: c.set }], walks + (last && last.i !== i ? 1 : 0));
      }
    };
    if (!howell) search(["ns"], 1, [], 0);
    if (!best && m.winners === 1) search(["ns", "ew"], 1, [], 0);
    m.late = best && Object.assign({}, m, {
      latePair: pair, sitsOut: [pair, ...best.map((x) => x.sits)],
      rounds: m.rounds.map((round, r) => round.map((c, i) => r && best[r - 1].i === i ? Object.assign({}, c, { [best[r - 1].side]: pair }) : c))
    });
    return m.late;
  }

  const api = { movementsFor, withLatePair, acbl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Movements = api;
})(this);
