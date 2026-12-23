// Shared by the site and scripts/train-sketch.ts, so the model sees drawings the same way in both.
export type Point = { x: number; y: number };

export const LABELS = ["circle", "square", "triangle", "other"] as const;
export type Label = (typeof LABELS)[number];

export const GRID = 16;

// One hidden layer. Weights are row-major: hidden[h * GRID² + pixel], output[label * hiddenSize + h].
export type Weights = { hidden: ArrayLike<number>; hiddenBias: ArrayLike<number>; output: ArrayLike<number>; outputBias: ArrayLike<number> };

export function bounds(strokes: Point[][]) {
  const points = strokes.flat();
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  // reduce, not Math.min(...xs): a long scribble could overflow the argument list
  const min = (values: number[]) => values.reduce((a, b) => Math.min(a, b), Infinity);
  const max = (values: number[]) => values.reduce((a, b) => Math.max(a, b), -Infinity);
  const [left, right, top, bottom] = [min(xs), max(xs), min(ys), max(ys)];
  return { x: (left + right) / 2, y: (top + bottom) / 2, width: right - left, height: bottom - top };
}

// Draws the strokes onto a small grid, centred and scaled to fill it, ink 0..1.
export function rasterize(strokes: Point[][]): Float32Array {
  const grid = new Float32Array(GRID * GRID);
  const { x: cx, y: cy, width, height } = bounds(strokes);
  const scale = (GRID - 3) / (Math.max(width, height) || 1);
  const middle = (GRID - 1) / 2;

  for (const stroke of strokes) {
    stroke.forEach((to, i) => {
      const from = stroke[i - 1] ?? to;
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) * scale * 3));
      for (let s = 1; s <= steps; s++) {
        const x = (from.x + ((to.x - from.x) * s) / steps - cx) * scale + middle;
        const y = (from.y + ((to.y - from.y) * s) / steps - cy) * scale + middle;
        const [col, row] = [Math.floor(x), Math.floor(y)];
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const cell = (row + dy) * GRID + col + dx;
          const ink = (1 - Math.abs(x - col - dx)) * (1 - Math.abs(y - row - dy));
          // max, not sum: how slowly someone draws must not change the picture
          grid[cell] = Math.max(grid[cell], ink);
        }
      }
    });
  }
  return grid;
}

// Returns a probability per label, in LABELS order.
export function classify(grid: Float32Array, { hidden, hiddenBias, output, outputBias }: Weights): number[] {
  const activations = Array.from(hiddenBias, (bias, h) => Math.max(0, grid.reduce((sum, ink, i) => sum + ink * hidden[h * grid.length + i], bias)));
  const scores = Array.from(outputBias, (bias, o) => activations.reduce((sum, a, h) => sum + a * output[o * activations.length + h], bias));
  const top = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - top));
  const total = exps.reduce((a, b) => a + b);
  return exps.map((e) => e / total);
}
