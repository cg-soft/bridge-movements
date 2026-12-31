/* Writes movement-viewer/PAIRS24.zip: one ACBLscore .MOV file for every movement on the page.
   Layout (from BridgeMats and published files): signature 5D 8D, one-winner flag, tables, rounds,
   board groups; ten 60-character lines; 65 zero bytes; 1-36; then N-S, E-W, board group per round, by table.
   A second file, ending in L, adds a late pair. As in ACBLscore's own H7ROVER.MOV, the half-table is one more
   table without boards, where the pair the late pair bumps sits N-S against a phantom E-W.
   Byte 668 holds the phantom: negative for an E-W number, positive when all pairs share one set of numbers. */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { movementsFor, withLatePair } = require("../movement-viewer/movements.js");
const out = path.join(__dirname, "PAIRS24"), zip = path.join(__dirname, "../movement-viewer/PAIRS24.zip");
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out); fs.rmSync(zip, { force: true });
const all = [], lates = [], files = [];
const write = (m, file, late) => {   // `late`: the movement has a half-table, for a late pair or a rover
  const T = m.tables, R = m.rounds.length, one = m.winners === 1, num = (p) => Number(p.replace(/^\D+/, ""));
  const pivots = m.pivots.length ? ` except table${m.pivots.length > 1 ? "s" : ""} ${m.pivots.join(" and ")}` : "";
  const lines = [`${T}${late ? " and a half" : ""}-table ${m.name}`, `${R} rounds of ${m.per} boards = ${m.played} boards, ${one ? "one winner" : "two winners"}`,
    m.inPlay > m.played ? `${m.inPlay} boards in play` : late ? "All tables play the same boards" : "All pairs play the same boards",
    m.copies > 1 ? `Needs ${m.copies} sets of boards${m.name === "Howell" ? " (boards 1-5 only from the extra two)" : ""}` : "One set of boards",
    m.switchFrom === null ? "" : `Arrows switched in round${m.switchFrom < R - 1 ? `s ${m.switchFrom + 1}-${R}` : ` ${R}`}${pivots}`,
    ...(m.halfSize ? [`Roving pair ${m.latePair} sits out round 1`] : late ? [`Late pair ${m.latePair}: sits out round 1, then roves`, `Replaces ${m.file} before round 2`] : []),
    "Diagram: bridge-movements.pplx.app"];
  while (lines.length < 10) lines.push("");
  if (lines.some((l) => l.length > 60)) throw new Error("Long line " + lines);
  const cells = [];
  for (let i = 0; i < T; i++) for (let r = 0; r < R; r++) {
    const c = m.rounds[r][i], turned = m.switchFrom !== null && r >= m.switchFrom && !m.pivots.includes(i + 1);
    cells.push(...(turned ? [num(c.ew), num(c.ns)] : [num(c.ns), num(c.ew)]), c.set);
  }
  const middle = Buffer.alloc(65), phantom = one ? 2 * T + 2 : T + 1;
  if (late) { for (const p of m.sitsOut) cells.push(num(p), phantom, 0); middle.writeInt8(one ? phantom : -phantom, 62); }
  if (!/^[A-Z0-9-]{1,8}$/.test(file) || files.includes(file)) throw new Error("Bad name " + file);
  files.push(file);
  fs.writeFileSync(path.join(out, file + ".MOV"), Buffer.concat([Buffer.from([0x5d, 0x8d, one ? 1 : 0, T + (late ? 1 : 0), R, m.setCount]),
    Buffer.from(lines.map((l) => l.padEnd(60)).join(""), "latin1"), middle, Buffer.from(Array.from({ length: 36 }, (_, i) => i + 1)), Buffer.from(cells)]));
};
for (let T = 3; T <= 20; T++) for (const m of movementsFor(T)) {
  write(m, m.file, false); all.push(m);
  const late = withLatePair(m);
  if (late) { write(late, m.lateFile, true); lates.push(late); }
}
// The two-way rover has its half-table from the start, so it needs only one file.
const rover = movementsFor(6.5).find((m) => m.latePair);
write(rover, rover.file, true); all.splice(all.findIndex((m) => m.tables === 7), 0, rover);
const row = (...c) => c.map((v, i) => String(v).padEnd([10, 10, 8, 8, 8, 6, 0][i])).join("").trimEnd();
fs.writeFileSync(path.join(out, "README.TXT"), [
  "ACBLscore pair movement files, 3 to 20 tables, 24 or 25 boards", "Diagrams: https://bridge-movements.pplx.app", "",
  "INSTALL", "Copy this whole PAIRS24 folder into C:\\ACBLSCOR\\MOV, so the files are in", "C:\\ACBLSCOR\\MOV\\PAIRS24. Keep the short names: long file or folder names",
  "inside MOV can crash ACBLscore.", "", "USE", "Set up a pair game and choose External as the movement. ACBLscore lists only the",
  "files directly in MOV, so go to the end of the list, choose \"Specify a different",
  "location for movement files\", enter C:\\ACBLSCOR\\MOV\\PAIRS24 and pick the file.",
  "Next time that folder is already filled in. Do not press D in the list: it deletes.",
  "", "BOARDS PER ROUND", "ACBLscore suggests the wrong number for these files. Type the right one:",
  ...all.filter((m) => m.suggests !== null).map((m) => `  ${m.file.padEnd(8)}  suggests ${m.suggests}, enter ${m.per}`),
  "The same goes for their late-pair files. For all the others its suggestion is right.", "",
  "HALF-TABLE", "For 6 1/2 tables, TR0612 is ready to use: play the 12 pairs and pair 13 as they",
  "are, without a Phantom Pair. Pair 13 sits out round 1. The half-table shows as",
  "table 7, with whoever sits out N-S and no boards. For any other movement:", "If you know before the start that one pair is missing, use the file for the next full",
  "size. For 8 1/2 tables, set up 9 tables, answer Yes to Phantom Pair and enter the",
  "missing pair:",
  "  HX0406 pair 8, HX0508 pair 10, DH0608 pair 5, HM0708 pair 6, HM1112 pair 10",
  "  All others: N-S at the highest table (that pair number if there is one winner)",
  "Whoever meets the missing pair sits out. Nobody sits out twice.", "",
  "LATE PAIR", "Files ending in L add one late pair, which sits out round 1 and then roves. Start",
  "with the normal file. To change to the late-pair file before round 2:",
  "  1. Enter all the round 1 scores. With table scoring devices, bring them in first.",
  "  2. Press F9, choose 5 Change movement parameters and answer Yes. ACBLscore warns",
  "     that scores may not be retained. These files keep them, because round 1 is the",
  "     same in both.",
  "  3. Choose External, then the late-pair file, with the same boards per round. If it",
  "     asks about the same movement as another section, answer No. Check the name",
  "     before you accept it: a different movement can erase round 1 scores, and they",
  "     do not come back.",
  "  4. Check that the round 1 scores are still there. Add the late pair's names with F3.",
  "The late pair is the next N-S number, or the next number if there is one winner.",
  "The half-table shows as an extra table, with whoever sits out N-S and no boards.",
  "M0303 has none, because a late pair would repeat boards or opponents. Start M0303-S",
  "instead if someone may come late: round 1 is the same.", "",
  "NAMES", "Type, tables, rounds. -S means one winner, with the arrows switched at the end.", "HX Howell made for the website    HM Hesitation Mitchell   DH Double Hesitation",
  "HB Hesitation Bowman   HW Hesitation Appendix Web   W Web   B Bowman", "RM Relay and bye-stand Mitchell   M Mitchell or Skip Mitchell", "TR Two-Way Rover Mitchell", "",
  "One winner: N-S pairs keep their starting table number. E-W pairs add the number", "of tables. Howell pairs are numbered as shown on the website.",
  "Arrow switches are already in the files, so play every round.", "",
  row("File", "Late pair", "Tables", "Rounds", "Boards", "Sets", "Movement"), row("", "", "", "", "/round", "", ""),
  ...all.map((m) => row(m.file, withLatePair(m) ? m.lateFile : m.latePair ? "included" : "none", m.tables + (m.latePair ? " 1/2" : ""), m.rounds.length, m.per, m.copies, m.name + (m.isPick ? " (recommended)" : ""))), ""].join("\r\n"), "latin1");
execFileSync("python3", ["-c", `import zipfile,os
z=zipfile.ZipFile(${JSON.stringify(zip)},'w',zipfile.ZIP_DEFLATED)
for f in sorted(os.listdir('PAIRS24')):
    i=zipfile.ZipInfo('PAIRS24/'+f,(2026,12,30,0,0,0)); i.compress_type=zipfile.ZIP_DEFLATED; i.external_attr=0o644<<16
    z.writestr(i,open('PAIRS24/'+f,'rb').read())
z.close()`], { cwd: __dirname });
console.log(all.length, "files,", lates.length, "with a late pair,", fs.statSync(zip).size, "bytes");
