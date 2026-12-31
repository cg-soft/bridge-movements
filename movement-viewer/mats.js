/* Table mats: one portrait page per table, giving every round's pairs and boards,
   and where each of them goes next. `matsFor` works out the contents; `page` draws one.
   Guide cards: a ninth of a page for each moving pair, giving its seat, opponents and boards
   every round. `cardsFor` works out the contents; `sheets` draws them, nine to a page. */
(function (root) {
  "use strict";
  const DIRS = { ns: "N-S", ew: "E-W" };
  const number = (pair) => String(Number(pair.replace(/^\D+/, "")));
  const letter = (copy) => "ABC"[copy];
  const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

  function seat(m, r, pair) {
    const i = m.rounds[r].findIndex((c) => c.ns === pair || c.ew === pair);
    return i < 0 ? null : { table: i + 1, side: m.rounds[r][i].ns === pair ? "ns" : "ew" };
  }
  // Where a pair goes for round index r, said from the seat it is leaving.
  function goTo(m, r, pair, table, side) {
    const to = seat(m, r, pair);
    if (!to) return "sit out";
    if (to.table === table) return to.side === side ? "stay" : `${DIRS[to.side]} here`;
    return `table ${to.table}${to.side === side ? "" : ` ${DIRS[to.side]}`}`;
  }
  const boardText = (m, c) => (c.copy < 0 ? null : `${(c.set - 1) * m.per + 1}-${c.set * m.per}${m.copies > 1 ? ` ${letter(c.copy)}` : ""}`);
  const turned = (m, r, table) => m.switchFrom !== null && r >= m.switchFrom && !m.pivots.includes(table);
  const size = (m) => `${m.half ? `${m.tables - 1}½` : m.tables + (m.latePair ? "½" : "")} tables`;
  // The table using this stack in round index r, or the name of the place where it waits.
  function boardsAt(m, r, c, piles) {
    const i = m.rounds[r].findIndex((x) => x.copy === c.copy && (x.set === c.set || x.rest === c.set));
    if (i >= 0) return i + 1;
    if (m.side.some((s) => s.copy === c.copy && !s.single)) return piles + (m.copies > 1 ? ` ${letter(c.copy)}` : " table");
    return m.stands.length ? "bye-stand" : `side table${m.copies > 1 ? ` ${letter(c.copy)}` : ""}`;
  }

  // What the players on a side are told: where they go, then an exception if there is one.
  function summary(nexts) {
    const count = {};
    nexts.forEach((x) => { count[x] = (count[x] || 0) + 1; });
    const usual = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
    const odd = nexts.map((x, r) => (x === usual ? null : `After round ${r + 1}: ${x}`)).filter(Boolean);
    if (odd.length > 1 || (odd.length && nexts.length < 3)) return ["Next seat: see the chart"];
    const main = usual === "stay" ? "Stay here" : `Next: ${usual}`;
    return [main, ...odd];
  }

  function matsFor(m) {
    const last = m.rounds.length - 1;
    const mats = m.rounds[0].map((_, i) => {
      const table = i + 1, half = Boolean(m.half && m.half.table === table), notes = [], from = {};
      const rows = m.rounds.map((round, r) => {
        const c = round[i], none = c.copy < 0;
        const turn = !half && turned(m, r, table);
        if (r && !none) {
          const place = boardsAt(m, r - 1, c, "distributing");
          if (typeof place === "string") (from[place] = from[place] || []).push(r + 1);
        }
        const row = { ns: half ? null : number(c.ns), ew: number(c.ew), turn, next: null,
          boards: boardText(m, c) };
        if (r < last) {
          const to = none ? null : boardsAt(m, r + 1, c, "collecting");
          row.next = { ns: half ? null : goTo(m, r + 1, c.ns, table, "ns"), ew: goTo(m, r + 1, c.ew, table, "ew"),
            boards: to === table ? "stay" : typeof to === "number" ? `table ${to}` : to };
        }
        return row;
      });
      if (half) notes.push("Half-table: leave N-S empty. The E-W pair sits out the round, then moves on." + (rows[0].boards ? " Don’t play the boards here; just pass them on." : ""));
      if (m.rounds[0][i].rest) notes.push("Four boards stay here for two rounds: play two in each. After every even round, move all four together.");
      Object.entries(from).map(([place, rounds]) => [/ [ABC]$/.test(place) ? place.replace(/^distributing /, "distributing table ") : `the ${place}`, rounds]).forEach(([place, rounds]) => notes.push(rounds.length === last ? `Take new boards from ${place}.`
        : `Take the boards for round${rounds.length > 1 ? "s" : ""} ${list(rounds)} from ${place}.`));
      if (rows.some((x) => x.turn)) notes.push("Turn: turn the board a quarter turn to switch the arrows. Keep your seats. The pair sitting N-S plays the E-W cards.");
      return { title: `Table ${table}`, table, rows, notes,
        seats: { ns: half ? ["Leave empty"] : summary(rows.slice(0, last).map((x) => x.next.ns)), ew: summary(rows.slice(0, last).map((x) => x.next.ew)) } };
    });
    // With a late or roving pair, a half-table where one pair waits each round.
    if (m.latePair) mats.push({ title: "Half-table", table: null, notes: ["The pair shown sits out the round."], seats: null,
      rows: m.sitsOut.map((pair, r) => {
        const to = r < last && seat(m, r + 1, pair);
        return { out: number(pair), next: to ? { out: `table ${to.table} ${DIRS[to.side]}` } : null };
      }) });
    return mats;
  }

  // Every pair that changes seats, in number order, plus the late pair. Pairs that only lose
  // their seat to the late pair for a round are not moving pairs. Rounds that differ only in the
  // boards, with the first ones staying at the table, share a line.
  function cardsFor(m) {
    const pairs = [...new Set(m.rounds.flatMap((round) => round.flatMap((c) => [c.ns, c.ew])))].sort((a, b) => number(a) - number(b));
    const moving = pairs.filter((pair) => pair === m.latePair ||
      new Set(m.rounds.map((_, r) => seat(m, r, pair)).filter(Boolean).map((s) => s.table + s.side)).size > 1);
    return moving.map((pair) => ({ title: m.winners === 2 ? pair : `Pair ${pair}`,
      rows: m.rounds.map((round, r) => {
        const s = seat(m, r, pair), rounds = [r + 1];
        if (!s) return { rounds, table: null, sit: null, against: null, boards: null, turn: false };
        const c = round[s.table - 1], out = Boolean(m.half && m.half.table === s.table);
        return { rounds, set: c.set, rest: c.rest, copy: c.copy, table: String(s.table), sit: DIRS[s.side], against: out ? null : number(s.side === "ns" ? c.ew : c.ns),
          boards: out ? null : boardText(m, c), turn: !out && turned(m, r, s.table) };
      }).reduce((lines, row) => {
        const last = lines[lines.length - 1];
        if (last && row.rest && row.rest === last.set && ["table", "sit", "against", "turn"].every((k) => row[k] === last[k])) {
          last.rounds.push(row.rounds[0]);
          last.boards = boardText({ ...m, per: 2 * m.per }, { set: row.set / 2, copy: row.copy });
        } else lines.push(row);
        return lines;
      }, []) }));
  }

  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const turnMark = (row) => (row.turn ? [" ", el("small", { textContent: "turn" })] : []);
  // Lines may break before a direction, or before "table".
  const words = (text) => text.split(/ (?=N-S|E-W|table )/).flatMap((part, i) => [i ? " " : "", el("span", { className: "whole", textContent: part })]);

  function sheets(m) {
    const cards = cardsFor(m).map((card) => {
      const node = el("article", { className: "card" },
        el("header", {}, el("h2", { textContent: card.title }), el("p", {}, el("b", { textContent: size(m) }), m.name)),
        el("table", {},
          el("thead", {}, el("tr", {}, ...["Round", "Table", "Sit", "Against", "Boards"].map((h) => el("th", { textContent: h })))),
          el("tbody", {}, ...card.rows.map((row) => el("tr", {}, el("th", { className: "whole", textContent: row.rounds.join("-") }),
            ...(row.table === null ? [el("td", { colSpan: 4, textContent: "Sit out at the half-table" })]
              : [el("td", { className: "now", textContent: row.table }), el("td", { textContent: row.sit }),
                ...(row.against === null ? [el("td", { colSpan: 2, textContent: "Sit out" })]
                  : [el("td", { textContent: row.against }), el("td", { className: "whole" }, row.boards, ...turnMark(row))])]))))),
        ...(card.rows.some((row) => row.turn) ? [el("p", { className: "note", textContent: "Turn: turn the board a quarter turn. Keep your seats." })] : []));
      return node;
    });
    return Array.from({ length: Math.ceil(cards.length / 9) }, (_, i) => el("section", { className: "sheet" }, ...cards.slice(9 * i, 9 * i + 9)));
  }

  function page(m, mat) {
    const cols = mat.seats ? [["ns", "N-S"], ["ew", "E-W"], ["boards", "Boards"]] : [["out", "Pair"]];
    const dash = (x) => (x === null ? "–" : x);
    const chart = el("table", {},
      el("thead", {},
        el("tr", {}, el("th", { rowSpan: 2, textContent: "Round" }), ...cols.map(([, h]) => el("th", { rowSpan: 2, textContent: h })),
          el("th", { colSpan: cols.length, className: "next", textContent: "After the round, go to" })),
        el("tr", {}, ...cols.map(([, h], i) => el("th", { className: i ? "" : "next", textContent: h })))),
      el("tbody", {}, ...mat.rows.map((row, r) => el("tr", {}, el("th", { textContent: r + 1 }),
        ...cols.map(([k]) => el("td", { className: "now" }, el("span", { className: "whole" }, dash(row[k])), ...(k === "boards" ? turnMark(row) : []))),
        ...(row.next ? cols.map(([k], i) => el("td", { className: i ? "" : "next" }, ...words(dash(row.next[k]))))
          : [el("td", { colSpan: cols.length, className: "next", textContent: "End of the game" })])))));
    const middle = el("div", { className: "middle" },
      el("header", {}, el("h2", { textContent: mat.title }),
        el("p", {}, el("b", { textContent: `${size(m)}, ${m.name}` }), `${m.rounds.length} rounds of ${m.per} boards`)),
      chart, el("div", {}, ...mat.notes.map((text) => el("p", { className: "note", textContent: text }))));
    // Each side's words face the player sitting there.
    const sides = mat.seats ? [["North", "ns"], ["West", "ew"], ["East", "ew"], ["South", "ns"]].map(([name, k]) =>
      el("p", { className: `seat ${name.toLowerCase()}` }, el("span", {}, el("b", { textContent: name }), mat.seats[k][0]),
        ...mat.seats[k].slice(1).map((text) => el("small", { textContent: text })))) : [];
    return el("section", { className: "mat" }, ...sides, middle);
  }

  const api = { matsFor, page, cardsFor, sheets };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Mats = api;
})(this);
