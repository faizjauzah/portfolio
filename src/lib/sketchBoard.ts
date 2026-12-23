import { createBody, rotated, stepBodies, type Body, type Shape } from "./bodies";
import { reducedMotion } from "./motion";
import { bounds, classify, LABELS, rasterize, type Point } from "./sketch";
import weights from "./sketchWeights.json";

const COLORS: Record<Shape, string> = { circle: "#D02020", square: "#1040C0", triangle: "#F0C020" };
const FINISH_DELAY = 800; // ms to wait for another stroke, since many people draw a square in four
const CONFIDENT = 0.7;
const MAX_BODIES = 12;
// Already on the board, so there is something to throw before drawing
const STARTERS: Shape[] = ["circle", "square", "triangle", "circle", "square"];
const STEP = 1 / 240;

type Callbacks = {
  onStroke: () => void;
  // Live probabilities in LABELS order, while drawing
  onGuess: (probabilities: number[]) => void;
  // The final answer, or null when the model is not sure
  onAnswer: (shape: Shape | null, confidence: number) => void;
};

// Runs the drawing board on a canvas: ink, guessing, and the shapes you can throw. Returns a cleanup.
export function sketchBoard(canvas: HTMLCanvasElement, { onStroke, onGuess, onAnswer }: Callbacks) {
  const ctx = canvas.getContext("2d")!;
  let width = 0;
  let height = 0;
  let strokes: Point[][] = [];
  let rejected = false;
  let bodies: Body[] = [];
  let pointer: number | null = null;
  let grabbed: { body: Body; dx: number; dy: number } | null = null;
  let finishTimer = 0;
  let frame = 0;
  let last = 0;
  let quiet = 0;

  const outline = (body: Body, dx = 0, dy = 0) => {
    ctx.beginPath();
    if (body.shape === "circle") ctx.arc(body.x + dx, body.y + dy, body.size, 0, Math.PI * 2);
    for (const corner of rotated(body)) ctx.lineTo(body.x + corner.x + dx, body.y + corner.y + dy);
    ctx.closePath();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "miter";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000";
    for (const body of bodies) {
      outline(body, 5, 5);
      ctx.fillStyle = "#000";
      ctx.fill();
      outline(body);
      ctx.fillStyle = COLORS[body.shape];
      ctx.fill();
      ctx.stroke();
    }
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = rejected ? "#C0C0C0" : "#121212";
    for (const stroke of strokes) {
      ctx.beginPath();
      for (const point of stroke) ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
  };

  const tick = (now: number) => {
    const elapsed = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    for (let t = 0; t < elapsed; t += STEP) stepBodies(bodies, width, height, STEP, reducedMotion);
    draw();
    const moving = bodies.some((b) => b.pull || b.wait > 0 || Math.hypot(b.vx, b.vy) > 20 || Math.abs(b.spin) > 0.3);
    quiet = moving ? 0 : quiet + elapsed;
    frame = quiet < 0.5 ? requestAnimationFrame(tick) : 0;
  };

  const run = () => {
    quiet = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const finish = () => {
    const box = bounds(strokes);
    const drawn = (box.width + box.height) / 2;
    // An accidental tap is not a drawing
    if (drawn < 16) {
      strokes = [];
      return draw();
    }
    const probabilities = classify(rasterize(strokes), weights);
    const confidence = Math.max(...probabilities);
    const label = LABELS[probabilities.indexOf(confidence)];
    if (label === "other" || confidence < CONFIDENT) {
      rejected = true;
      draw();
      return onAnswer(null, confidence);
    }

    strokes = [];
    // Match the drawing's size, using how wide each shape is compared to its `size`
    const size = drawn / { circle: 2, square: Math.SQRT2, triangle: 1.62 }[label];
    const room = Math.min(width, height);
    bodies.push(createBody(label, box.x, box.y, Math.min(Math.max(size, 26), room * 0.25)));
    const covered = () => bodies.reduce((sum, b) => sum + Math.PI * b.reach ** 2, 0) / (width * height);
    while (bodies.length > MAX_BODIES || (bodies.length > 1 && covered() > 0.4)) bodies = bodies.slice(1);
    run();
    onAnswer(label, confidence);
  };

  const locate = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const bodyAt = (point: Point) => bodies.findLast((b) => Math.hypot(b.x - point.x, b.y - point.y) < b.reach * 1.1);

  const handleDown = (e: PointerEvent) => {
    if (pointer !== null || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    const point = locate(e);
    // Mid-drawing, a stroke that starts on a shape is still part of the drawing
    const body = strokes.length && !rejected ? undefined : bodyAt(point);
    if (body) {
      grabbed = { body, dx: body.x - point.x, dy: body.y - point.y };
      body.wait = 0;
      body.pull = { x: body.x, y: body.y };
      canvas.style.cursor = "grabbing";
      return run();
    }
    clearTimeout(finishTimer);
    if (rejected) strokes = [];
    rejected = false;
    strokes.push([point]);
    draw();
    onStroke();
  };

  const handleMove = (e: PointerEvent) => {
    const point = locate(e);
    if (pointer === null) {
      canvas.style.cursor = bodyAt(point) ? "grab" : "";
      return;
    }
    if (e.pointerId !== pointer) return;
    if (grabbed) {
      grabbed.body.pull = { x: point.x + grabbed.dx, y: point.y + grabbed.dy };
      return;
    }
    strokes.at(-1)!.push(point);
    draw();
    onGuess(classify(rasterize(strokes), weights));
  };

  const handleUp = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    canvas.style.cursor = "";
    if (grabbed) {
      // It keeps the speed it was dragged at, which is the throw, and tumbles the way it flies
      const { body } = grabbed;
      body.pull = null;
      body.spin = (body.vx / body.size) * 0.4;
      grabbed = null;
    } else {
      finishTimer = window.setTimeout(finish, FINISH_DELAY);
    }
  };

  // Scrolling shakes the box: faster scrolling, bigger hops.
  let scrolled = window.scrollY;
  const handleScroll = () => {
    const jolt = Math.min(Math.abs(window.scrollY - scrolled), 60);
    scrolled = window.scrollY;
    const box = canvas.getBoundingClientRect();
    if (reducedMotion || !bodies.length || box.bottom < 0 || box.top > window.innerHeight) return;
    for (const body of bodies) {
      if (body.pull || body.wait > 0) continue;
      // Capped, so a long scroll keeps them hopping instead of pinning them to the ceiling
      body.vy = Math.min(body.vy, Math.max(body.vy - jolt * (3 + Math.random() * 4), -650));
      body.vx += (Math.random() - 0.5) * jolt * 8;
      body.spin += (Math.random() - 0.5) * jolt * 0.1;
    }
    run();
  };

  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    draw();
    run();
  });
  observer.observe(canvas);

  // The starters drop in one by one the first time the board is on screen, so nobody misses it.
  const arrival = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    arrival.disconnect();
    const size = Math.min(canvas.clientWidth, canvas.clientHeight) * 0.12;
    // Fewer on phones, to leave room to draw
    const shapes = canvas.clientWidth < 500 ? STARTERS.slice(0, 3) : STARTERS;
    const starters = shapes.map((shape, i) => {
      const x = (canvas.clientWidth * (i + 0.5)) / shapes.length;
      const body = createBody(shape, x, reducedMotion ? canvas.clientHeight - size : size, size);
      body.wait = 0.2 + i * 0.12;
      body.spin = i % 2 ? 3 : -3;
      return body;
    });
    bodies = [...starters, ...bodies];
    run();
  }, { threshold: 0.5 });
  arrival.observe(canvas);

  window.addEventListener("scroll", handleScroll, { passive: true });
  canvas.addEventListener("pointerdown", handleDown);
  canvas.addEventListener("pointermove", handleMove);
  canvas.addEventListener("pointerup", handleUp);
  canvas.addEventListener("pointercancel", handleUp);

  return () => {
    observer.disconnect();
    arrival.disconnect();
    clearTimeout(finishTimer);
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", handleScroll);
    canvas.removeEventListener("pointerdown", handleDown);
    canvas.removeEventListener("pointermove", handleMove);
    canvas.removeEventListener("pointerup", handleUp);
    canvas.removeEventListener("pointercancel", handleUp);
  };
}
