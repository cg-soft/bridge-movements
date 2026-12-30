(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const state = { tables: 10, options: [], pick: 0, round: 0, pair: null };

  function el(tag, props, ...kids) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids.filter((k) => k !== null && k !== ""));
    return node;
  }
  const movement = () => state.options[state.pick];
  const boardRange = (m, set) => `${(set - 1) * m.per + 1}-${set * m.per}`;
  const label = (m, pair) => (m.winners === 2 ? pair : `Pair ${pair}`);
  const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

  function seatOf(m, r, pair) {
    const i = m.rounds[r].findIndex((c) => c.ns === pair || c.ew === pair);
    return { table: i + 1, dir: m.rounds[r][i].ns === pair ? "N-S" : "E-W" };
  }
  const switched = (m, r, table) => Boolean(m.pivots) && r === m.rounds.length - 1 && !m.pivots.includes(table);

  function setTables(n) {
    state.tables = n;
    state.options = Movements.movementsFor(n);
    $("movement").replaceChildren(...state.options.map((m, i) =>
      new Option(m.name + (m.isPick && state.options.length > 1 ? " (recommended)" : ""), i)));
    setMovement(0);
  }
  function setMovement(i) {
    state.pick = i; state.round = 0; state.pair = null;
    $("movement").value = i;
    const m = movement();
    $("facts").textContent = `${m.rounds.length} rounds of ${m.per} boards. Each pair plays ${m.played} boards` +
      (m.inPlay > m.played ? `, out of ${m.inPlay} in play.` : ".");
    $("rounds").replaceChildren(...m.rounds.map((_, r) => el("button", {
      type: "button", textContent: r + 1, ariaLabel: `Round ${r + 1}`, onclick: () => setRound(r)
    })));
    $("pairs").textContent = m.pairs;
    $("boards").textContent = m.boards;
    $("arrows").hidden = $("arrowsLabel").hidden = !m.pivots;
    if (m.pivots) $("arrows").textContent = `In the last round, turn the board to switch the arrows at every table except ${list(m.pivots)}.`;
    drawCompare();
    draw();
  }
  function setRound(r) {
    if (r < 0 || r >= movement().rounds.length) return;
    state.round = r;
    draw();
  }
  function follow(pair) {
    state.pair = state.pair === pair ? null : pair;
    draw();
  }

  function drawTable(m, r, cell, i) {
    const t = i + 1;
    const last = r === m.rounds.length - 1;
    const seat = (letter, pair) => el("span", {
      className: `seat ${letter}${pair === state.pair ? " on" : ""}`, onclick: () => follow(pair)
    }, el("small", { textContent: letter }), pair.replace(/^\D+/, ""));
    const move = (pair, dir) => {
      let text = "", stay = false;
      if (!last) {
        const to = seatOf(m, r + 1, pair);
        stay = to.table === t && to.dir === dir;
        text = stay ? "stays" : to.table === t ? `moves to ${to.dir}` : `to table ${to.table}${to.dir === dir ? "" : ` ${to.dir}`}`;
      }
      const b = el("button", { type: "button", className: pair === state.pair ? "on" : "", onclick: () => follow(pair) },
        el("b", { textContent: label(m, pair) }), text ? el("span", { textContent: text, className: stay ? "stay" : "" }) : "");
      b.setAttribute("aria-pressed", pair === state.pair);
      b.dataset.key = pair;
      return b;
    };
    const same = m.rounds[r].map((c, j) => (c.set === cell.set && j !== i ? j + 1 : 0)).filter(Boolean);
    const felt = el("div", { className: "felt" },
      seat("N", cell.ns), seat("W", cell.ew),
      el("div", { className: "centre" }, el("h3", { textContent: `Table ${t}` }), el("small", { textContent: "Boards" }), el("strong", { textContent: boardRange(m, cell.set) })),
      seat("E", cell.ew), seat("S", cell.ns));
    return el("article", {}, felt,
      el("div", { className: "moves" }, move(cell.ns, "N-S"), move(cell.ew, "E-W")),
      switched(m, r, t) ? el("p", { className: "note turn", textContent: `Arrows switched: ${label(m, cell.ns)} scores as E-W` }) : "",
      same.length ? el("p", { className: "note", textContent: `Same boards as table ${list(same)}` }) : "");
  }

  function draw() {
    const m = movement(), r = state.round, R = m.rounds.length;
    const focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    $("now").textContent = `Round ${r + 1} of ${R}`;
    $("prev").disabled = r === 0;
    $("next").disabled = r === R - 1;
    [...$("rounds").children].forEach((b, i) => i === r ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));

    const switching = Boolean(m.pivots) && r === R - 1;
    $("notice").hidden = !switching;
    $("notice").textContent = switching ? `Last round: turn the board to switch the arrows at every table except ${list(m.pivots)}.` : "";

    $("room").replaceChildren(...m.rounds[r].map((c, i) => drawTable(m, r, c, i)));
    if (focus) { const b = $("room").querySelector(`[data-key="${focus}"]`); if (b) b.focus({ preventScroll: true }); }

    const used = new Set(m.rounds[r].map((c) => c.set));
    const idle = [];
    for (let s = 1; s <= m.setCount; s++) if (!used.has(s)) idle.push(boardRange(m, s));
    $("idle").textContent = idle.length ? `Not in play this round: boards ${list(idle)}.` : "";

    if (state.pair === null) $("trail").textContent = "Select a pair to follow it through the rounds.";
    else {
      const seats = m.rounds.map((_, k) => seatOf(m, k, state.pair));
      const fixed = seats.every((s) => s.table === seats[0].table && s.dir === seats[0].dir);
      const changes = new Set(seats.map((s) => s.dir)).size > 1;
      const path = fixed ? `stays at table ${seats[0].table}.`
        : `plays at tables ${seats.map((s) => s.table + (changes && s.dir === "N-S" ? " (N-S)" : "")).join(", ")}.`;
      $("trail").replaceChildren(`${label(m, state.pair)} ${path}`,
        el("button", { type: "button", textContent: "Clear", onclick: () => follow(state.pair) }));
    }
  }

  function drawCompare() {
    $("compareTitle").textContent = `Movements for ${state.tables} tables`;
    const heads = ["Movement", "Rounds", "Each pair plays", "Opponents met", "Winners", "Board sets for no sharing"];
    const rows = state.options.map((m, i) => el("tr", {},
      el("th", { scope: "row" }, i === state.pick ? m.name : el("button", {
        type: "button", textContent: m.name, onclick: () => { setMovement(i); $("movement").focus({ preventScroll: true }); }
      })),
      ...[`${m.rounds.length} of ${m.per} boards`, m.inPlay > m.played ? `${m.played} of ${m.inPlay} boards` : `All ${m.played} boards`,
        `${m.met} of ${m.field}`, m.winners === 1 ? "One" : "N-S and E-W", m.copies].map((v) => el("td", { textContent: v }))));
    $("compare").replaceChildren(
      el("thead", {}, el("tr", {}, ...heads.map((h) => el("th", { scope: "col", textContent: h })))),
      el("tbody", {}, ...rows));
  }

  for (let n = 3; n <= 20; n++) $("tables").add(new Option(n, n));
  $("tables").value = state.tables;
  $("tables").onchange = (e) => setTables(Number(e.target.value));
  $("movement").onchange = (e) => setMovement(Number(e.target.value));
  $("prev").onclick = () => setRound(state.round - 1);
  $("next").onclick = () => setRound(state.round + 1);
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("select, .scroll")) return;
    if (e.key === "ArrowRight") setRound(state.round + 1);
    if (e.key === "ArrowLeft") setRound(state.round - 1);
  });
  setTables(state.tables);
})();
