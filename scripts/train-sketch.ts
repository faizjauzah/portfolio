// Trains the sketch model in the Play section and writes src/lib/sketchWeights.json.
// Run with Node 22.18+ (it runs TypeScript directly): node scripts/train-sketch.ts
// Data: Google's Quick, Draw! (CC BY 4.0), https://github.com/googlecreativelab/quickdraw-dataset
import { writeFileSync } from "node:fs";
import { classify, GRID, LABELS, rasterize, type Point } from "../src/lib/sketch.ts";

const HIDDEN = 24;
const EPOCHS = 12;
const BATCH = 64;
const TEST_SHARE = 0.1;
const MB = 1_000_000;

// "other" teaches the model to say no: scribbles, plus drawings that contain the three shapes.
const sources: { word: string; label: number; bytes: number }[] = [
  ...["circle", "square", "triangle"].map((word, label) => ({ word, label, bytes: 8 * MB })),
  ...["line", "zigzag", "squiggle", "star", "lightning", "house", "fish", "flower", "smiley face", "envelope"].map((word) => ({ word, label: 3, bytes: 1.2 * MB })),
];

// Seeded, so a rerun gives the same model.
let seed = 7;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

type Sample = { strokes: Point[][]; label: number; word: string };

async function load({ word, label, bytes }: (typeof sources)[number]): Promise<Sample[]> {
  const url = `https://storage.googleapis.com/quickdraw_dataset/full/simplified/${encodeURIComponent(word)}.ndjson`;
  const response = await fetch(url, { headers: { Range: `bytes=0-${bytes}` } });
  if (!response.ok) throw new Error(`${word}: HTTP ${response.status}`);
  // The byte range cuts the last line short, so drop it.
  const lines = (await response.text()).split("\n").slice(0, -1);
  return lines
    .map((line) => JSON.parse(line) as { recognized: boolean; drawing: [number[], number[]][] })
    // "recognized" drops drawings Google's own game could not make sense of, many of them unfinished
    .filter((d) => d.recognized)
    .map((d) => ({ word, label, strokes: d.drawing.map(([xs, ys]) => xs.map((x, i) => ({ x, y: ys[i] }))) }));
}

function rotate(strokes: Point[][], angle: number) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: x * cos - y * sin, y: x * sin + y * cos })));
}

const samples = shuffle((await Promise.all(sources.map(load))).flat());
const testSize = Math.floor(samples.length * TEST_SHARE);
const test = samples.slice(0, testSize);
const train = samples.slice(testSize);
console.log(`${train.length} training sketches, ${test.length} held out`);

const PIXELS = GRID * GRID;
const OUT = LABELS.length;
const params = [
  Float64Array.from({ length: HIDDEN * PIXELS }, () => (random() - 0.5) * 0.25),
  new Float64Array(HIDDEN),
  Float64Array.from({ length: OUT * HIDDEN }, () => (random() - 0.5) * 0.5),
  new Float64Array(OUT),
];
const [hidden, hiddenBias, output, outputBias] = params;
const grads = params.map((p) => new Float64Array(p.length));
const m = params.map((p) => new Float64Array(p.length));
const v = params.map((p) => new Float64Array(p.length));
let step = 0;

function learn(batch: Sample[], rate: number) {
  grads.forEach((g) => g.fill(0));
  for (const { strokes, label } of batch) {
    // Tilt each sketch a little, so a crooked square is still a square
    const grid = rasterize(rotate(strokes, (random() - 0.5) * 0.5));
    const act = new Float64Array(HIDDEN);
    for (let h = 0; h < HIDDEN; h++) {
      let sum = hiddenBias[h];
      for (let i = 0; i < PIXELS; i++) sum += grid[i] * hidden[h * PIXELS + i];
      act[h] = Math.max(0, sum);
    }
    const scores = Array.from(outputBias, (bias, o) => act.reduce((sum, a, h) => sum + a * output[o * HIDDEN + h], bias));
    const top = Math.max(...scores);
    const exps = scores.map((s) => Math.exp(s - top));
    const total = exps.reduce((a, b) => a + b);
    const errors = exps.map((e, o) => e / total - (o === label ? 1 : 0));
    for (let o = 0; o < OUT; o++) {
      grads[3][o] += errors[o];
      for (let h = 0; h < HIDDEN; h++) grads[2][o * HIDDEN + h] += errors[o] * act[h];
    }
    for (let h = 0; h < HIDDEN; h++) {
      if (!act[h]) continue;
      let back = 0;
      for (let o = 0; o < OUT; o++) back += errors[o] * output[o * HIDDEN + h];
      grads[1][h] += back;
      for (let i = 0; i < PIXELS; i++) if (grid[i]) grads[0][h * PIXELS + i] += back * grid[i];
    }
  }
  // Adam
  step++;
  params.forEach((p, k) => {
    for (let i = 0; i < p.length; i++) {
      const g = grads[k][i] / batch.length + 1e-5 * p[i];
      m[k][i] = 0.9 * m[k][i] + 0.1 * g;
      v[k][i] = 0.999 * v[k][i] + 0.001 * g * g;
      p[i] -= (rate * (m[k][i] / (1 - 0.9 ** step))) / (Math.sqrt(v[k][i] / (1 - 0.999 ** step)) + 1e-8);
    }
  });
}

for (let epoch = 0; epoch < EPOCHS; epoch++) {
  shuffle(train);
  for (let i = 0; i < train.length; i += BATCH) learn(train.slice(i, i + BATCH), 0.003 * (1 - epoch / EPOCHS));
}

// Round before testing, so the reported accuracy is for the exact weights that ship.
const round = (values: Float64Array) => Array.from(values, (value) => Math.round(value * 100) / 100);
const weights = { hidden: round(hidden), hiddenBias: round(hiddenBias), output: round(output), outputBias: round(outputBias) };

const confusion = LABELS.map(() => LABELS.map(() => 0));
for (const { strokes, label } of test) {
  const p = classify(rasterize(strokes), weights);
  confusion[label][p.indexOf(Math.max(...p))]++;
}
const right = confusion.reduce((sum, row, i) => sum + row[i], 0);
const accuracy = right / test.length;
console.log("Rows are the real label, columns the guess:");
console.table(Object.fromEntries(LABELS.map((label, i) => [label, Object.fromEntries(LABELS.map((guess, j) => [guess, confusion[i][j]]))])));
console.log(`Held-out accuracy ${(accuracy * 100).toFixed(1)}%`);

const size = params.reduce((sum, p) => sum + p.length, 0);
writeFileSync(
  new URL("../src/lib/sketchWeights.json", import.meta.url),
  JSON.stringify({ size, trained: train.length, tested: test.length, accuracy: Math.round(accuracy * 1000) / 1000, ...weights }) + "\n",
);
