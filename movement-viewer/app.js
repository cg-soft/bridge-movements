(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const state = { game: "club", tables: 10, options: [], pick: 0, boards: 0, players: 0, pair: null, late: false };

  function el(tag, props, ...kids) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids.filter((k) => k !== null && k !== ""));
    return node;
  }
  const chosen = () => state.options[state.pick];
  const movement = () => (state.late && Movements.withLatePair(chosen())) || chosen();
  // The table this stack is on in round index r, played or waiting, or -1.
  const holder = (m, r, set, copy) => m.rounds[r].findIndex((c) => c.copy === copy && (c.set === set || c.rest === set));
  const boardRange = (m, set) => `${(set - 1) * m.per + 1}-${set * m.per}`;
  const label = (m, pair) => (m.winners === 2 ? pair : `Pair ${pair}`);
  const sizeName = (n) => (n % 1 ? `${Math.floor(n)}½` : String(n));
  const empty = (m, t) => m.half && m.half.table === t;
  const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

  const letter = (copy) => "ABC"[copy];
  const number = (pair) => Number(pair.replace(/^\D+/, ""));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  function seatOf(m, r, pair) {
    const i = m.rounds[r].findIndex((c) => c.ns === pair || c.ew === pair);
    if (i < 0) return { table: m.tables + 1, dir: "N-S", out: true };   // at the half-table
    return { table: i + 1, dir: m.rounds[r][i].ns === pair ? "N-S" : "E-W" };
  }
  const switching = (m, r) => m.switchFrom !== null && r >= m.switchFrom;
  const switched = (m, r, table) => switching(m, r) && !m.pivots.includes(table);
  function arrowText(m) {
    const from = m.switchFrom + 1, last = m.rounds.length;
    if (m.pivots.length) return `Last round: turn the board to switch the arrows at every table except ${list(m.pivots)}.`;
    return `${from === last ? `Round ${last}` : `Rounds ${from}-${last}`}: turn every board a quarter turn to switch the arrows. Players keep their seats, and the pairs sitting N-S play the E-W cards.`;
  }

  // Two choices of the same kind, such as the 14-table Webs, are told apart by their rounds.
  const optionName = (m) => m.name + (state.options.filter((o) => o.name === m.name).length > 1 ? `, ${m.rounds.length} rounds` : "");

  /* A link names the tables and the ACBLscore file, such as #12-W1208 or #11.5-W1208. With a late
     pair it names the late-pair file. The address follows each choice once the page has opened. */
  let started = false;
  const link = () => `${location.href.replace(/[?#].*/, "")}#${state.tables}-${movement() === chosen() ? chosen().file : chosen().lateFile}`;
  function openLink() {
    const [, tables, file] = location.hash.match(/^#([\d.]+)-([\w-]+)$/) || [], n = Number(tables);
    if (!(n >= 3 && n <= 20 && n % 0.5 === 0)) return false;
    const late = (m) => !m.halfSize && m.lateFile === file && Movements.withLatePair(m);
    for (const game of ["club", "tournament"]) {   // no file name is in both
      const options = Movements.movementsFor(n, game), i = options.findIndex((m) => m.file === file || late(m));
      if (i < 0) continue;
      state.late = options[i].file !== file;
      state.game = $("game").value = game;
      $("tables").value = n;
      setTables(n, i);
      return true;
    }
    return false;
  }
  async function copyLink() {
    const text = link(), button = $("copyLink");
    try { await navigator.clipboard.writeText(text); } catch { window.prompt("Copy this link:", text); return; }
    button.textContent = "Link copied";
    clearTimeout(copyLink.timer);
    copyLink.timer = setTimeout(() => { button.textContent = "Copy link"; }, 2000);
  }

  function setTables(n, pick = 0) {
    state.tables = n;
    state.options = Movements.movementsFor(n, state.game);
    const acbl = Movements.acbl(n, state.game);
    $("movement").replaceChildren(...state.options.map((m, i) => {
      const marks = [m.isPick && state.options.length > 1 && "recommended", m.file === acbl.file && "ACBL"].filter(Boolean);
      return new Option(optionName(m) + (marks.length ? ` (${marks.join(", ")})` : ""), i);
    }));
    $("acbl").hidden = $("acblLabel").hidden = !acbl.note;
    $("acblNote").textContent = acbl.note;
    setMovement(pick);
  }
  function setMovement(i) {
    state.pick = i; state.boards = state.players = 0; state.pair = null;
    $("movement").value = i;
    const m = chosen();
    $("facts").textContent = `${m.rounds.length} rounds of ${m.per} boards. Each pair plays ${m.played} boards` +
      (m.halfSize ? ` (${m.played - m.per} with a sit-out)` : "") + (m.inPlay > m.played ? `, out of ${m.inPlay} in play.` : ".") +
      (m.half ? ` Leave N-S at table ${m.half.table} empty${m.winners === 1 ? `: there is no pair ${m.half.missing}` : ""}.` : "") + supply(m) + ` ACBLscore file: ${m.file}${m.acblLists ? `, the same as ACBLscore’s own ${m.file}` : ""}.`;
    const same = (pair) => { const s = m.rounds.map((_, r) => seatOf(m, r, pair)).filter((x) => !x.out); return s.every((x) => x.table === s[0].table && x.dir === s[0].dir); };
    m.still = new Set(m.rounds[0].flatMap((c) => [c.ns, c.ew]).filter(same).filter((pair) => !m.half || pair !== m.half.missing));
    $("rounds").replaceChildren(...m.rounds.map((_, r) => el("button", {
      type: "button", textContent: r + 1, ariaLabel: `Round ${r + 1}`, onclick: () => go(r, r)
    })));
    $("file").textContent = `${m.file}.MOV`;
    $("filePer").textContent = m.per;
    $("suggests").hidden = m.suggests === null;
    $("suggests").textContent = m.suggests === null ? "" : ` ACBLscore suggests ${m.suggests}. Change it to ${m.per}.`;
    $("acblOwn").hidden = !m.acblLists;
    $("acblOwn").textContent = m.acblLists ? ` ACBLscore comes with the same movement, also called ${m.file}, so you can pick that from its own list instead.` +
      (m.acblLists === m.inPlay ? "" : ` Its own file says ${m.acblLists} boards in play, but only ${m.inPlay} are used.`) : "";
    $("phantom").hidden = !m.half;
    $("phantom").textContent = m.half ? ` Set up ${m.tables} tables, answer Yes to Phantom Pair, and enter ${m.winners === 2 ? m.half.missing : `pair ${m.half.missing}`} as the missing pair.` : "";
    $("late").hidden = Boolean(m.halfSize);
    $("shotGame").hidden = Boolean(m.half);
    $("shotAbout").src = `acblscore/${m.file}-about.png`;
    $("shotAbout").alt = `ACBLscore showing the description of ${m.file}: ${m.tables}-table ${m.name}, ${m.rounds.length} rounds of ${m.per} boards.`;
    $("shotResult").src = `acblscore/${m.file}-result.png`;
    $("shotResult").alt = `ACBLscore ranking of all ${2 * m.tables + (m.latePair ? 1 : 0)} pairs after ${m.rounds.length} rounds of ${m.file}${m.winners === 2 ? ", N-S and E-W separately" : ""}.`;
    $("pairs").textContent = m.pairs;
    $("boards").textContent = m.boards;
    $("seeding").hidden = $("seedingLabel").hidden = !m.seeds;
    $("seedRounds").textContent = m.rounds.length;
    if (m.seeds) $("seedTables").textContent = `${m.seeds.slice(0, 3).join(", ")} and ${m.seeds[3]}`;
    $("arrows").hidden = $("arrowsLabel").hidden = m.switchFrom === null;
    $("why").hidden = $("whyLabel").hidden = m.switchFrom === null || m.pivots.length > 0;
    $("whyShort").hidden = m.rounds.length > 3;
    $("arrows").textContent = m.switchFrom === null ? "" : arrowText(m);
    drawCompare();
    showLate();
  }
  // Seats from round 2 on, with rounds in the same seat put together.
  function runs(seats) {
    const out = [];
    seats.forEach((s, k) => {
      const name = `table ${s.table} ${s.dir}`, last = out[out.length - 1];
      if (last && last.name === name) last.to = k + 2; else out.push({ name, from: k + 2, to: k + 2 });
    });
    return out.map((x) => `${x.name} in round${x.to > x.from ? `s ${x.from}-${x.to}` : ` ${x.from}`}`);
  }
  // Everything that depends on whether a late pair has been added.
  function showLate() {
    const m = movement(), base = chosen(), added = m !== base, R = m.rounds.length;
    m.still = base.still;
    m.lines = Math.max(...m.rounds.map((_, r) => Math.max(...m.rounds[r].map((c, k) => moves(m, r, r, c, c, k + 1).length))));
    if (!added && state.pair !== null && state.pair !== m.latePair && !m.rounds[0].some((c) => c.ns === state.pair || c.ew === state.pair)) state.pair = null;
    $("late").textContent = state.late ? "Remove the late pair" : "Add a late pair";
    $("lateNote").hidden = !state.late || Boolean(m.halfSize);
    $("fileLate").hidden = $("lateSteps").hidden = !added;
    document.querySelectorAll(".lateFile").forEach((b) => { b.textContent = `${base.lateFile}.MOV`; });
    if (added) {
      const seats = m.rounds.slice(1).map((_, r) => seatOf(m, r + 1, m.latePair));
      const sides = new Set(seats.map((s) => s.dir)), stays = sides.size === 1 && seats.every((s) => s.table === seats[0].table);
      const where = stays ? `stays N-S at table ${seats[0].table}`
        : sides.size === 1 ? `sits N-S at tables ${seats.map((s) => s.table).join(", ")}`
          : `sits at ${list(runs(seats))}`;
      $("lateNote").replaceChildren(el("b", { textContent: `${label(m, m.latePair)} is the late pair. ` }),
        `It sits out round 1 at the new half-table, then ${where}. Whoever has that seat sits out for the round, then carries on as if they had played. ` +
        `Boards and all other pairs move as usual. Nobody sits out twice. Pairs that sit out play ${m.played - m.per} boards instead of ${m.played}. Directors call this a `,
        el("a", { href: "https://web2.acbl.org/documentlibrary/acblscore/manual.pdf", target: "_blank", rel: "noopener", textContent: "rover" }), ".");
    } else if (state.late && !m.halfSize) {
      const i = state.options.findIndex((o) => o.name === `One-winner ${base.name}`);
      $("lateNote").replaceChildren("A late pair can’t join this movement without repeating boards or opponents. The one-winner version has the same seats and boards, and a late pair can join it. ",
        el("button", { type: "button", textContent: "Use the one-winner version", onclick: () => { const { boards, players } = state; setMovement(i); go(boards, players); $("late").focus({ preventScroll: true }); } }));
    }
    drawKey(m);
    draw();
    if (started && location.href !== link()) history.replaceState(null, "", link());
  }
  function supply(m) {
    if (m.copies === 1) return "";
    const full = m.stock.map((g, c) => (g.length === m.setCount ? c : -1)).filter((c) => c >= 0);
    const part = m.stock.map((g, c) => c).filter((c) => !full.includes(c));
    if (!part.length) return ` Needs ${full.length === 2 ? "two" : "three"} sets of boards, ${list(full.map(letter))}.`;
    if (full.length > 1) return ` Needs two full sets of boards, ${list(full.map(letter))}, plus boards ${list(m.stock[part[0]].map((s) => boardRange(m, s)))} from set ${letter(part[0])}.`;
    return ` Needs a full set ${list(full.map(letter))}, plus boards ${list(m.stock[part[0]].map((s) => boardRange(m, s)))} from set${part.length > 1 ? "s" : ""} ${list(part.map(letter))}.`;
  }
  const inRange = (r) => r >= 0 && r < movement().rounds.length;
  // Boards and players may be at most one round apart.
  const allowed = (b, p) => inRange(b) && inRange(p) && Math.abs(b - p) <= 1;

  // Players walk a shallow arc that always bows upward, so there and back share one path.
  function arc([ax, ay], [bx, by]) {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
    const up = dx > 0.5 ? 1 : dx < -0.5 ? -1 : dy > 0 ? 1 : -1;
    const bow = 4 * Math.min(48, d * 0.13) * up;
    return (s) => [ax + dx * s + (dy / d) * bow * s * (1 - s), ay + dy * s - (dx / d) * bow * s * (1 - s)];
  }
  const glide = (u) => u * u * (3 - 2 * u);
  const unglide = (s) => 0.5 - Math.sin(Math.asin(1 - 2 * s) / 3);
  const TIME = 1100;

  /* Redraw at the new position, then slide every token from where it was. */
  function go(b, p) {
    if (!allowed(b, p)) return;
    // Where each token's centre is, and whether it is a board turned for switched arrows.
    const place = (n) => { const q = n.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, n.classList.contains("turned") ? 90 : 0]; };
    const places = () => new Map([...document.querySelectorAll("[data-token]")].map((n) => [n.dataset.token, place(n)]));
    const order = () => new Map([...document.querySelectorAll("[data-token]")].map((n) => [n.dataset.token, Number(n.style.zIndex)]));
    const digits = () => new Map([...document.querySelectorAll(".stack")].map((n) => [n.dataset.token, n.querySelector("b").offsetTop]));
    const before = places(), numbers = [digits()], back = b < state.boards;
    const walked = p - state.players;
    // Moving a collected pile across is a second leg, after the tables have moved.
    const later = Math.max(b, state.boards);
    const refill = Math.abs(b - state.boards) === 1 && movement().side.some((s) => s.steps[later].held);
    let between = null, layers = order(), first = layers;
    if (refill && !calm.matches) {
      state.boards = later; state.players = p;
      draw(true);
      between = places(); layers = order(); numbers.push(digits());
    }
    state.boards = b; state.players = p;
    draw(false, walked === 1 && !calm.matches);
    if (calm.matches) return;
    const ease = "cubic-bezier(.45,0,.25,1)";
    [...document.querySelectorAll("[data-token]")].map((n) => {
      const to = place(n);
      const offset = (map) => { const q = map.get(n.dataset.token); return q ? q.map((v, i) => v - to[i]) : [0, 0, 0]; };
      return [n, ...[before, between].filter(Boolean).map(offset)];
    }).filter(([, ...legs]) => legs.some(([x, y, turn]) => turn || Math.hypot(x, y) > 1)).forEach(([n, from, mid]) => {
      const at = ([x, y, turn = 0], extra) => ({ transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`, easing: ease, ...extra });
      /* A pile keeps its order while it slides: boards come off the top and go in underneath, and
         stepping back takes them out from underneath again. Everything else passes over the piles. */
      const token = n.dataset.token, was = layers.get(token), OVER = 20;
      const end = { zIndex: Number(n.style.zIndex) || (back && was ? was - 1 : OVER) };
      const start = mid ? { zIndex: (back ? first : layers).get(token) || OVER } : end, pause = { zIndex: was || OVER };
      const walk = Math.abs(walked) === 1 && !mid && !n.dataset.token.startsWith("boards");
      const path = walk && arc(from, [0, 0]);
      const frames = walk ? Array.from({ length: 25 }, (_, k) => at(path(glide(k / 24)), { easing: "linear" })) : mid ? [at(from, start), at(mid, { offset: 0.45, ...pause }), at(mid, { offset: 0.55, ...pause }), at([0, 0], end)] : [at(from, end), at([0, 0], end)];
      n.classList.add("moving");
      if (from[2] || (mid && mid[2])) {   // the numbers stay upright while the board turns
        const upright = frames.map((f) => ({ ...f, transform: `rotate(${-Number(f.transform.match(/rotate\((.+)deg/)[1])}deg)` }));
        n.querySelector("b").animate(upright, { duration: mid ? 2400 : TIME });
      } else if (numbers[0].has(token)) {   // the number slides to where it can be seen
        const digit = n.querySelector("b"), spot = digit.offsetTop, shift = numbers.map((map) => map.get(token) - spot);
        const slide = (y, extra) => ({ transform: `translateY(${y}px)`, easing: ease, ...extra });
        if (shift.some(Boolean)) digit.animate([slide(shift[0]), ...(mid ? [slide(shift[1], { offset: 0.45 }), slide(shift[1], { offset: 0.55 })] : []), slide(0)], { duration: mid ? 2400 : TIME });
      }
      n.animate(frames, { duration: mid ? 2400 : TIME }).onfinish = () => n.classList.remove("moving");
    });
  }
  // One half-step at a time: boards, then players, and the reverse going back.
  function step(d) {
    const { boards: b, players: p } = state;
    if (d > 0) b > p ? go(b, p + 1) : go(b + 1, p);
    else p >= b && inRange(p - 1) ? go(b, p - 1) : go(b - 1, p);
  }
  function follow(pair) {
    state.pair = state.pair === pair ? null : pair;
    draw();
  }

  const tint = (m, pair) => (pair === m.latePair ? "late" : m.still.has(pair) ? "still" : number(pair) % 2 ? "odd" : "even");

  function player(m, pair, side) {
    const lead = side === "N" || side === "E";   // one keyboard stop per pair
    const node = el(lead ? "button" : "span", {
      className: `player ${side} ${tint(m, pair)}${pair === state.pair ? " on" : ""}`, onclick: () => follow(pair)
    }, el("b", { textContent: number(pair) }));
    if (lead) {
      node.type = "button";
      node.dataset.key = pair;
      node.setAttribute("aria-label", `Follow ${label(m, pair)}`);
      node.setAttribute("aria-pressed", pair === state.pair);
    } else node.setAttribute("aria-hidden", "true");
    node.dataset.token = `${pair}/${lead ? 1 : 2}`;
    return node;
  }
  // Boards are longer north to south, with an arrow at the north end.
  function stack(m, set, copy, turned) {
    const node = el("div", { className: `stack set${letter(copy)}${turned ? " turned" : ""}` },
      el("b", {}, boardRange(m, set), m.copies > 1 ? el("small", { textContent: letter(copy) }) : ""));
    node.style.setProperty("--n", m.per);
    node.dataset.token = `boards/${copy}/${set}`;
    return node;
  }

  /* What still has to leave this table before the next round. */
  function moves(m, b, p, onTable, seated, t) {
    const out = [], skip = empty(m, t);
    const last = m.rounds.length - 1;
    if (p < last && p <= b) [[seated.ns, "N-S"], [seated.ew, "E-W"]].slice(skip ? 1 : 0).forEach(([pair, dir]) => {
      const to = seatOf(m, p + 1, pair);
      if (to.table === t && to.dir === dir) return;
      if (to.out) { out.push([pair, label(m, pair), "sits out"]); return; }
      out.push([pair, label(m, pair), to.table === t ? `to ${to.dir}` : `to table ${to.table}${to.dir === dir ? "" : ` ${to.dir}`}`]);
    });
    if (b < last && b <= p && onTable.copy >= 0) {
      const i = holder(m, b + 1, onTable.set, onTable.copy);
      if (i + 1 !== t) out.push([null, "Boards", i >= 0 ? `to table ${i + 1}` : m.side.some((s) => s.copy === onTable.copy && !s.single) ? "to collecting" : m.stands.length ? "to bye-stand" : "to side table"]);
    }
    return out;
  }

  function drawTable(m, i) {
    const t = i + 1, b = state.boards, p = state.players;
    const seated = m.rounds[p][i], onTable = m.rounds[b][i], half = empty(m, t);
    return el("article", {},
      el("div", { className: `felt${half ? " half" : ""}` }, el("h3", { textContent: `Table ${t}` }),
        half ? "" : player(m, seated.ns, "N"), player(m, seated.ew, "W"),
        onTable.copy < 0 ? "" : onTable.rest ? el("div", { className: "two" }, ...[onTable.rest, onTable.set].map((set) => stack(m, set, onTable.copy, switched(m, b, t))))
          : stack(m, onTable.set, onTable.copy, switched(m, b, t)),
        player(m, seated.ew, "E"), half ? el("p", { className: "sits", textContent: "Sits out" }) : player(m, seated.ns, "S")),
      el("ul", { className: "moves" },
        ...moves(m, b, p, onTable, seated, t).map(([pair, who, where]) => el("li", { className: pair && pair === state.pair ? "on" : "" },
          el("b", { textContent: who }), el("span", { textContent: where }))),
        m.pivots.length && switched(m, p, t) && !half ? el("li", { className: "turn", textContent: `Arrows switched: ${label(m, seated.ns)} scores as E-W` }) : ""));
  }

  // Where the odd pair out waits: first the late pair, then whoever it replaces.
  function drawHalf(m) {
    const p = state.players, pair = m.sitsOut[p], next = p < m.rounds.length - 1 && p <= state.boards && seatOf(m, p + 1, pair);
    return el("article", {},
      el("div", { className: "felt half" }, el("h3", { textContent: "Half-table" }), player(m, pair, "N"), el("p", { textContent: "Sits out" }), player(m, pair, "S")),
      el("ul", { className: "moves" }, next ? el("li", { className: pair === state.pair ? "on" : "" },
        el("b", { textContent: label(m, pair) }), el("span", { textContent: `to table ${next.table} ${next.dir}` })) : ""));
  }

  // A pile with its top first, at the top left. A long one carries on in a second column.
  function heap(copy, sets, rows) {
    const box = el("div", { className: "pile" }, ...sets.map((s, i) => {
      const node = stack(movement(), s, copy);
      node.style.zIndex = 15 - i;
      node.classList.toggle("covered", i % rows > 0);
      return node;
    }));
    box.style.setProperty("--rows", rows);
    return box;
  }
  function pile(name, copy, sets, most) {
    const box = heap(copy, sets, Math.max(3, Math.ceil(most / 2)));
    return el("article", {}, el("div", { className: `felt stand sideTable set${letter(copy)}` }, el("h3", { textContent: `${name} table ${letter(copy)}` }), box));
  }

  // Two equal groups each start on a fresh row, in as few rows as will fit.
  function arrange() {
    const m = movement(), room = $("room");
    const split = m.side.length === 2 && m.side[0].first === 1;
    room.classList.toggle("split", split);
    if (!split) return;
    const second = room.querySelectorAll(".sideTable")[2];
    if (second) second.parentNode.classList.add("fresh");
    const cards = m.side[0].last + 2;
    const fit = Math.max(2, Math.floor((room.clientWidth + 16) / 181));
    room.style.setProperty("--cols", Math.ceil(cards / Math.ceil(cards / fit)));
  }

  /* Breadcrumbs for the followed pair: solid so far, hollow still to come, with the
     round number at every seat. The trail runs between its N or E players. */
  function drawTrails(reveal) {
    const m = movement(), p = state.players, room = $("room");
    const svg = (tag, attrs) => {
      const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };
    room.querySelectorAll(".crumbs").forEach((n) => n.remove());
    const base = room.getBoundingClientRect();
    const felts = [...room.querySelectorAll(".felt:not(.stand)")].map((f) => ["N", "E"].map((d) => {
      const b = f.querySelector(`.${d}`) || f, r = b.getBoundingClientRect();
      return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2];
    }));
    const spot = (seat) => felts[seat.table - 1][seat.dir === "N-S" ? 0 : 1];
    const layer = svg("svg", { class: "crumbs", "aria-hidden": "true" });
    const labels = svg("svg", { class: "crumbs labels", "aria-hidden": "true" });
    const lay = (pair, r, kind, fresh) => {
      const a = spot(seatOf(m, r - 1, pair)), b = spot(seatOf(m, r, pair));
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 1) return;
      const path = arc(a, b), count = Math.max(4, Math.round(d / 11));
      for (let k = 1; k < count; k++) {
        const [cx, cy] = path(k / count);
        const dot = svg("circle", { cx, cy, r: 3, class: kind });
        layer.append(dot);
        if (fresh) dot.animate([{ opacity: 0 }, { opacity: 0 }], { duration: unglide(k / count) * TIME });
      }
    };
    if (state.pair !== null && !m.still.has(state.pair)) {
      const visits = new Map();
      m.rounds.forEach((_, r) => {
        const s = seatOf(m, r, state.pair), key = s.table + s.dir;
        visits.set(key, [...(visits.get(key) || []), r]);
        if (r) lay(state.pair, r, r <= p ? "route" : "route ahead", reveal && r === p);
      });
      visits.forEach((rs) => {
        const seat = seatOf(m, rs[0], state.pair), [x, y] = spot(seat);
        const text = rs.map((r) => r + 1).join(", "), w = Math.max(18, text.length * 7 + 8);
        const [cx, cy] = seat.dir === "N-S" ? [x + 21 + w / 2, y - 6] : [x, y + 31];
        const g = svg("g", { class: rs.includes(p) ? "round here" : rs[0] < p ? "round" : "round ahead" });
        const t = svg("text", { x: cx, y: cy + 4.5 });
        t.textContent = text;
        g.append(svg("rect", { x: cx - w / 2, y: cy - 9, width: w, height: 18, rx: 9 }), t);
        labels.append(g);
      });
    }
    room.prepend(layer);
    room.append(labels);
    trailSize = `${room.clientWidth}x${room.clientHeight}`;
  }
  let trailSize = "";
  function refit() {
    arrange();
    if (trailSize !== `${$("room").clientWidth}x${$("room").clientHeight}`) drawTrails();
  }

  function drawKey(m) {
    const pairs = [...new Set([...m.rounds[0].flatMap((c) => [c.ns, c.ew]).filter((x) => !m.half || x !== m.half.missing), ...(m.latePair ? [m.latePair] : [])].map((x) => tint(m, x)))];
    const words = { still: "Stationary pair", odd: "Moving pair, odd", even: "Moving pair, even", late: m.halfSize ? "Roving pair" : "Late pair" };
    $("key").replaceChildren(
      ...["still", "odd", "even", "late"].filter((k) => pairs.includes(k)).map((k) => el("li", {}, el("i", { className: k }), words[k])),
      ...m.stock.map((_, c) => el("li", {}, el("i", { className: `chip set${letter(c)}` }), m.copies > 1 ? `Board set ${letter(c)}` : "Boards")));
  }

  // `hold` shows a collecting pile just before it moves across.
  function draw(hold, reveal) {
    const m = movement(), b = state.boards, p = state.players, R = m.rounds.length;
    const topFirst = (sets) => [...sets].reverse();
    const active = document.activeElement;
    const focus = active && active.dataset ? active.dataset.key : null;
    $("now").textContent = b === p ? `Round ${p + 1} of ${R}` : `Boards at round ${b + 1}, players at round ${p + 1}`;
    $("boardsNext").disabled = !allowed(b + 1, p);
    $("boardsBack").disabled = !allowed(b - 1, p);
    $("playersNext").disabled = !allowed(b, p + 1);
    $("playersBack").disabled = !allowed(b, p - 1);
    if (active && active.disabled) {   // keep keyboard users on the same direction
      const other = $(active.id.startsWith("boards") ? active.id.replace("boards", "players") : active.id.replace("players", "boards"));
      if (!other.disabled) other.focus({ preventScroll: true });
    }
    [...$("rounds").children].forEach((n, i) => i === p ? n.setAttribute("aria-current", "step") : n.removeAttribute("aria-current"));

    const turn = switching(m, Math.max(b, p));
    $("notice").hidden = !turn;
    $("notice").textContent = turn ? arrowText(m) : "";

    const cards = [];
    m.rounds[p].forEach((_, i) => {
      const t = i + 1;
      const pilesAt = (end) => m.side.filter((s) => s[end] === t).forEach((s) => {
        const now = s.steps[b], held = hold && now.held;
        if (s.single) { if (end === "last") cards.push(pile("Side", s.copy, topFirst(now.out), s.most)); return; }
        cards.push(end === "first" ? pile("Collecting", s.copy, held || now.back, s.most) : pile("Distributing", s.copy, held ? [] : topFirst(now.out), s.most));
      });
      pilesAt("first");
      cards.push(drawTable(m, i));
      pilesAt("last");
      m.stands.filter((s) => s.after === t).forEach((s) => cards.push(el("article", {},
        el("div", { className: "felt stand" }, el("h3", { textContent: "Bye-stand" }), stack(m, (s.index + b) % m.setCount + 1, 0)))));
    });
    if (m.latePair) cards.push(drawHalf(m));
    // Howells have no steady flow, so their waiting boards sit on one side table, in one or two piles.
    const deep = (steps) => Math.max(...steps.flat().map((q) => q.length));   // keeps the page still
    $("room").style.setProperty("--lines", m.lines);
    $("room").replaceChildren(...cards);
    arrange();
    $("side").replaceChildren(...m.waiting.map((steps, c) => steps.some((piles) => piles.some((q) => q.length)) ? el("section", { className: "side" },
      el("h3", { textContent: m.copies > 1 ? `Side table, set ${letter(c)}` : "Side table" }),
      el("div", {}, ...steps[b].map((q) => heap(c, q, deep(steps))))) : "").filter(Boolean));
    if (!hold) drawTrails(reveal);
    if (focus) { const n = $("room").querySelector(`[data-key="${focus}"]`); if (n) n.focus({ preventScroll: true }); }

    if (state.pair === null) $("trail").textContent = "Select a pair to see its whole route.";
    else {
      const all = m.rounds.map((_, k) => seatOf(m, k, state.pair)).map((s) => (empty(m, s.table) ? { ...s, out: true } : s)), seats = all.filter((s) => !s.out);
      const out = all.findIndex((s) => s.out);
      const fixed = seats.every((s) => s.table === seats[0].table && s.dir === seats[0].dir);
      const changes = new Set(seats.map((s) => s.dir)).size > 1;
      const stops = seats.filter((s, k) => !m.rounds[0][0].rest || !k || s.table !== seats[k - 1].table || s.dir !== seats[k - 1].dir);
      const path = fixed ? `stays at table ${seats[0].table}.`
        : `plays at tables ${stops.map((s) => s.table + (changes && s.dir === "N-S" ? " (N-S)" : "")).join(", ")}.`;
      $("trail").replaceChildren(`${label(m, state.pair)} ${path}${out < 0 ? "" : ` Sits out round ${out + 1}.`}`,
        el("button", { type: "button", textContent: "Clear", onclick: () => follow(state.pair) }));
    }
  }

  function drawCompare() {
    $("compareTitle").textContent = `${state.game === "club" ? "Club" : "Tournament"} movements for ${sizeName(state.tables)} tables`;
    const heads = ["Movement", "Rounds", "Each pair plays", "Opponents met", "Winners", "Board sets", "ACBLscore file"];
    const rows = state.options.map((m, i) => el("tr", {},
      el("th", { scope: "row" }, i === state.pick ? optionName(m) : el("button", {
        type: "button", textContent: optionName(m), onclick: () => { setMovement(i); $("movement").focus({ preventScroll: true }); }
      })),
      ...[`${m.rounds.length} of ${m.per} boards`, (m.inPlay > m.played ? `${m.played} of ${m.inPlay} boards` : `All ${m.played} boards`) + (m.halfSize ? `, ${m.played - m.per} with a sit-out` : ""),
        m.halfSize ? [...new Set(m.metRange)].join(" or ") + (m.latePair ? `, rover ${m.metLate}` : "") : `${m.met} of ${m.field}`, m.winners === 1 ? "One" : "N-S and E-W", m.copies, m.acblLists ? `${m.file}, same as ACBLscore’s own` : m.file].map((v) => el("td", { textContent: v }))));
    $("compare").replaceChildren(
      el("thead", {}, el("tr", {}, ...heads.map((h) => el("th", { scope: "col", textContent: h })))),
      el("tbody", {}, ...rows));
  }

  /* Mats or guide cards for the movement on screen. They stay in place until the page is next used,
     because some browsers return from print() before they have read the page. */
  function print(name, pages) {
    const m = movement(), title = document.title;
    const paper = el("style", { textContent: "@page { size: portrait; margin: 6mm; }" });
    $("mats").replaceChildren(...pages(m));
    document.head.append(paper);
    document.body.classList.add("printing");
    document.title = `${name} ${m.file}${m.half ? " half-table" : m.latePair && !m.halfSize ? " late pair" : ""}`;
    const done = new AbortController();
    const clear = () => {
      done.abort(); paper.remove(); $("mats").replaceChildren();
      document.body.classList.remove("printing"); document.title = title;
    };
    window.print();
    ["pointerdown", "keydown"].forEach((event) => addEventListener(event, clear, { capture: true, signal: done.signal }));
  }

  for (let n = 3; n <= 20; n += 0.5) $("tables").add(new Option(sizeName(n), n));
  $("tables").value = state.tables;
  $("game").onchange = (e) => { state.game = e.target.value; setTables(state.tables); };
  $("game").value = state.game;
  $("tables").onchange = (e) => setTables(Number(e.target.value));
  $("movement").onchange = (e) => setMovement(Number(e.target.value));
  $("boardsNext").onclick = () => go(state.boards + 1, state.players);
  $("boardsBack").onclick = () => go(state.boards - 1, state.players);
  $("playersNext").onclick = () => go(state.boards, state.players + 1);
  $("playersBack").onclick = () => go(state.boards, state.players - 1);
  $("late").onclick = () => { state.late = !state.late; showLate(); };
  $("copyLink").onclick = copyLink;
  addEventListener("hashchange", openLink);
  $("printMats").onclick = () => print("Table mats", (m) => Mats.matsFor(m).map((mat) => Mats.page(m, mat)));
  $("printCards").onclick = () => print("Guide cards", Mats.sheets);
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("select, .scroll")) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  if (!openLink()) setTables(state.tables);
  started = true;
  new ResizeObserver(refit).observe($("room"));
})();
