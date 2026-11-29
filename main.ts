// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261129.
//
// Strategy: the kit's two-phase solver (Kociemba's algorithm as cubejs 1.3.2
// implements it, MIT — see cube.mjs / twophase.mjs / NOTICE), but instead of
// taking the FIRST solution of at most 22 moves the way the house baseline
// (two-phase 1.0.0) does, keep searching for SHORTER ones until a fixed
// node budget is spent. The search counts nodes, never the clock, so the
// entry is deterministic: two runs on the same set give byte-identical
// outputs. If the node budget is spent before any solution is found (a
// cube whose first solution alone needs more nodes), fall back to the
// first solution so every instance is answered.
//
// Node budget: 50,000,000 per cube. Measured ~2.7 s per cube on this
// machine, ~28 s for the whole set of 10 (initTables ~1 s), well inside
// the 60 s wall budget, with headroom for a slower grader CPU.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const NODES_PER_CUBE = 50_000_000;
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, first: false, nodes: NODES_PER_CUBE });
  if (moves === null) {
    // No solution inside the budget: take the first one so the instance
    // is still answered (an unanswered instance scores 0 and fails the gate).
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, first: true }));
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
